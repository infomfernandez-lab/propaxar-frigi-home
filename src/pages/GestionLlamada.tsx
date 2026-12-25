// src/pages/GestionLlamada.tsx
// El cliente cambia o cancela su llamada con su enlace — ruta
// /llamada/gestion/:token. El token es la única llave: la función
// web-llamada solo devuelve la reserva de ese token.
import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  verReserva, cancelarReserva, cambiarReserva, pedirHuecos,
  formatoFechaHora, formatoHora, fechaMadrid, type ReservaVista,
} from "@/lib/cliente-funciones";
import "./Llamada.css";

const T = {
  es: {
    titulo: "Tu llamada con Propaxar",
    cargando: "Cargando…",
    noExiste: "Este enlace no corresponde a ninguna llamada. Si crees que es un error, escríbenos a info@propaxar.com.",
    tuLlamada: "Tu llamada está reservada para el",
    cancelada: "Tu llamada está cancelada. Si más adelante quieres hablar, reserva otra cuando quieras.",
    cambiar: "Cambiar la hora",
    cancelar: "Cancelar la llamada",
    confirmarCancel: "¿Seguro que quieres cancelarla?",
    siCancelar: "Sí, cancelarla",
    volverAtras: "No, dejarla como está",
    eligeDia: "Elige el nuevo día",
    eligeHora: "Elige la nueva hora",
    guardarCambio: "Guardar el cambio",
    guardando: "Guardando…",
    ocupado: "Ese hueco acaba de ocuparse. Elige otro, por favor.",
    error: "No se ha podido hacer. Prueba de nuevo en un momento.",
    hechoCambio: "Hecho. Tu llamada ha quedado cambiada.",
    hechoCancel: "Hecho. Tu llamada ha quedado cancelada.",
    reservarOtra: "Reservar otra llamada",
    volver: "Volver a Propaxar",
    tuHora: "tu hora",
    cerrado: "Ese día no hay llamadas.",
    sinHuecos: "Ese día ya está completo.",
  },
  en: {
    titulo: "Your call with Propaxar",
    cargando: "Loading…",
    noExiste: "This link doesn't match any call. If you think it's a mistake, write to info@propaxar.com.",
    tuLlamada: "Your call is booked for",
    cancelada: "Your call is cancelled. If you'd like to talk later on, book another one whenever you like.",
    cambiar: "Change the time",
    cancelar: "Cancel the call",
    confirmarCancel: "Are you sure you want to cancel it?",
    siCancelar: "Yes, cancel it",
    volverAtras: "No, keep it as it is",
    eligeDia: "Choose the new day",
    eligeHora: "Choose the new time",
    guardarCambio: "Save the change",
    guardando: "Saving…",
    ocupado: "That slot has just been taken. Please choose another one.",
    error: "It couldn't be done. Please try again in a moment.",
    hechoCambio: "Done. Your call has been moved.",
    hechoCancel: "Done. Your call has been cancelled.",
    reservarOtra: "Book another call",
    volver: "Back to Propaxar",
    tuHora: "your time",
    cerrado: "There are no calls that day.",
    sinHuecos: "That day is fully booked.",
  },
} as const;

