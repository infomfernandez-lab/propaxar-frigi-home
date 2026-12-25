// src/pages/PropiedadPublica.tsx
// Ficha pública de propiedad — datos ya preparados por la función web-propiedad.
// Diseño nuevo Propaxar (papel/tinta/menta/verde, Jost + Inter), móvil primero.
// Solo esta página cambia: la home y el resto de rutas quedan intactas.
import React, { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { buildShareMeta } from "@/lib/propertyShare";
import { Helmet } from "react-helmet-async";
import {
  Bed, Bath, Home, MapPin, ChevronLeft, ChevronRight, Ruler, Trees, Play,
  Check, MessageCircle, Phone, Mail, Plus, Minus, X, CalendarClock, FileText,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/contexts/LanguageContext";
import { normalizeVideos, videoItem, type VideoItem } from "@/lib/propertyVideos";
import "./PropiedadPublica.css";

const API = "https://jkirjhpnddkrkpghpxdz.supabase.co/functions/v1/web-propiedad";

import { TEXTOS_LEAD, enviarLead, telefonoPlausible } from "@/lib/web-lead";
const ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpraXJqaHBuZGRrcmtwZ2hweGR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3OTkyOTksImV4cCI6MjA5MzM3NTI5OX0.sot9GO_j8ZBXSFuccRz86Lnzfr2wiJ4w6ouV4f5ipjI";

type Bi = { es: string | null; en: string | null };
type Txt = string | Bi | null | undefined;
interface Contacto {
  modo?: "directo" | "red_agencias" | string;
  mensaje?: Txt;
  nombre?: string | null;
  email?: string | null;
  telefono?: string | null;
  whatsappUrl?: string | null;
  telUrl?: string | null;
  emailUrl?: string | null;
}
interface Propiedad {
  encontrada: true;
  ref?: string | null;
  titulo: string;
  tituloEn?: string | null;
  precio?: number | null;
  habitaciones?: number | null;
  modalidad?: string | null;
  modalidadLabel?: Txt;
  precioFormateado?: Txt;
  precioPeriodo?: Txt;
  estadoLabel?: Txt;
  tipoLabel?: Txt;
  ubicacion?: string | null;
  habitacionesLabel?: Txt;
  banosLabel?: Txt;
  m2Construidos?: number | null;
  m2Parcela?: number | null;
  imagenPortada?: string | null;
  galeria?: string[] | null;
  videos?: unknown;
  mapa?: { latitud: number; longitud: number } | null;
  descripcion?: Txt;
  descripcionEn?: string | null;
  caracteristicas?: Txt[] | null;
  analisis?: { clave?: string; es?: Txt; en?: Txt; texto?: Txt }[] | null;
  puntosFuertes?: string | null;
  aspectosAConsiderar?: string | null;
  contacto?: Contacto | null;
}

const L = {
  es: {
    notFound: "Propiedad no encontrada", notFoundSub: "Puede que ya no esté disponible.", loading: "Cargando…",
    desc: "Descripción", feat: "Características", analysis: "Análisis", strong: "Puntos fuertes", consider: "Aspectos a considerar",
    built: "construidos", plot: "parcela", video: "Vídeo", playVideo: "Reproducir vídeo",
    map: "Ubicación", mapNote: "Ubicación aproximada de la propiedad.", mapTitle: "Mapa de la propiedad",
    contact: "¿Te interesa esta casa?", contactDirect: "Escríbeme y te cuento todo lo que necesitas saber. Sin compromiso.",
    contactNetwork: "Esta casa se comercializa a través de la red de agencias Propaxar. Pide información y te atenderemos enseguida.",
    whatsapp: "Pedir información por WhatsApp", call: "Llamar", email: "Escribir un email",
    waText: (ref: string) => `Hola, me interesa la propiedad ${ref} de Propaxar. ¿Podéis darme más información?`,
    mailSubject: (ref: string) => `Información sobre la propiedad ${ref}`,
    ref: "Ref.", prev: "Foto anterior", next: "Foto siguiente", photo: "Foto",
    openPhoto: "Ampliar foto", close: "Cerrar",
    backHome: "Ver más casas en Propaxar",
    formTitle: "Pedir información de esta casa",
    formName: "Tu nombre *", formEmail: "Tu email *", formPhone: "Teléfono / WhatsApp (opcional)",
    formMsg: "Tu mensaje", formSend: "Enviar solicitud",
    formMsgPre: (ref: string) => `Hola, me interesa la propiedad ${ref}. ¿Podéis darme más información y decirme si se puede visitar?`,
    formOkTitle: "Solicitud recibida",
    formOk: "Gracias. Tu solicitud ha llegado a Propaxar y te responderemos en menos de 24 h laborables.",
    formOr: "O si lo prefieres, escríbenos directamente:",
    btnLlamada: "Agendar llamada de 15 minutos",
    btnBrochureEmail: "Recibir el brochure por email",
    btnBrochureWa: "Recibir el brochure por WhatsApp",
    bcNombre: "Tu nombre *", bcEmail: "Tu email *", bcTelefono: "Tu teléfono / WhatsApp *",
    bcEnviar: "Enviar", bcEnviando: "Enviando…",
    bcOkEmail: "Hecho. Te enviamos el brochure a tu email.",
    bcOkWa: "Hecho. Te enviamos el brochure por WhatsApp.",
    bcMsgEmail: (ref: string) => `Quiero recibir el brochure de la casa ${ref} por email.`,
    bcMsgWa: (ref: string) => `Quiero recibir el brochure de la casa ${ref} por WhatsApp.`,
    bcError: "No se ha podido enviar. Prueba de nuevo en un momento.",
  },
  en: {
    notFound: "Property not found", notFoundSub: "It may no longer be available.", loading: "Loading…",
    desc: "Description", feat: "Features", analysis: "Analysis", strong: "Strengths", consider: "Things to consider",
    built: "built", plot: "plot", video: "Video", playVideo: "Play video",
    map: "Location", mapNote: "Approximate location of the property.", mapTitle: "Property map",
    contact: "Interested in this home?", contactDirect: "Message me and I'll tell you everything you need to know. No obligation.",
    contactNetwork: "This home is marketed through the Propaxar agency network. Ask for information and we'll get back to you right away.",
    whatsapp: "Ask for information on WhatsApp", call: "Call", email: "Send an email",
    waText: (ref: string) => `Hello, I'm interested in Propaxar property ${ref}. Could you send me more information?`,
    mailSubject: (ref: string) => `Information about property ${ref}`,
    ref: "Ref.", prev: "Previous photo", next: "Next photo", photo: "Photo",
    openPhoto: "Enlarge photo", close: "Close",
    backHome: "See more homes at Propaxar",
    formTitle: "Ask about this home",
    formName: "Your name *", formEmail: "Your email *", formPhone: "Phone / WhatsApp (optional)",
    formMsg: "Your message", formSend: "Send request",
    formMsgPre: (ref: string) => `Hi, I'm interested in property ${ref}. Could you send me more information and let me know if I can view it?`,
    formOkTitle: "Request received",
    formOk: "Thank you. Your request has reached Propaxar and we'll reply within one business day.",
    formOr: "Or if you prefer, write to us directly:",
    btnLlamada: "Book a 15-minute call",
    btnBrochureEmail: "Get the brochure by email",
    btnBrochureWa: "Get the brochure on WhatsApp",
    bcNombre: "Your name *", bcEmail: "Your email *", bcTelefono: "Your phone / WhatsApp *",
    bcEnviar: "Send", bcEnviando: "Sending…",
    bcOkEmail: "Done. We'll email you the brochure.",
    bcOkWa: "Done. We'll send you the brochure on WhatsApp.",
    bcMsgEmail: (ref: string) => `I'd like to receive the brochure of property ${ref} by email.`,
    bcMsgWa: (ref: string) => `I'd like to receive the brochure of property ${ref} on WhatsApp.`,
    bcError: "It couldn't be sent. Please try again in a moment.",
  },
};

const pick = (b: unknown, lang: "es" | "en"): string => {
  if (b == null) return "";
  if (typeof b === "string" || typeof b === "number") return String(b);
  if (typeof b === "object") { const o = b as Record<string, unknown>; const v = o[lang] ?? o.es ?? o.en; return typeof v === "string" || typeof v === "number" ? String(v) : ""; }
  return "";
};
const lines = (s?: unknown) => (typeof s === "string" && s ? s.split("\n").map((x) => x.replace(/^[-•·]\s*/, "").trim()).filter(Boolean) : []);

export default function PropiedadPublica() {
  const { ref } = useParams<{ ref: string }>();
  return <Boundary key={ref}><PropiedadInner /></Boundary>;
}

class Boundary extends React.Component<{ children: React.ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  componentDidCatch(e: unknown) { console.error("[PropiedadPublica] render error", e); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="px-ficha">
        <div className="px-centro">
          <h1>Propaxar</h1>
          <p>No se ha podido mostrar esta ficha completa. / This listing could not be fully displayed.</p>
        </div>
      </div>
    );
  }
}

function PropiedadInner() {
  const { ref } = useParams<{ ref: string }>();
  const [searchParams] = useSearchParams();
  const { language: lang, setLanguage } = useLanguage();
  const t = L[lang];
  const [prop, setProp] = useState<Propiedad | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "notfound">("loading");

  useEffect(() => {
    window.scrollTo(0, 0);
    let cancel = false;
    setState("loading");
    const cleanRef = (ref ?? "").trim().toLowerCase();
    // Vista previa del equipo (2026-12-23): si el CRM abre esta
    // página con ?vista=<clave> (clave corta firmada, solo equipo),
    // se reenvía a web-propiedad para que enseñe la casa aunque no
    // esté publicada. Sin ese parámetro, la página es la de siempre.
    const vista = searchParams.get("vista");
    const url = `${API}?ref=${encodeURIComponent(cleanRef)}${vista ? `&vista=${encodeURIComponent(vista)}` : ""}`;
    fetch(url, { headers: { apikey: ANON } })
      .then(async (r) => {
        const d = await r.json().catch(() => null);
        console.log("[web-propiedad]", { url, status: r.status, respuesta: d });
        return d;
      })
      .then((d) => {
        if (cancel) return;
        if (d && d.encontrada === true) { setProp(d); setState("ok"); } else setState("notfound");
      })
      .catch((e) => { console.error("[web-propiedad] error", e); if (!cancel) setState("notfound"); });
    return () => { cancel = true; };
  }, [ref]);

  // Share tags: Spanish by default, English only with ?lang=en (crawlers have no stored language).
  const [params] = useSearchParams();
  const shareLang: "es" | "en" = params.get("lang") === "en" ? "en" : "es";
  useEffect(() => { if (params.get("lang") === "en") setLanguage("en"); else if (params.get("lang") === "es") setLanguage("es"); }, [params, setLanguage]);
  const urlRef = (ref ?? "").trim().toLowerCase();
  const share = prop ? buildShareMeta(prop, urlRef, shareLang) : null;
  const shareUrl = share?.url ?? `https://propaxar.es/${encodeURIComponent(urlRef)}`;

  // Tell social prerendering to wait until the property data has loaded.
  useEffect(() => {
    const w = window as unknown as { prerenderReady?: boolean };
    w.prerenderReady = state !== "loading";
  }, [state]);

  const titulo = prop ? (lang === "en" && prop.tituloEn ? prop.tituloEn : pick(prop.titulo, lang)) : "";

  const meta = (
    <Helmet>
      <title>{prop ? `${titulo} | Propaxar` : "Propaxar"}</title>
      <meta name="robots" content="noindex, nofollow" />
      <link rel="canonical" href={shareUrl} />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Jost:wght@500;600&display=swap" rel="stylesheet" />
      {share && <meta property="og:url" content={share.url} />}
      {share && <meta property="og:type" content="website" />}
      {share && <meta property="og:title" content={share.title} />}
      {share && <meta property="og:description" content={share.description} />}
      {share?.image && <meta property="og:image" content={share.image} />}
      {share?.image && <meta property="og:image:secure_url" content={share.image} />}
      {share?.image && <meta property="og:image:type" content="image/jpeg" />}
      {share?.image && <meta property="og:image:width" content="1200" />}
      {share?.image && <meta property="og:image:height" content="630" />}
      {share?.image && <meta property="og:image:alt" content={share.title} />}
      {share && <meta name="twitter:card" content="summary_large_image" />}
      {share && <meta name="twitter:title" content={share.title} />}
      {share && <meta name="twitter:description" content={share.description} />}
      {share?.image && <meta name="twitter:image" content={share.image} />}
      {share?.image && <meta name="twitter:image:alt" content={share.title} />}
    </Helmet>
  );

  const cabecera = (
    <header className="px-top">
      <div className="px-top-in">
        <a href="/" className="px-logo" style={{ textDecoration: "none", color: "inherit" }} aria-label="Propaxar">
          <span className="px-logo-marca" aria-hidden="true">P</span>
          Propaxar
        </a>
        <div className="px-lang" role="group" aria-label="Idioma / Language">
          {(["es", "en"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLanguage(l)}>{l.toUpperCase()}</button>
          ))}
        </div>
      </div>
    </header>
  );

  if (state === "loading")
    return <div className="px-ficha">{meta}{cabecera}<div className="px-centro"><p>{t.loading}</p></div></div>;

  if (state === "notfound" || !prop)
    return (
      <div className="px-ficha">
        {meta}{cabecera}
        <div className="px-centro">
          <h1>{t.notFound}</h1>
          <p>{t.notFoundSub}</p>
          <p><a href="/" style={{ color: "#2e6b57", fontWeight: 600 }}>{t.backHome}</a></p>
        </div>
      </div>
    );

  const gal = Array.isArray(prop.galeria) ? prop.galeria.filter((x) => typeof x === "string" && x) : [];
  const imgs = gal.length ? gal : prop.imagenPortada ? [prop.imagenPortada] : [];
  const precio = pick(prop.precioFormateado, lang) || (lang === "es" ? "Consultar precio" : "Price on request");
  const periodo = pick(prop.precioPeriodo, lang);
  // EN: usa descripcionEn (campo plano) o descripcion.en; si la casa no
  // tiene texto en inglés en el CRM, se muestra el español (respaldo).
  const descripcion = lang === "en" && prop.descripcionEn ? prop.descripcionEn : pick(prop.descripcion, lang);
  const feats = (Array.isArray(prop.caracteristicas) ? prop.caracteristicas : []).map((f) => pick(f, lang)).filter(Boolean);
  const analisis = (Array.isArray(prop.analisis) ? prop.analisis : []).map((a) => ({ clave: pick(a?.clave, lang), texto: pick(a?.[lang] ?? a?.es ?? a?.texto, lang) })).filter((a) => a.texto);
  const fuertes = lines(prop.puntosFuertes);
  const considerar = lines(prop.aspectosAConsiderar);
  const videos = normalizeVideos(prop.videos).map(videoItem);
  const refPublica = (prop.ref ?? urlRef).toUpperCase();
  const contacto = prop.contacto ?? null;
  const esDirecto = contacto?.modo === "directo";
  const waHref = esDirecto && contacto?.whatsappUrl
    ? `${contacto.whatsappUrl}?text=${encodeURIComponent(t.waText(refPublica))}`
    : null;
  const mailHref = esDirecto && contacto?.email
    ? `mailto:${contacto.email}?subject=${encodeURIComponent(t.mailSubject(refPublica))}`
    : `mailto:info@propaxar.com?subject=${encodeURIComponent(t.mailSubject(refPublica))}`;
  const mapa = prop.mapa && Number.isFinite(prop.mapa.latitud) && Number.isFinite(prop.mapa.longitud) ? prop.mapa : null;

  const stats = [
    pick(prop.habitacionesLabel, lang) && { icon: Bed, text: pick(prop.habitacionesLabel, lang) },
    pick(prop.banosLabel, lang) && { icon: Bath, text: pick(prop.banosLabel, lang) },
    prop.m2Construidos && { icon: Ruler, text: `${prop.m2Construidos} m² ${t.built}` },
    prop.m2Parcela && { icon: Trees, text: `${prop.m2Parcela} m² ${t.plot}` },
    pick(prop.tipoLabel, lang) && { icon: Home, text: pick(prop.tipoLabel, lang) },
  ].filter(Boolean) as { icon: typeof Bed; text: string }[];

  const bloqueContacto = (
    <aside className="px-contacto" id="pedir-info" aria-label={t.contact}>
      <p className="px-contacto-precio">{precio}{periodo && <span className="px-precio-periodo"> {periodo}</span>}</p>
      <h2>{t.contact}</h2>
      {esDirecto ? (
        <>
          <p>{t.contactDirect}</p>
          {contacto?.nombre && <p className="px-contacto-nombre">{contacto.nombre}</p>}
        </>
      ) : (
        <p>{pick(contacto?.mensaje, lang) || t.contactNetwork}</p>
      )}
      <BotonesCliente refPublica={refPublica} lang={lang} t={t} />
      <FormularioCasa refPublica={refPublica} lang={lang} t={t} waHref={waHref} mailHref={mailHref} />
      <p className="px-form-or">{t.formOr}</p>
      <div className="px-botones">
        {waHref && <a className="px-boton px-boton-wa" href={waHref} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true" />{t.whatsapp}</a>}
        {esDirecto && contacto?.telUrl && <a className="px-boton px-boton-tel" href={contacto.telUrl}><Phone size={18} aria-hidden="true" />{t.call}{contacto.telefono ? ` · ${contacto.telefono}` : ""}</a>}
        <a className="px-boton px-boton-mail" href={mailHref}><Mail size={18} aria-hidden="true" />{t.email}</a>
      </div>
      <p className="px-contacto-ref">{t.ref} {refPublica}{prop.ubicacion ? ` · ${pick(prop.ubicacion, lang)}` : ""}</p>
    </aside>
  );

  return (
    <div className="px-ficha">
      {meta}
      {cabecera}

      {imgs.length > 0 && (
        <Gallery imgs={imgs} alt={titulo} estado={pick(prop.estadoLabel, lang)} prevLabel={t.prev} nextLabel={t.next} photoLabel={t.photo} openLabel={t.openPhoto} closeLabel={t.close} />
      )}

      <main className="px-cuerpo">
        <div>
          <section>
            <div className="px-etiquetas">
              {pick(prop.modalidadLabel, lang) && <span className="px-etiqueta px-etiqueta-modo">{pick(prop.modalidadLabel, lang)}</span>}
              {pick(prop.estadoLabel, lang) && <span className="px-etiqueta px-etiqueta-estado">{pick(prop.estadoLabel, lang)}</span>}
              <span className="px-etiqueta px-etiqueta-ref">{t.ref} {refPublica}</span>
            </div>
            <h1 className="px-titulo">{titulo}</h1>
            {prop.ubicacion && <p className="px-ubicacion"><MapPin size={16} aria-hidden="true" />{pick(prop.ubicacion, lang)}</p>}
            <p className="px-precio">{precio}{periodo && <span className="px-precio-periodo"> {periodo}</span>}</p>
            {stats.length > 0 && (
              <ul className="px-stats">
                {stats.map(({ icon: I, text }) => (
                  <li key={text}><I size={18} aria-hidden="true" />{text}</li>
                ))}
              </ul>
            )}
          </section>

          {descripcion && <Block title={t.desc}><p className="px-texto">{descripcion}</p></Block>}

          {feats.length > 0 && (
            <Block title={t.feat}>
              <ul className="px-caracteristicas">
                {feats.map((f, i) => <li key={i}><Check size={16} aria-hidden="true" />{f}</li>)}
              </ul>
            </Block>
          )}

          {videos.length > 0 && (
            <Block title={t.video}>
              <VideoSection items={videos} poster={prop.imagenPortada ?? imgs[0] ?? null} label={t.video} playLabel={t.playVideo} />
            </Block>
          )}

          {fuertes.length > 0 && (
            <Block title={t.strong}>
              <ul className="px-lista">{fuertes.map((x, i) => <li key={i}><Plus size={15} className="px-marca-mas" aria-hidden="true" />{x}</li>)}</ul>
            </Block>
          )}
          {considerar.length > 0 && (
            <Block title={t.consider}>
              <ul className="px-lista">{considerar.map((x, i) => <li key={i}><Minus size={15} className="px-marca-menos" aria-hidden="true" />{x}</li>)}</ul>
            </Block>
          )}

          {analisis.length > 0 && (
            <Block title={t.analysis}>
              <dl className="px-analisis">{analisis.map((a, i) => (
                <div key={i}><dt>{a.clave}</dt><dd>{a.texto}</dd></div>
              ))}</dl>
            </Block>
          )}

          {mapa && (
            <Block title={t.map}>
              <div className="px-mapa">
                <iframe
                  title={t.mapTitle}
                  src={`https://maps.google.com/maps?q=${mapa.latitud},${mapa.longitud}&z=14&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <p className="px-mapa-nota">{t.mapNote}</p>
            </Block>
          )}
        </div>

        <div>{bloqueContacto}</div>
      </main>

      <footer className="px-pie">
        <p>Propaxar · Frigiliana · Torrox · Nerja</p>
        <p><a href="/">{t.backHome}</a></p>
      </footer>

      {/* Barra fija móvil: precio + contacto siempre visible */}
      <div className="px-barra-movil">
        <p className="px-barra-precio">{precio}{periodo && <span> {periodo}</span>}</p>
        <a className="px-boton px-boton-form" href="#pedir-info"><Mail size={17} aria-hidden="true" />{t.formTitle}</a>
        {waHref ? (
          <a className="px-boton px-boton-wa" href={waHref} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" />WhatsApp</a>
        ) : (
          <a className="px-boton px-boton-wa" href={mailHref}><Mail size={17} aria-hidden="true" />{t.email}</a>
        )}
        {esDirecto && contacto?.telUrl && (
          <a className="px-boton px-boton-tel" href={contacto.telUrl} aria-label={t.call}><Phone size={17} aria-hidden="true" /></a>
        )}
      </div>
    </div>
  );
}

type TextosFicha = (typeof L)["es"];

/**
 * Los tres botones del proceso brochure/llamada (encargo 2026-12-25),
 * en este orden: 1) Agendar llamada de 15 minutos, 2) Recibir el
 * brochure por email, 3) Recibir el brochure por WhatsApp. Solo se
 * enseñan si el interruptor «cliente_botones_web» está encendido en
 * el CRM: se pregunta a la función web-llamada (acción «estado») y
 * si la respuesta no llega o dice que no, no se enseña nada (la
 * página queda como siempre). Cada petición entra por web-lead como
 * petición de esta casa, anotando el botón en los criterios, sin
 * duplicar contacto y con el aviso a Manuel de siempre.
 */
function BotonesCliente({ refPublica, lang, t }: {
  refPublica: string;
  lang: "es" | "en";
  t: TextosFicha;
}) {
  const tl = TEXTOS_LEAD[lang];
  const [visible, setVisible] = useState(false);
  const [abierto, setAbierto] = useState<"email" | "wa" | null>(null);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [consentimiento, setConsentimiento] = useState(false);
  const [avisoConsentimiento, setAvisoConsentimiento] = useState(false);
  const [empresa, setEmpresa] = useState(""); // trampa anti-spam
  const [enviando, setEnviando] = useState(false);
  const [ok, setOk] = useState<"email" | "wa" | null>(null);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    let cancel = false;
    supabase.functions
      .invoke("web-llamada", { body: { accion: "estado" } })
      .then(({ data }) => {
        if (!cancel && (data as { botones_web?: boolean } | null)?.botones_web === true) setVisible(true);
      })
      .catch(() => { /* apagado o sin respuesta: no se enseña nada */ });
    return () => { cancel = true; };
  }, []);

  if (!visible) return null;

  const enviar = async (via: "email" | "wa") => {
    if (!nombre.trim()) return;
    if (via === "email" && !email.trim()) return;
    if (via === "wa" && !telefonoPlausible(telefono.trim())) return;
    if (!consentimiento) { setAvisoConsentimiento(true); return; }
    setEnviando(true);
    setFallo(false);
    try {
      await enviarLead({
        formulario: "ficha_casa",
        nombre: nombre.trim(),
        email: via === "email" ? email.trim() : "",
        telefono: via === "wa" ? telefono.trim() : null,
        mensaje: via === "email" ? t.bcMsgEmail(refPublica) : t.bcMsgWa(refPublica),
        ref: refPublica.toLowerCase(),
        criterios: { boton: via === "email" ? "brochure_email" : "brochure_whatsapp", idioma: lang },
        consentimiento_rgpd: true,
        idioma: lang,
        honeypot: empresa,
      });
      setOk(via);
    } catch {
      setFallo(true);
    } finally {
      setEnviando(false);
    }
  };

  if (ok) {
    return (
      <div className="px-form-ok" role="status">
        <p>✓ {ok === "email" ? t.bcOkEmail : t.bcOkWa}</p>
      </div>
    );
  }

  const miniForm = (via: "email" | "wa") => (
    <div className="px-form px-bc-form">
      <label className="px-form-campo">
        <span>{t.bcNombre}</span>
        <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" />
      </label>
      {via === "email" ? (
        <label className="px-form-campo">
          <span>{t.bcEmail}</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
      ) : (
        <label className="px-form-campo">
          <span>{t.bcTelefono}</span>
          <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} autoComplete="tel" />
        </label>
      )}
      <input type="text" name="empresa" value={empresa} onChange={(e) => setEmpresa(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="px-form-trampa" />
      <label className="px-form-consent">
        <input type="checkbox" checked={consentimiento} onChange={(e) => { setConsentimiento(e.target.checked); setAvisoConsentimiento(false); }} />
        <span>{tl.consentimiento}</span>
      </label>
      {avisoConsentimiento && <p className="px-form-aviso">{tl.faltaConsentimiento}</p>}
      <button type="button" className="px-boton px-boton-form" disabled={enviando} onClick={() => enviar(via)}>
        {enviando ? t.bcEnviando : t.bcEnviar}
      </button>
      {fallo && <p className="px-form-aviso" role="alert">{t.bcError}</p>}
    </div>
  );

  return (
    <div className="px-botones-cliente">
      <a className="px-boton px-boton-llamada" href={`/llamada?ref=${encodeURIComponent(refPublica.toLowerCase())}&lang=${lang}`}>
        <CalendarClock size={18} aria-hidden="true" />{t.btnLlamada}
      </a>
      <button type="button" className="px-boton px-boton-brochure" aria-expanded={abierto === "email"} onClick={() => setAbierto(abierto === "email" ? null : "email")}>
        <FileText size={18} aria-hidden="true" />{t.btnBrochureEmail}
      </button>
      {abierto === "email" && miniForm("email")}
      <button type="button" className="px-boton px-boton-brochure" aria-expanded={abierto === "wa"} onClick={() => setAbierto(abierto === "wa" ? null : "wa")}>
        <MessageCircle size={18} aria-hidden="true" />{t.btnBrochureWa}
      </button>
      {abierto === "wa" && miniForm("wa")}
    </div>
  );
}

/**
 * Formulario «Pedir información» de la casa: entra en el CRM de Manuel
 * como petición de esta casa (tarjeta «Lead nuevo»). Solo enseña
 * «recibido» cuando el CRM confirma el guardado; si falla, lo dice y
 * deja WhatsApp/email a mano.
 */
function FormularioCasa({ refPublica, lang, t, waHref, mailHref }: {
  refPublica: string;
  lang: "es" | "en";
  t: TextosFicha;
  waHref: string | null;
  mailHref: string;
}) {
  const tl = TEXTOS_LEAD[lang];
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [mensaje, setMensaje] = useState(() => t.formMsgPre(refPublica));
  const [consentimiento, setConsentimiento] = useState(false);
  const [avisoConsentimiento, setAvisoConsentimiento] = useState(false);
  const [empresa, setEmpresa] = useState(""); // trampa anti-spam (invisible)
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [fallo, setFallo] = useState(false);

  const enviar = async () => {
    if (!nombre.trim() || !email.trim()) return;
    if (!consentimiento) { setAvisoConsentimiento(true); return; }
    setEnviando(true);
    setFallo(false);
    try {
      await enviarLead({
        formulario: "ficha_casa",
        nombre: nombre.trim(),
        email: email.trim(),
        telefono: telefono.trim() || null,
        mensaje: mensaje.trim() || null,
        ref: refPublica.toLowerCase(),
        criterios: { idioma: lang },
        consentimiento_rgpd: true,
        idioma: lang,
        honeypot: empresa,
      });
      setEnviado(true);
    } catch {
      setFallo(true);
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <div className="px-form-ok" role="status">
        <p className="px-form-ok-titulo">✓ {t.formOkTitle}</p>
        <p>{t.formOk}</p>
      </div>
    );
  }

  return (
    <div className="px-form">
      <p className="px-form-titulo">{t.formTitle}</p>
      <label className="px-form-campo">
        <span>{t.formName}</span>
        <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" />
      </label>
      <label className="px-form-campo">
        <span>{t.formEmail}</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </label>
      <label className="px-form-campo">
        <span>{t.formPhone}</span>
        <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} autoComplete="tel" />
      </label>
      <label className="px-form-campo">
        <span>{t.formMsg}</span>
        <textarea rows={3} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
      </label>
      <input type="text" name="empresa" value={empresa} onChange={(e) => setEmpresa(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="px-form-trampa" />
      <label className="px-form-consent">
        <input type="checkbox" checked={consentimiento} onChange={(e) => { setConsentimiento(e.target.checked); setAvisoConsentimiento(false); }} />
        <span>{tl.consentimiento}</span>
      </label>
      {avisoConsentimiento && <p className="px-form-aviso">{tl.faltaConsentimiento}</p>}
      <button type="button" className="px-boton px-boton-form" disabled={enviando} onClick={enviar}>
        {enviando ? tl.enviando : t.formSend}
      </button>
      {fallo && (
        <div className="px-form-error" role="alert">
          <p className="px-form-error-titulo">{tl.errorTitulo}</p>
          <p>{tl.errorTexto}</p>
          <div className="px-form-error-botones">
            {waHref && <a className="px-boton px-boton-wa" href={waHref} target="_blank" rel="noopener noreferrer">{tl.porWhatsapp}</a>}
            <a className="px-boton px-boton-mail" href={mailHref}>{t.email}</a>
            <button type="button" className="px-boton px-boton-reintento" onClick={enviar}>{tl.reintentar}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="px-bloque">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Gallery({ imgs, alt, estado, prevLabel, nextLabel, photoLabel, openLabel, closeLabel }: {
  imgs: string[]; alt: string; estado: string; prevLabel: string; nextLabel: string; photoLabel: string;
  openLabel: string; closeLabel: string;
}) {
  const [idx, setIdx] = useState(0);
  const [visor, setVisor] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const visorTrack = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const idxRef = useRef(0);
  idxRef.current = idx;
  // Desplazamiento programado en curso (flechas, teclado, miniaturas).
  // Mientras dura, el onScroll NO debe derivar el índice de la posición
  // intermedia: si lo hace, el índice «rebota» a la foto anterior a mitad
  // de la animación y cualquier efecto que reaccione a idx deshace el
  // desplazamiento (ese era el fallo del visor: la foto nunca cambiaba).
  const programatico = useRef<{ el: HTMLDivElement; destino: number; hasta: number } | null>(null);

  const desplazar = (el: HTMLDivElement | null, n: number) => {
    if (!el || !el.clientWidth) return;
    const distancia = Math.abs(n - idxRef.current);
    programatico.current = { el, destino: n, hasta: Date.now() + Math.min(400 + distancia * 200, 1600) };
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  };
  const go = (i: number) => {
    const n = (i + imgs.length) % imgs.length;
    setIdx(n);
    // Se desplaza la pista visible: la del visor si está abierto; si no,
    // la principal. (Antes go() solo movía la principal y un efecto
    // movía la del visor al cambiar idx: ese efecto era el que revertía
    // la animación cuando el onScroll rebotaba el índice.)
    desplazar(visor ? visorTrack.current : track.current, n);
  };
  // Sincroniza el contador con la posición real de una pista. Durante un
  // desplazamiento programado se ignora hasta llegar al destino (o hasta
  // que caduca el plazo de seguridad); en deslizamiento del usuario
  // (táctil o arrastre) actualiza idx y el snap deja el valor final al
  // soltar.
  const alDesplazar = (el: HTMLDivElement | null) => {
    if (!el || !el.clientWidth) return;
    const p = programatico.current;
    if (p && p.el === el) {
      const destinoPx = p.destino * el.clientWidth;
      if (Math.abs(el.scrollLeft - destinoPx) <= 2 || Date.now() > p.hasta) {
        programatico.current = null;
      } else {
        return;
      }
    }
    const n = Math.min(Math.max(Math.round(el.scrollLeft / el.clientWidth), 0), imgs.length - 1);
    if (n !== idxRef.current) setIdx(n);
  };
  const onScroll = () => alDesplazar(track.current);
  // Arrastre con ratón (en táctil manda el scroll nativo con snap).
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // El usuario toma el control: cancela cualquier desplazamiento
    // programado en curso para que el contador siga su gesto.
    programatico.current = null;
    if (e.pointerType !== "mouse") return;
    const el = track.current;
    if (!el) return;
    drag.current = { x: e.clientX, left: el.scrollLeft, moved: false };
    el.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = track.current;
    if (!el || !drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 4) drag.current.moved = true;
    el.scrollLeft = drag.current.left - dx;
  };
  const onPointerUp = () => {
    const el = track.current;
    if (el && drag.current?.moved) go(Math.round(el.scrollLeft / el.clientWidth));
    drag.current = null;
  };
  const abrirVisor = (i: number) => {
    if (drag.current?.moved) return;
    setIdx(i);
    setVisor(true);
  };

  useEffect(() => {
    if (!visor) return;
    const el = visorTrack.current;
    if (el) el.scrollLeft = idxRef.current * el.clientWidth;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVisor(false);
      if (e.key === "ArrowRight") go(idxRef.current + 1);
      if (e.key === "ArrowLeft") go(idxRef.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prevOverflow; window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visor]);

  // (Sin efecto que desplace el visor al cambiar idx: go() ya desplaza la
  // pista visible. Ese efecto, combinado con el onScroll que derivaba idx
  // de posiciones intermedias, revertía cada desplazamiento del visor.)

  // Al cerrar el visor, la galería principal queda en la misma foto.
  useEffect(() => {
    if (!visor) {
      const el = track.current;
      if (el) el.scrollLeft = idxRef.current * el.clientWidth;
    }
  }, [visor]);

  const flechas = (claseExtra = "") => imgs.length > 1 && (
    <>
      <button type="button" aria-label={prevLabel} onClick={() => go(idxRef.current - 1)} className={`px-galeria-nav px-galeria-prev ${claseExtra}`}><ChevronLeft size={22} aria-hidden="true" /></button>
      <button type="button" aria-label={nextLabel} onClick={() => go(idxRef.current + 1)} className={`px-galeria-nav px-galeria-next ${claseExtra}`}><ChevronRight size={22} aria-hidden="true" /></button>
    </>
  );

  return (
    <div className="px-galeria">
      <div className="px-galeria-marco">
        <div
          ref={track}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="px-galeria-pista"
        >
          {imgs.map((src, i) => (
            <button key={src + i} type="button" className="px-galeria-foto" onClick={() => abrirVisor(i)} aria-label={`${openLabel} — ${photoLabel} ${i + 1}`}>
              <img src={src} alt={`${alt} — ${photoLabel} ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} decoding="async" draggable={false} />
            </button>
          ))}
        </div>
        {estado && <span className="px-galeria-estado">{estado}</span>}
        {flechas()}
        {imgs.length > 1 && <span className="px-galeria-contador" aria-live="polite">{idx + 1} / {imgs.length}</span>}
      </div>
      {imgs.length > 1 && (
        <div className="px-miniaturas">
          {imgs.map((src, i) => (
            <button key={src + i} type="button" aria-label={`${photoLabel} ${i + 1}`} aria-pressed={i === idx} onClick={() => go(i)}>
              <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
            </button>
          ))}
        </div>
      )}

      {visor && (
        <div className="px-visor" role="dialog" aria-modal="true" aria-label={`${photoLabel} ${idx + 1} / ${imgs.length}`}>
          <button type="button" className="px-visor-cerrar" aria-label={closeLabel} onClick={() => setVisor(false)}><X size={24} aria-hidden="true" /></button>
          <div
            ref={visorTrack}
            className="px-visor-pista"
            onScroll={() => alDesplazar(visorTrack.current)}
            onPointerDown={() => { programatico.current = null; }}
          >
            {imgs.map((src, i) => (
              <img key={src + i} src={src} alt={`${alt} — ${photoLabel} ${i + 1}`} loading={Math.abs(i - idx) <= 1 ? "eager" : "lazy"} decoding="async" draggable={false} />
            ))}
          </div>
          {flechas("px-galeria-nav-visor")}
          <span className="px-visor-contador">{idx + 1} / {imgs.length}</span>
        </div>
      )}
    </div>
  );
}

