// src/pages/BrochurePublico.tsx
// Brochure de una casa con el diseño aprobado por Manuel
// (Propaxar-Brochure-web.html), copiado tal cual; solo cambian
// los datos de ejemplo por los reales que devuelve web-brochure.
// Este MISMO pintado sirve en dos rutas:
//  · /b/:codigo — el brochure privado con código no adivinable
//    (SQL 30), el que se envía a un cliente. Su botón «Agendar
//    llamada» sale siempre y lleva a /llamada (esa página ya
//    comprueba su interruptor en el servidor).
//  · /<ref> — la página pública de la casa (CasaPublica), que
//    desde 2026-12-26 ES este diseño y ya no la ficha típica.
//    Aquí los botones los manda el servidor (web-llamada,
//    «estado»): con los interruptores apagados no sale ningún
//    botón y la página es el brochure limpio; con
//    «cliente_reserva_llamada» encendido sale «Agendar llamada»
//    (el botón del diseño, que es el botón 1 de los tres); con
//    «cliente_botones_web» encendido se añaden debajo los botones
//    2 y 3 (AccionesCliente), sin duplicar el de la llamada.
// La casa solo sale si está publicada; con la clave de equipo
// (?vista=) Manuel lo ve como «Solo vista previa». Sin fotos, la
// ilustración de Frigiliana del diseño. El plano solo saldría si
// la ficha tuviera uno (hoy no hay campo: la función devuelve
// plano:null y la figura no se pinta). noindex siempre.
import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Phone } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/lib/supabase";
import { estadoCliente, type EstadoCliente } from "@/lib/cliente-funciones";
import AccionesCliente from "@/components/AccionesCliente";
import fotoFrigiliana from "@/assets/frigiliana-street.jpg";
import "./BrochurePublico.css";

type Modo = {
  tipo: string;
  precio: number | null;
  precioFormateado?: { es: string; en: string } | string | null;
  fianza?: number | null;
  duracion?: string | null;
  incluido?: string | null;
  disponible?: boolean | null;
};

type Brochure = {
  ok: true;
  encontrada: true;
  vista_previa?: boolean;
  ref?: string | null;
  titulo?: string | null;
  tituloEn?: string | null;
  zona?: string | null;
  pueblo?: string | null;
  fotos?: string[] | null;
  imagenPortada?: string | null;
  plano?: string | null;
  descripcion?: { es?: string | null; en?: string | null } | string | null;
  descripcionEn?: string | null;
  puntosFuertes?: string | null;
  obraNueva?: boolean | null;
  gastosComunidad?: { importe: number; periodo: string; formateado?: { es: string; en: string } } | null;
  habitaciones?: number | null;
  banos?: number | null;
  m2Construidos?: number | null;
  m2Parcela?: number | null;
  modos?: Modo[] | null;
  papeles?: {
    hay_expediente?: boolean;
    nota_simple_ok?: boolean;
    catastro_ok?: boolean;
    certificado_ok?: boolean;
    sin_cargas?: boolean;
  } | null;
  diaCualquiera?: string | null;
  costeComprador?: Record<string, number> | null;
};