export default function GestionLlamada() {
  const { token } = useParams<{ token: string }>();
  const [params] = useSearchParams();
  const { language: langCtx } = useLanguage();
  const lang: "es" | "en" = params.get("lang") === "en" ? "en" : params.get("lang") === "es" ? "es" : langCtx;
  const t = T[lang];

  const [reserva, setReserva] = useState<ReservaVista | null>(null);
  const [fase, setFase] = useState<"cargando" | "ok" | "noexiste">("cargando");
  const [modo, setModo] = useState<"ver" | "cambiar" | "confirmar-cancelar">("ver");
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupadoAviso, setOcupadoAviso] = useState(false);

  const dias = useMemo(() => {
    const out: { fecha: string; etiquetaDia: string; etiquetaNum: string }[] = [];
    const ahora = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(ahora.getTime() + i * 24 * 3600 * 1000);
      const fecha = fechaMadrid(d);
      const [y, m, dd] = fecha.split("-").map(Number);
      out.push({
        fecha,
        etiquetaDia: new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", { weekday: "short" }).format(new Date(y, m - 1, dd)),
        etiquetaNum: String(dd),
      });
    }
    return out;
  }, [lang]);

  const [dia, setDia] = useState("");
  const [huecos, setHuecos] = useState<string[] | null>(null);
  const [cerrado, setCerrado] = useState(false);
  const [elegido, setElegido] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const zonaVisitante = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);
  const otraZona = zonaVisitante && zonaVisitante !== "Europe/Madrid";

  const cargar = () => {
    if (!token) return;
    verReserva(token)
      .then((r) => {
        if (r && r.ok) { setReserva(r); setFase("ok"); }
        else setFase("noexiste");
      })
      .catch(() => setFase("noexiste"));
  };
  useEffect(cargar, [token]);

  useEffect(() => {
    if (modo !== "cambiar" || !dia) return;
    let cancel = false;
    setHuecos(null);
    setElegido(null);
    pedirHuecos(dia)
      .then((r) => {
        if (cancel) return;
        if (!r.ok) { setError(t.error); return; }
        setCerrado(r.cerrado);
        setHuecos(r.huecos);
      })
      .catch(() => { if (!cancel) { setCerrado(false); setHuecos([]); } });
    return () => { cancel = true; };
  }, [dia, modo, t.error]);

  const hacerCancelar = async () => {
    if (!token) return;
    setGuardando(true);
    setError(null);
    try {
      const r = await cancelarReserva(token);
      if (r.ok) { setAviso(t.hechoCancel); setModo("ver"); cargar(); }
      else setError(t.error);
    } catch { setError(t.error); } finally { setGuardando(false); }
  };

  const hacerCambio = async () => {
    if (!token || !elegido) return;
    setGuardando(true);
    setError(null);
    setOcupadoAviso(false);
    try {
      const r = await cambiarReserva(token, elegido);
      if (r.ok) { setAviso(t.hechoCambio); setModo("ver"); cargar(); }
      else if (r.motivo === "ocupado") setOcupadoAviso(true);
      else setError(t.error);
    } catch { setError(t.error); } finally { setGuardando(false); }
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
        {fase === "noexiste" && <div className="aviso"><p>{t.noExiste}</p></div>}

        {fase === "ok" && reserva && (
          <>
            {aviso && <div className="ok" role="status"><b>✓ {aviso}</b></div>}
            {reserva.estado === "cancelada" ? (
              <>
                <div className="aviso"><p>{t.cancelada}</p></div>
                <p style={{ marginTop: 18 }}><Link className="btn" to={`/llamada?lang=${lang}`}>{t.reservarOtra}</Link></p>
              </>
            ) : (
              <>
                <div className="aviso">
                  <p>{t.tuLlamada} <b>{reserva.inicio ? formatoFechaHora(reserva.inicio, lang, "Europe/Madrid") : ""}</b>
                    {otraZona && reserva.inicio ? <> ({formatoFechaHora(reserva.inicio, lang, zonaVisitante)} — {t.tuHora})</> : null}
                  </p>
                </div>
                {error && <p className="error" role="alert">{error}</p>}
                {modo === "ver" && (
                  <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
                    <button type="button" className="btn" onClick={() => { setModo("cambiar"); setDia(dias[0]?.fecha ?? ""); }}>{t.cambiar}</button>
                    <button type="button" className="btn claro" onClick={() => setModo("confirmar-cancelar")}>{t.cancelar}</button>
                  </div>
                )}
                {modo === "confirmar-cancelar" && (
                  <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
                    <p><b>{t.confirmarCancel}</b></p>
                    <button type="button" className="btn" disabled={guardando} onClick={hacerCancelar}>{guardando ? t.guardando : t.siCancelar}</button>
                    <button type="button" className="btn claro" onClick={() => setModo("ver")}>{t.volverAtras}</button>
                  </div>
                )}
                {modo === "cambiar" && (
                  <>
                    <h2>{t.eligeDia}</h2>
                    <div className="dias" role="group" aria-label={t.eligeDia}>
                      {dias.map((d) => (
                        <button key={d.fecha} type="button" className="dia" aria-pressed={dia === d.fecha} onClick={() => setDia(d.fecha)}>
                          <span>{d.etiquetaDia}</span><b>{d.etiquetaNum}</b>
                        </button>
                      ))}
                    </div>
                    <h2>{t.eligeHora}</h2>
                    {huecos === null && <p>{t.cargando}</p>}
                    {huecos !== null && cerrado && <p>{t.cerrado}</p>}
                    {huecos !== null && !cerrado && huecos.length === 0 && <p>{t.sinHuecos}</p>}
                    {ocupadoAviso && <p className="error" role="alert">{t.ocupado}</p>}
                    {huecos !== null && huecos.length > 0 && (
                      <div className="huecos" role="group" aria-label={t.eligeHora}>
                        {huecos.map((h) => (
                          <button key={h} type="button" className="hueco" aria-pressed={elegido === h} onClick={() => setElegido(h)}>
                            <b>{formatoHora(h, lang, "Europe/Madrid")}</b>
                            {otraZona && <span>{formatoHora(h, lang, zonaVisitante)} {t.tuHora}</span>}
                          </button>
                        ))}
                      </div>
                    )}
                    <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
                      <button type="button" className="btn" disabled={!elegido || guardando} onClick={hacerCambio}>{guardando ? t.guardando : t.guardarCambio}</button>
                      <button type="button" className="btn claro" onClick={() => setModo("ver")}>{t.volverAtras}</button>
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}

        <div className="pie"><b>PROPAXAR</b><Link to="/">{t.volver}</Link></div>
      </div>
    </div>
  );
}