function VideoSection({ items, poster, label, playLabel }: { items: VideoItem[]; poster: string | null; label: string; playLabel: string }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const vidRef = useRef<HTMLVideoElement>(null);
  const item = items[Math.min(active, items.length - 1)];

  const start = () => {
    setPlaying(true);
    if (item.kind === "file") {
      requestAnimationFrame(() => { vidRef.current?.play().catch(() => {}); });
    }
  };
  const choose = (i: number) => { setActive(i); setPlaying(false); };

  return (
    <div>
      <div className="px-video-marco">
        {item.kind === "file" ? (
          <video
            key={item.url}
            ref={vidRef}
            src={item.url}
            poster={poster ?? undefined}
            playsInline
            controls={playing}
            preload="none"
            onPlay={() => setPlaying(true)}
          />
        ) : playing ? (
          <iframe
            key={item.embed}
            src={item.embed}
            title={label}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div
            style={poster ? { position: "absolute", inset: 0, backgroundImage: `url(${poster})`, backgroundSize: "cover", backgroundPosition: "center" } : { position: "absolute", inset: 0 }}
            aria-hidden="true"
          />
        )}
        {!playing && (
          <button type="button" onClick={start} aria-label={playLabel} className="px-video-play">
            <span><Play size={26} fill="currentColor" aria-hidden="true" /></span>
          </button>
        )}
      </div>
      {items.length > 1 && (
        <div className="px-miniaturas" style={{ display: "flex", padding: "0.6rem 0 0" }}>
          {items.map((it, i) => (
            <button key={it.url + i} type="button" onClick={() => choose(i)} aria-label={`${label} ${i + 1}`} aria-pressed={i === active} style={{ aspectRatio: "16/9" }}>
              {it.kind === "file" ? (
                <video src={`${it.url}${it.url.includes("#") ? "" : "#t=0.1"}`} preload="metadata" muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              ) : (
                <span style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#eeebe3" }}><Play size={18} aria-hidden="true" /></span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