const T = {
  es: {
    noEncontrada: "Este brochure no está disponible",
    noEncontradaSub: "Puede que la casa ya no esté publicada.",
    cargando: "Cargando…",
    previa: "Solo vista previa — esta casa no está publicada",
    dormitorios: "dormitorios", banos: "baños",
    cuesta: "Lo que cuesta de verdad",
    cuestaIntro: "El precio del anuncio no es lo que acabas pagando. Aquí tienes la cuenta completa, antes de venir a verla.",
    cuestaIntroAlquiler: "Aquí tienes la cuenta completa del alquiler, antes de venir a verla.",
    precioCasa: "Precio de la casa",
    itp: (pct: number) => `Impuesto de compra (ITP, ${pct} %)`,
    iva: (iva: number, ajd: number) => `Impuestos de obra nueva (IVA ${iva} % + AJD ${ajd} %)`,
    notaria: "Notaría, registro y gestoría (estimado)",
    entre: (a: string, b: string) => `entre ${a} y ${b}`,
    comunidad: "Gastos de comunidad",
    alMes: "/mes",
    notaSegundaMano: "Cálculo orientativo para una vivienda de segunda mano en Andalucía. El importe final depende de cada compra y se confirma antes de firmar.",
    notaObraNueva: "Cálculo orientativo para una vivienda de obra nueva en Andalucía (IVA + AJD, sin ITP). El importe final depende de cada compra y se confirma antes de firmar.",
    papelesTitulo: "Los papeles, ya revisados",
    notaSimple: "Nota simple al día",
    sinCargas: "Sin cargas",
    catastro: "Catastro correcto",
    certificado: "Certificado energético",
    precioMes: "Precio al mes",
    fianza: "Fianza",
    duracion: "Duración",
    incluye: "Qué incluye",
    diaTitulo: "Un día cualquiera, aquí",
    diaNota: "La dirección exacta te la damos al concertar la visita.",
    agendar: "Agendar mi llamada",
    agendarFija: "Agendar llamada de 15 min",
    agendarLarga: "Agendar llamada de 15 minutos",
    volver: "Ver más casas en Propaxar",
  },
  en: {
    noEncontrada: "This brochure isn't available",
    noEncontradaSub: "The home may no longer be published.",
    cargando: "Loading…",
    previa: "Preview only — this home isn't published",
    dormitorios: "bedrooms", banos: "bathrooms",
    cuesta: "What it really costs",
    cuestaIntro: "The asking price isn't what you end up paying. Here is the full breakdown, before you come and see it.",
    cuestaIntroAlquiler: "Here is the full rental breakdown, before you come and see it.",
    precioCasa: "Price of the home",
    itp: (pct: number) => `Purchase tax (ITP, ${pct}%)`,
    iva: (iva: number, ajd: number) => `New-build taxes (VAT ${iva}% + AJD ${ajd}%)`,
    notaria: "Notary, registry and agent fees (estimated)",
    entre: (a: string, b: string) => `between ${a} and ${b}`,
    comunidad: "Community fees",
    alMes: "/month",
    notaSegundaMano: "Indicative calculation for a resale home in Andalusia. The final amount depends on each purchase and is confirmed before signing.",
    notaObraNueva: "Indicative calculation for a new-build home in Andalusia (VAT + AJD, no ITP). The final amount depends on each purchase and is confirmed before signing.",
    papelesTitulo: "The paperwork, already checked",
    notaSimple: "Land registry note up to date",
    sinCargas: "No charges",
    catastro: "Cadastre in order",
    certificado: "Energy certificate",
    precioMes: "Price per month",
    fianza: "Deposit",
    duracion: "Duration",
    incluye: "What's included",
    diaTitulo: "An ordinary day, around here",
    diaNota: "We'll give you the exact address when we arrange the viewing.",
    agendar: "Book my call",
    agendarFija: "Book a 15-minute call",
    agendarLarga: "Book a 15-minute call",
    volver: "See more homes at Propaxar",
  },
} as const;

const eur = (n: number) => `${Math.round(n).toLocaleString("es-ES")} €`;
const pickTxt = (v: { es?: string | null; en?: string | null } | string | null | undefined, lang: "es" | "en"): string => {
  if (!v) return "";
  if (typeof v === "string") return v;
  return (lang === "en" ? v.en ?? v.es : v.es ?? v.en) ?? "";
};

function Check() {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 26 26" fill="none" stroke="#9CCBB4" strokeWidth="3">
      <path d="M4 14l6 6L22 6" />
    </svg>
  );
}

export type FuenteBrochure =
  | { tipo: "codigo"; valor: string }
  | { tipo: "ref"; valor: string };

