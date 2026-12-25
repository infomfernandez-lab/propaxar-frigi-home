// src/pages/ReservaLlamada.tsx
// Reserva pública de la llamada de 15 minutos — ruta /llamada.
// Solo funciona si el interruptor «cliente_reserva_llamada» está
// encendido en el CRM: se pregunta a web-llamada (acción «estado»)
// y si está apagado se dice tal cual, sin enseñar huecos.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  estadoCliente, pedirHuecos, reservarLlamada,
  formatoFechaHora, formatoHora, fechaMadrid,
} from "@/lib/cliente-funciones";
import { telefonoPlausible, TEXTOS_LEAD } from "@/lib/web-lead";
import "./Llamada.css";

const T = {
  es: {
    titulo: "Reserva tu llamada de 15 minutos",
    intro: "Elige el día y la hora que te vengan bien. Te llamo yo, a la hora de España. Son 15 minutos, sin compromiso.",
    apagado: "La reserva de llamadas aún no está abierta. Escríbenos a info@propaxar.com y te damos hora a mano.",
    cargando: "Cargando…",
    cerrado: "Ese día no hay llamadas. Prueba con otro día.",
    sinHuecos: "Ese día ya está completo. Prueba con otro día.",
    tuHora: "tu hora",
    nombre: "Tu nombre *",
    telefono: "Tu teléfono * (te llamo a este número)",
    email: "Tu email (opcional, para enviarte la confirmación)",
    reservar: "Reservar mi llamada",
    reservando: "Reservando…",
    ocupado: "Ese hueco acaba de ocuparse. Elige otro, por favor.",
    error: "No se ha podido reservar. Prueba de nuevo en un momento.",
    okTitulo: "Llamada reservada",
    okTexto: (cuando: string) => `Hablamos el ${cuando}. Te llamo yo. Te he enviado la confirmación por email.`,
    okGestion: "Si te surge algo, cambia o cancela tu llamada aquí:",
    okGestionBtn: "Cambiar o cancelar mi llamada",
    volver: "Volver a Propaxar",
  },
  en: {
    titulo: "Book your 15-minute call",
    intro: "Pick the day and time that suit you. I'll call you, at Spain time. It's 15 minutes, no obligation.",
    apagado: "Call booking isn't open yet. Write to info@propaxar.com and we'll set a time by hand.",
    cargando: "Loading…",
    cerrado: "There are no calls that day. Try another day.",
    sinHuecos: "That day is fully booked. Try another day.",
    tuHora: "your time",
    nombre: "Your name *",
    telefono: "Your phone * (I'll call you on this number)",
    email: "Your email (optional, for the confirmation)",
    reservar: "Book my call",
    reservando: "Booking…",
    ocupado: "That slot has just been taken. Please choose another one.",
    error: "The booking couldn't be made. Please try again in a moment.",
    okTitulo: "Call booked",
    okTexto: (cuando: string) => `We speak on ${cuando}. I'll call you. I've sent you the confirmation by email.`,
    okGestion: "If something comes up, change or cancel your call here:",
    okGestionBtn: "Change or cancel my call",
    volver: "Back to Propaxar",
  },
} as const;