export function BrochurePagina({ fuente, publica = false }: {
  fuente: FuenteBrochure;
  /** true solo en la ruta pública /<ref>: mandan los interruptores. */
  publica?: boolean;
}) {
  const [params] = useSearchParams();
  const { language: langCtx, setLanguage } = useLanguage();
  const lang: "es" | "en" = params.get("lang") === "en" ? "en" : params.get("lang") === "es" ? "es" : langCtx;
  useEffect(() => {
    if (params.get("lang") === "en") setLanguage("en");
    else if (params.get("lang") === "es") setLanguage("es");
  }, [params, setLanguage]);
  const t = T[lang];
  const [datos, setDatos] = useState<Brochure | null>(null);
  const [estado, setEstado] = useState<"cargando" | "ok" | "no">("cargando");
  const btsRef = useRef<HTMLDivElement>(null);
  const [fijaOff, setFijaOff] = useState(false);
  // Interruptores del proceso, SOLO en la página pública /<ref>:
  // lo que diga el servidor (web-llamada). Mientras no responda,
  // todo apagado: nunca se enseña un botón sin confirmarlo.
  const [cli, setCli] = useState<EstadoCliente | null>(null);

  useEffect(() => {
    if (!publica) return;
    let cancel = false;
    estadoCliente().then((e) => { if (!cancel) setCli(e); });
    return () => { cancel = true; };
  }, [publica]);

  // Avisa al prerender de la web pública de que ya hay datos
  // (mismo gesto que hacía la ficha anterior).
  useEffect(() => {
    if (!publica) return;
    const w = window as unknown as { prerenderReady?: boolean };
    w.prerenderReady = estado !== "cargando";
  }, [publica, estado]);

  useEffect(() => {
    let cancel = false;
    setEstado("cargando");
    if (publica) window.scrollTo(0, 0);
    supabase.functions
      .invoke("web-brochure", {
        body: {
          ...(fuente.tipo === "codigo"
            ? { codigo: fuente.valor }
            : { ref: fuente.valor.trim().toLowerCase() }),
          vista_clave: params.get("vista") ?? undefined,
          idioma: lang,
        },
      })
      .then(({ data }) => {
        if (cancel) return;
        const d = data as Brochure | { ok?: boolean } | null;
        if (d && (d as Brochure).ok === true && (d as Brochure).encontrada === true) {
          setDatos(d as Brochure);
          setEstado("ok");
        } else setEstado("no");
      })
      .catch(() => { if (!cancel) setEstado("no"); });
    return () => { cancel = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fuente.tipo, fuente.valor]);

  useEffect(() => {
    if (estado !== "ok" || !btsRef.current) return;
    const io = new IntersectionObserver(
      (e) => setFijaOff(e[0].isIntersecting),
      { threshold: 0.2 },
    );
    io.observe(btsRef.current);
    return () => io.disconnect();
  }, [estado]);

  const ogTitulo = datos ? (lang === "en" && datos.tituloEn ? datos.tituloEn : datos.titulo ?? "") : "";
  const ogDescripcion = datos
    ? (lang === "en" && datos.descripcionEn ? datos.descripcionEn : pickTxt(datos.descripcion, lang)).slice(0, 200)
    : "";
  const meta = (
    <Helmet>
      <title>{datos?.titulo ? `${lang === "en" && datos.tituloEn ? datos.tituloEn : datos.titulo} | Propaxar` : "Propaxar"}</title>
      <meta name="robots" content="noindex, nofollow" />
      {publica && datos && <link rel="canonical" href={`https://propaxar.es/${(datos.ref ?? "").toLowerCase()}`} />}
      {publica && datos && <meta property="og:type" content="website" />}
      {publica && datos && <meta property="og:title" content={ogTitulo} />}
      {publica && datos && ogDescripcion && <meta property="og:description" content={ogDescripcion} />}
      {publica && datos?.imagenPortada && <meta property="og:image" content={datos.imagenPortada} />}
      {publica && datos && <meta name="twitter:card" content="summary_large_image" />}
      {publica && datos && <meta name="twitter:title" content={ogTitulo} />}
      {publica && datos && ogDescripcion && <meta name="twitter:description" content={ogDescripcion} />}
      {publica && datos?.imagenPortada && <meta name="twitter:image" content={datos.imagenPortada} />}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Jost:wght@400;500;600&display=swap" rel="stylesheet" />
    </Helmet>
  );

  if (estado === "cargando")
    return <div className="pxb">{meta}<div className="centro"><p>{t.cargando}</p></div></div>;

  if (estado === "no" || !datos)
    return (
      <div className="pxb">
        {meta}
        <div className="centro">
          <h1 style={{ fontSize: 34 }}>{t.noEncontrada}</h1>
          <p>{t.noEncontradaSub}</p>
          <p><a href="/" style={{ color: "#2e6b57", fontWeight: 600 }}>{t.volver}</a></p>
        </div>
      </div>
    );

  const fotos = (datos.fotos ?? []).filter((x) => typeof x === "string" && x);
  const heroFoto = datos.imagenPortada || fotos[0] || fotoFrigiliana;
  const titulo = lang === "en" && datos.tituloEn ? datos.tituloEn : datos.titulo ?? "";
  const descripcion = lang === "en" && datos.descripcionEn ? datos.descripcionEn : pickTxt(datos.descripcion, lang);
  const modos = datos.modos ?? [];
  const venta = modos.find((m) => m.tipo === "venta") ?? null;
  const alquiler = modos.find((m) => m.tipo.startsWith("alquiler")) ?? null;
  const modoPrincipal = venta ?? alquiler;
  const precioPrincipal = modoPrincipal
    ? pickTxt(modoPrincipal.precioFormateado, lang) || (modoPrincipal.precio != null ? eur(modoPrincipal.precio) : "")
    : "";
  const stats = [
    datos.habitaciones != null ? `${datos.habitaciones} ${t.dormitorios}` : null,
    datos.banos != null ? `${datos.banos} ${t.banos}` : null,
    datos.m2Construidos != null ? `${datos.m2Construidos} m²` : null,
  ].filter(Boolean).join(", ");
  const lugar = [datos.pueblo, datos.zona].filter(Boolean).join(", ");

  const puntos = (datos.puntosFuertes ?? "")
    .split(/\r?\n+/)
    .map((x) => x.replace(/^[-•·\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 3)
    .map((linea) => {
      const corte = linea.split(/\s+[—–-]\s+|:\s+/);
      return corte.length > 1
        ? { titulo: corte[0].trim(), texto: corte.slice(1).join(" — ").trim() }
        : { titulo: linea, texto: "" };
    });

  // Cuenta de la compra (decisión de Manuel): en grande «Unos
  // [total] €» con el punto medio del rango redondeado a la
  // centena; notaría/registro/gestoría como «entre X e Y €».
  const c = datos.costeComprador ?? {};
  const itpPct = c.comprador_itp_pct ?? 7;
  const ivaPct = c.comprador_iva_obra_nueva_pct ?? 10;
  const ajdPct = c.comprador_ajd_obra_nueva_pct ?? 1.2;
  const gastosMin = (c.comprador_notaria_min ?? 600) + (c.comprador_registro_min ?? 400) + (c.comprador_gestoria_min ?? 300);
  const gastosMax = (c.comprador_notaria_max ?? 1200) + (c.comprador_registro_max ?? 800) + (c.comprador_gestoria_max ?? 500);
  let cuenta: { total: string; filas: { etiqueta: string; valor: string }[]; nota: string } | null = null;
  if (venta && venta.precio != null) {
    const precio = venta.precio;
    const impuesto = datos.obraNueva
      ? Math.round((precio * (ivaPct + ajdPct)) / 100)
      : Math.round((precio * itpPct) / 100);
    const totalMin = precio + impuesto + gastosMin;
    const totalMax = precio + impuesto + gastosMax;
    const unos = Math.round((totalMin + totalMax) / 2 / 100) * 100;
    cuenta = {
      total: `${lang === "es" ? "Unos" : "About"} ${eur(unos)}`,
      filas: [
        { etiqueta: t.precioCasa, valor: eur(precio) },
        {
          etiqueta: datos.obraNueva ? t.iva(ivaPct, ajdPct) : t.itp(itpPct),
          valor: eur(impuesto),
        },
        { etiqueta: t.notaria, valor: t.entre(eur(gastosMin), eur(gastosMax)) },
        ...(datos.gastosComunidad
          ? [{ etiqueta: t.comunidad, valor: `${eur(datos.gastosComunidad.importe)}${t.alMes}` }]
          : []),
      ],
      nota: datos.obraNueva ? t.notaObraNueva : t.notaSegundaMano,
    };
  }

  const pap = datos.papeles ?? {};
  const papelesVenta = !!(venta && pap.nota_simple_ok && pap.catastro_ok && pap.certificado_ok);
  const papelesAlquiler = !!(!venta && alquiler && pap.certificado_ok);

  const diaLineas = (datos.diaCualquiera ?? "")
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(\d{1,2}:\d{2})\s+(.*)$/);
      return m ? { hora: m[1], texto: m[2] } : { hora: "", texto: l };
    });

  const enlaceLlamada = `/llamada?ref=${encodeURIComponent((datos.ref ?? "").toLowerCase())}&lang=${lang}`;

  // Botones en la zona de acción. En el brochure privado
  // (/b/<código>) el botón del diseño sale siempre, como hasta
  // hoy. En la página pública (/<ref>) manda el servidor:
  // «Agendar llamada» solo si la reserva está encendida, y los
  // botones 2 y 3 solo si «cliente_botones_web» está encendido;
  // con todo apagado no sale ningún botón (brochure limpio).
  const mostrarAgendar = !publica || cli?.reserva_llamada === true;
  const mostrarBotones = publica && cli?.botones_web === true;
  const segundaFoto = fotos.length > 1 ? fotos[1] : null;

  return (
    <div className="pxb" style={publica && !mostrarAgendar ? { paddingBottom: 0 } : undefined}>
      {meta}
      {datos.vista_previa && <div className="previa">{t.previa}</div>}

      <header className="hero">
        <div className="logo"><img src="/brochure/logo.svg" alt="Propaxar" /></div>
        <div className="foto"><img src={heroFoto} alt={titulo} /></div>
        <div className="tx">
          {lugar && <div className="z">{lugar}</div>}
          <h1>{titulo}</h1>
          <div className="pr">
            {precioPrincipal && <b>{precioPrincipal}</b>}
            {stats && <span>{stats}</span>}
          </div>
          {datos.ref && <small>Ref. {datos.ref.toUpperCase()}</small>}
        </div>
      </header>

      {(descripcion || puntos.length > 0) && (
        <section className="casa">
          <div className="in">
            {segundaFoto
              ? <img className="ilustra" src={segundaFoto} alt={titulo} loading="lazy" />
              : <img className="ilustra" src="/brochure/ilustracion-terraza.svg" alt="" loading="lazy" />}
            <div className="txt">
              {descripcion && <p>{descripcion}</p>}
              {puntos.length > 0 && (
                <div className="tres">
                  {puntos.map((p, i) => (
                    <div key={i}><h3>{p.titulo}</h3>{p.texto}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {fotos.length > 0 && (
        <section>
          <div className="gal" tabIndex={0} aria-label={lang === "es" ? "Fotos de la casa" : "Photos of the home"}>
            {fotos.map((src, i) => (
              <figure key={src + i}>
                <div className="m"><img src={src} alt={`${titulo} — ${i + 1}`} loading="lazy" /></div>
              </figure>
            ))}
            {datos.plano && (
              <figure>
                <div className="m" style={{ padding: 16 }}><img src={datos.plano} alt={lang === "es" ? "Plano de la casa" : "Floor plan"} loading="lazy" style={{ objectFit: "contain" }} /></div>
                <figcaption>{lang === "es" ? "Plano de la casa" : "Floor plan"}</figcaption>
              </figure>
            )}
          </div>
        </section>
      )}

      {(cuenta || (alquiler && !venta) || papelesVenta || papelesAlquiler) && (
        <section className="num">
          <div className="top">
            <div className="in txt">
              <h2>{t.cuesta}</h2>
              <p style={{ maxWidth: "34em" }}>{venta ? t.cuestaIntro : t.cuestaIntroAlquiler}</p>
              {cuenta && <div className="tot">{cuenta.total}</div>}
              {!cuenta && alquiler?.precio != null && <div className="tot">{eur(alquiler.precio)}{t.alMes}</div>}
            </div>
          </div>
          <div className="in fil">
            <div>
              {cuenta && cuenta.filas.map((f) => (
                <div className="row" key={f.etiqueta}><span>{f.etiqueta}</span><b>{f.valor}</b></div>
              ))}
              {!cuenta && alquiler && (
                <>
                  {alquiler.precio != null && (
                    <div className="row"><span>{t.precioMes}</span><b>{eur(alquiler.precio)}</b></div>
                  )}
                  {alquiler.fianza != null && (
                    <div className="row"><span>{t.fianza}</span><b>{eur(alquiler.fianza)}</b></div>
                  )}
                  {alquiler.duracion && (
                    <div className="row"><span>{t.duracion}</span><b>{alquiler.duracion}</b></div>
                  )}
                  {alquiler.incluido && (
                    <div className="row"><span>{t.incluye}</span><b>{alquiler.incluido}</b></div>
                  )}
                </>
              )}
              {cuenta && <p className="nota" style={{ paddingTop: 16 }}>{cuenta.nota}</p>}
            </div>
            {(papelesVenta || papelesAlquiler) && (
              <div className="pap">
                <h3>{t.papelesTitulo}</h3>
                <ul>
                  {papelesVenta && <li><Check />{t.notaSimple}</li>}
                  {papelesVenta && pap.sin_cargas && <li><Check />{t.sinCargas}</li>}
                  {papelesVenta && <li><Check />{t.catastro}</li>}
                  {(papelesVenta || papelesAlquiler) && <li><Check />{t.certificado}</li>}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {diaLineas.length > 0 && (
        <section className="dia">
          <div className="im"><img src={fotoFrigiliana} alt="" loading="lazy" /></div>
          <div className="in">
            <h2 style={{ padding: "20px 0 24px" }}>{t.diaTitulo}</h2>
            {diaLineas.map((l, i) => (
              <div className="hr" key={i}>
                {l.hora && <time>{l.hora}</time>}
                <div>{l.texto}</div>
              </div>
            ))}
            <p className="nota">{t.diaNota}</p>
          </div>
        </section>
      )}

      <section className="yo" id="llamada">
        <div className="in">
          <div className="cab">
            <div className="f">{lang === "es" ? "Tu foto" : "Your photo"}</div>
            <div className="txt">
              <h2>{lang === "es" ? "¿Hablamos 15 minutos?" : "Shall we talk for 15 minutes?"}</h2>
              <p>{lang === "es"
                ? "Me cuentas qué buscas y te digo, claro, si esta casa es para ti. Si no lo es, también."
                : "You tell me what you're looking for and I'll tell you honestly whether this home is for you. If it isn't, I'll tell you that too."}</p>
              <div>
                <div className="jo" style={{ fontSize: 24, marginBottom: 6 }}>Manuel Fernández</div>
                {lang === "es"
                  ? "Nacido en Frigiliana. Más de 15 años vendiendo casas en la zona."
                  : "Born in Frigiliana. Over 15 years selling homes in the area."}
              </div>
            </div>
          </div>
          {(mostrarAgendar || mostrarBotones) && (
            <div className="bts" ref={btsRef}>
              {mostrarAgendar && (
                <a className="btn n" href={enlaceLlamada}>{mostrarBotones ? t.agendarLarga : t.agendar}</a>
              )}
              {mostrarBotones && (
                <AccionesCliente refPublica={datos.ref ?? ""} lang={lang} />
              )}
            </div>
          )}
          <div className="pasos">
            <div><b>{lang === "es" ? "Hablamos." : "We talk."}</b> {lang === "es" ? "15 minutos, a la hora que elijas." : "15 minutes, at the time you choose."}</div>
            <div><b>{lang === "es" ? "Te busco hasta 5 casas." : "I find you up to 5 homes."}</b> {lang === "es" ? "En 24 horas las tienes en tu página privada." : "Within 24 hours they're on your private page."}</div>
            <div><b>{lang === "es" ? "Visitamos tus 3 favoritas." : "We visit your 3 favourites."}</b> {lang === "es" ? "Las elegimos juntos por teléfono." : "We choose them together on the call."}</div>
          </div>
          <div className="pie"><b>PROPAXAR</b><span>propaxar.es</span></div>
        </div>
      </section>

      {mostrarAgendar && (
        <nav className={`fija${fijaOff ? " off" : ""}`} aria-label={lang === "es" ? "Contacto" : "Contact"}>
          <a href={enlaceLlamada}><Phone size={20} aria-hidden="true" />{t.agendarFija}</a>
        </nav>
      )}
    </div>
  );
}

export default function BrochurePublico() {
  const { codigo } = useParams<{ codigo: string }>();
  return (
    <BrochurePagina
      key={codigo}
      fuente={{ tipo: "codigo", valor: codigo ?? "" }}
    />
  );
}