export default function ReservaLlamada() {
  const [params] = useSearchParams();
  const { language: langCtx, setLanguage } = useLanguage();
  const lang: "es" | "en" = params.get("lang") === "en" ? "en" : params.get("lang") === "es" ? "es" : langCtx;
  useEffect(() => {
    if (params.get("lang") === "en") setLanguage("en");
    else if (params.get("lang") === "es") setLanguage("es");
  }, [params, setLanguage]);
  const t = T[lang];
  const ref = params.get("ref");

  const [fase, setFase] = useState<"cargando" | "apagado" | "form" | "ok">("cargando");
  const dias = useMemo(() => {
    const out: { fecha: string; etiquetaDia: string; etiquetaNum: string }[] = [];
    const ahora = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(ahora.getTime() + i * 24 * 3600 * 1000);
      const fecha = fechaMadrid(d);
      const [y, m, dd] = fecha.split("-").map(Number);
      const local = new Date(y, m - 1, dd);
      out.push({
        fecha,
        etiquetaDia: new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", { weekday: "short" }).format(local),
        etiquetaNum: String(dd),
      });
    }
    return out;
  }, [lang]);

  const [dia, setDia] = useState<string>("");
  const [huecos, setHuecos] = useState<string[] | null>(null);
  const [cerrado, setCerrado] = useState(false);
  const [elegido, setElegido] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [consentimiento, setConsentimiento] = useState(false);
  const [avisoConsentimiento, setAvisoConsentimiento] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenOk, setTokenOk] = useState<string | null>(null);

  const zonaVisitante = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);
  const otraZona = zonaVisitante && zonaVisitante !== "Europe/Madrid";

  useEffect(() => {
    let cancel = false;
    estadoCliente().then((e) => {
      if (cancel) return;
      if (!e.reserva_llamada) setFase("apagado");
      else { setFase("form"); setDia(dias[0]?.fecha ?? ""); }
    });
    return () => { cancel = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (fase !== "form" || !dia) return;
    let cancel = false;
    setHuecos(null);
    setElegido(null);
    pedirHuecos(dia)
      .then((r) => {
        if (cancel) return;
        if (!r.ok) { setFase("apagado"); return; }
        setCerrado(r.cerrado);
        setHuecos(r.huecos);
      })
      .catch(() => { if (!cancel) { setCerrado(false); setHuecos([]); } });
    return () => { cancel = true; };
  }, [dia, fase]);

  const enviar = async () => {
    if (!elegido || !nombre.trim() || !telefonoPlausible(telefono.trim())) return;
    if (!consentimiento) { setAvisoConsentimiento(true); return; }
    setEnviando(true);
    setError(null);
    try {
      const r = await reservarLlamada({
        inicio: elegido,
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        email: email.trim() || undefined,
        ref: ref ?? undefined,
        idioma: lang,
      });
      if (r.ok && r.token) {
        setTokenOk(r.token);
        setFase("ok");
      } else if (r.motivo === "ocupado") {
        setError(t.ocupado);
        setDia((d) => d); // recarga huecos
        setHuecos(null);
        pedirHuecos(dia).then((h) => { if (h.ok) { setCerrado(h.cerrado); setHuecos(h.huecos); } }).catch(() => {});
      } else if (r.motivo === "apagado") {
        setFase("apagado");
      } else {
        setError(t.error);
      }
    } catch {
      setError(t.error);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="pll">
      <Helmet>
        <title>{t.titulo} | Propaxar</title>
        <meta name="robots" content="noindex, nofollow" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Jost:wght@500;600&display=swap" rel="stylesheet" />
      </Helmet>
      <div className="caja">
        <div className="logo"><img src="/brochure/logo.svg" alt="Propaxar" /></div>
        <h1>{t.titulo}</h1>

        {fase === "cargando" && <p>{t.cargando}</p>}

        {fase === "apagado" && (
          <div className="aviso"><p>{t.apagado}</p></div>
        )}

        {fase === "ok" && elegido && (
          <div className="ok" role="status">
            <b>✓ {t.okTitulo}</b>
            <p>{t.okTexto(formatoFechaHora(elegido, lang, "Europe/Madrid"))}</p>
            {tokenOk && (
              <>
                <p>{t.okGestion}</p>
                <p><Link className="btn claro" to={`/llamada/gestion/${tokenOk}`}>{t.okGestionBtn}</Link></p>
              </>
            )}
          </div>
        )}

        {fase === "form" && (
          <>
            <p>{t.intro}</p>
            <h2>{lang === "es" ? "Elige el día" : "Choose the day"}</h2>
            <div className="dias" role="group" aria-label={lang === "es" ? "Día" : "Day"}>
              {dias.map((d) => (
                <button key={d.fecha} type="button" className="dia" aria-pressed={dia === d.fecha} onClick={() => setDia(d.fecha)}>
                  <span>{d.etiquetaDia}</span><b>{d.etiquetaNum}</b>
                </button>
              ))}
            </div>
            <h2>{lang === "es" ? "Elige la hora" : "Choose the time"}</h2>
            {huecos === null && <p>{t.cargando}</p>}
            {huecos !== null && cerrado && <p>{t.cerrado}</p>}
            {huecos !== null && !cerrado && huecos.length === 0 && <p>{t.sinHuecos}</p>}
            {huecos !== null && huecos.length > 0 && (
              <div className="huecos" role="group" aria-label={lang === "es" ? "Hora" : "Time"}>
                {huecos.map((h) => (
                  <button key={h} type="button" className="hueco" aria-pressed={elegido === h} onClick={() => setElegido(h)}>
                    <b>{formatoHora(h, lang, "Europe/Madrid")}</b>
                    {otraZona && <span>{formatoHora(h, lang, zonaVisitante)} {t.tuHora}</span>}
                  </button>
                ))}
              </div>
            )}
            {elegido && (
              <form onSubmit={(e) => { e.preventDefault(); enviar(); }}>
                <label>{t.nombre}
                  <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" required />
                </label>
                <label>{t.telefono}
                  <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} autoComplete="tel" required />
                </label>
                <label>{t.email}
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </label>
                <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontWeight: 400, fontSize: 14 }}>
                  <input type="checkbox" checked={consentimiento} onChange={(e) => { setConsentimiento(e.target.checked); setAvisoConsentimiento(false); }} style={{ width: "auto", marginTop: 4 }} />
                  <span>{TEXTOS_LEAD[lang].consentimiento}</span>
                </label>
                {avisoConsentimiento && <p className="error">{TEXTOS_LEAD[lang].faltaConsentimiento}</p>}
                {error && <p className="error" role="alert">{error}</p>}
                <button type="submit" className="btn" disabled={enviando || !nombre.trim() || !telefonoPlausible(telefono.trim())}>
                  {enviando ? t.reservando : t.reservar}
                </button>
              </form>
            )}
          </>
        )}

        <div className="pie"><b>PROPAXAR</b><Link to="/">{t.volver}</Link></div>
      </div>
    </div>
  );
}
