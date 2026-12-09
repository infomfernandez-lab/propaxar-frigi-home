// src/pages/PropiedadPublica.tsx
// Ficha pública de propiedad — datos ya preparados por la función web-propiedad.
import React, { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { buildShareMeta } from "@/lib/propertyShare";
import { Helmet } from "react-helmet-async";
import { Bed, Bath, Home, MapPin, ChevronLeft, ChevronRight, Ruler, Trees, Play } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { normalizeVideos, videoItem, type VideoItem } from "@/lib/propertyVideos";

const API = "https://jkirjhpnddkrkpghpxdz.supabase.co/functions/v1/web-propiedad";
const ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpraXJqaHBuZGRrcmtwZ2hweGR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3OTkyOTksImV4cCI6MjA5MzM3NTI5OX0.sot9GO_j8ZBXSFuccRz86Lnzfr2wiJ4w6ouV4f5ipjI";

type Bi = { es: string | null; en: string | null };
type Txt = string | Bi | null | undefined;
interface Propiedad {
  encontrada: true;
  ref?: string | null;
  titulo: string;
  precio?: number | null;
  habitaciones?: number | null;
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
  descripcion?: Txt;
  caracteristicas?: Txt[] | null;
  analisis?: { clave?: string; es?: Txt; en?: Txt; texto?: Txt }[] | null;
  puntosFuertes?: string | null;
  aspectosAConsiderar?: string | null;
}

const L = {
  es: { notFound: "Propiedad no encontrada", notFoundSub: "Puede que ya no esté disponible.", loading: "Cargando…", desc: "Descripción", feat: "Características", analysis: "Análisis", strong: "Puntos fuertes", consider: "Aspectos a considerar", built: "construidos", plot: "parcela", video: "Vídeo", playVideo: "Reproducir vídeo" },
  en: { notFound: "Property not found", notFoundSub: "It may no longer be available.", loading: "Loading…", desc: "Description", feat: "Features", analysis: "Analysis", strong: "Strengths", consider: "Things to consider", built: "built", plot: "plot", video: "Video", playVideo: "Play video" },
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
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-2xl font-semibold">Propaxar</h1>
        <p className="text-muted-foreground">No se ha podido mostrar esta ficha completa. / This listing could not be fully displayed.</p>
      </div>
    );
  }
}

function PropiedadInner() {
  const { ref } = useParams<{ ref: string }>();
  const { language: lang, setLanguage } = useLanguage();
  const t = L[lang];
  const [prop, setProp] = useState<Propiedad | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "notfound">("loading");

  useEffect(() => {
    window.scrollTo(0, 0);
    let cancel = false;
    setState("loading");
    const cleanRef = (ref ?? "").trim().toLowerCase();
    const url = `${API}?ref=${encodeURIComponent(cleanRef)}`;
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

  const meta = (
    <Helmet>
      <title>{prop ? `${pick(prop.titulo, lang)} | Propaxar` : "Propaxar"}</title>
      <meta name="robots" content="noindex, nofollow" />
      <link rel="canonical" href={shareUrl} />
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

  if (state === "loading")
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">{meta}{t.loading}</div>;

  if (state === "notfound" || !prop)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-6 text-center">
        {meta}
        <h1 className="text-2xl font-semibold text-foreground">{t.notFound}</h1>
        <p className="text-muted-foreground">{t.notFoundSub}</p>
      </div>
    );

  const gal = Array.isArray(prop.galeria) ? prop.galeria.filter((x) => typeof x === "string" && x) : [];
  const imgs = gal.length ? gal : prop.imagenPortada ? [prop.imagenPortada] : [];
  const precio = pick(prop.precioFormateado, lang) || (lang === "es" ? "Consultar precio" : "Price on request");
  const periodo = pick(prop.precioPeriodo, lang);
  const descripcion = pick(prop.descripcion, lang);
  const feats = (Array.isArray(prop.caracteristicas) ? prop.caracteristicas : []).map((f) => pick(f, lang)).filter(Boolean);
  const analisis = (Array.isArray(prop.analisis) ? prop.analisis : []).map((a) => ({ clave: pick(a?.clave, lang), texto: pick(a?.[lang] ?? a?.es ?? a?.texto, lang) })).filter((a) => a.texto);
  const fuertes = lines(prop.puntosFuertes);
  const considerar = lines(prop.aspectosAConsiderar);
  const videos = normalizeVideos(prop.videos).map(videoItem);

  const stats = [
    pick(prop.habitacionesLabel, lang) && { icon: Bed, text: pick(prop.habitacionesLabel, lang) },
    pick(prop.banosLabel, lang) && { icon: Bath, text: pick(prop.banosLabel, lang) },
    prop.m2Construidos && { icon: Ruler, text: `${prop.m2Construidos} m² ${t.built}` },
    prop.m2Parcela && { icon: Trees, text: `${prop.m2Parcela} m² ${t.plot}` },
    pick(prop.tipoLabel, lang) && { icon: Home, text: pick(prop.tipoLabel, lang) },
  ].filter(Boolean) as { icon: typeof Bed; text: string }[];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 md:pb-0">
      {meta}
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-border">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-4 h-14">
          <span aria-hidden="true" className="w-9 h-9 rounded-full border border-foreground flex items-center justify-center font-semibold select-none pointer-events-none">P</span>
          <div className="flex gap-1 text-sm">
            {(["es", "en"] as const).map((l) => (
              <button key={l} onClick={() => setLanguage(l)} className={`px-2 py-1 rounded ${lang === l ? "bg-foreground text-background" : "text-muted-foreground"}`}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
      </header>

      {imgs.length > 0 && <Gallery imgs={imgs} alt={pick(prop.titulo, lang)} />}

      {videos.length > 0 && <VideoSection items={videos} poster={prop.imagenPortada ?? imgs[0] ?? null} label={t.video} playLabel={t.playVideo} />}

      <main className="max-w-5xl mx-auto px-4 py-6 md:py-10">
        <div className="space-y-8 min-w-0">
          <section>
            <div className="flex flex-wrap gap-2 mb-3 text-xs uppercase tracking-wider">
              {pick(prop.modalidadLabel, lang) && <span className="px-2 py-1 bg-foreground text-background rounded">{pick(prop.modalidadLabel, lang)}</span>}
              {pick(prop.estadoLabel, lang) && <span className="px-2 py-1 border border-border rounded text-muted-foreground">{pick(prop.estadoLabel, lang)}</span>}
            </div>
            <h1 className="text-2xl md:text-4xl font-semibold leading-tight">{pick(prop.titulo, lang)}</h1>
            {prop.ubicacion && <p className="mt-2 flex items-center gap-1 text-muted-foreground"><MapPin className="w-4 h-4" />{pick(prop.ubicacion, lang)}</p>}
            <p className="mt-4 text-2xl font-semibold">{precio}{periodo && <span className="text-base font-normal text-muted-foreground"> {periodo}</span>}</p>
            {stats.length > 0 && (
              <ul className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {stats.map(({ icon: I, text }) => (
                  <li key={text} className="flex items-center gap-2 text-sm border border-border rounded-lg px-3 py-2"><I className="w-4 h-4 shrink-0" />{text}</li>
                ))}
              </ul>
            )}
          </section>

          {descripcion && <Block title={t.desc}><p className="whitespace-pre-line leading-relaxed text-muted-foreground">{descripcion}</p></Block>}

          {feats.length > 0 && (
            <Block title={t.feat}>
              <ul className="grid sm:grid-cols-2 gap-2">{feats.map((f, i) => <li key={i} className="text-sm before:content-['—'] before:mr-2 before:text-muted-foreground">{f}</li>)}</ul>
            </Block>
          )}

          {analisis.length > 0 && (
            <Block title={t.analysis}>
              <dl className="space-y-4">{analisis.map((a, i) => (
                <div key={i}><dt className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{a.clave}</dt><dd className="whitespace-pre-line text-sm leading-relaxed">{a.texto}</dd></div>
              ))}</dl>
            </Block>
          )}

          {fuertes.length > 0 && <Block title={t.strong}><ul className="space-y-2">{fuertes.map((x, i) => <li key={i} className="text-sm">+ {x}</li>)}</ul></Block>}
          {considerar.length > 0 && <Block title={t.consider}><ul className="space-y-2">{considerar.map((x, i) => <li key={i} className="text-sm">· {x}</li>)}</ul></Block>}
        </div>
      </main>

      {/* Barra fija móvil: solo precio */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-background border-t border-border px-4 pt-3 flex items-center justify-between gap-3" style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
        <p className="font-semibold leading-tight min-w-0 truncate">{precio}{periodo && <span className="text-sm font-normal text-muted-foreground"> {periodo}</span>}</p>
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border pt-6">
      <h2 className="text-lg font-semibold mb-3">{title}</h2>
      {children}
    </section>
  );
}

function Gallery({ imgs, alt }: { imgs: string[]; alt: string }) {
  const [idx, setIdx] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const go = (i: number) => {
    const n = (i + imgs.length) % imgs.length;
    track.current?.scrollTo({ left: n * track.current.clientWidth, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = track.current;
    if (el) setIdx(Math.round(el.scrollLeft / el.clientWidth));
  };
  return (
    <div className="relative max-w-5xl mx-auto md:px-4 md:pt-6">
      <div ref={track} onScroll={onScroll} className="flex overflow-x-auto snap-x snap-mandatory md:rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {imgs.map((src, i) => (
          <img key={src + i} src={src} alt={`${alt} ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} className="w-full shrink-0 snap-center aspect-[4/3] md:aspect-[16/9] object-cover" />
        ))}
      </div>
      {imgs.length > 1 && (
        <>
          <button aria-label="Anterior" onClick={() => go(idx - 1)} className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 items-center justify-center"><ChevronLeft className="w-5 h-5" /></button>
          <button aria-label="Siguiente" onClick={() => go(idx + 1)} className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 items-center justify-center"><ChevronRight className="w-5 h-5" /></button>
          <span className="absolute bottom-3 right-3 md:right-7 text-xs px-2 py-1 rounded-full bg-foreground/70 text-background">{idx + 1} / {imgs.length}</span>
        </>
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
    <section aria-label={label} className="w-full border-t border-border">
      <div className="max-w-5xl mx-auto px-4 pt-6 md:pt-8">
        <h2 className="text-lg font-semibold">{label}</h2>
      </div>
      <div className="relative w-full aspect-video bg-black mt-3">
        {item.kind === "file" ? (
          <video
            key={item.url}
            ref={vidRef}
            src={item.url}
            poster={poster ?? undefined}
            playsInline
            controls={playing}
            preload="none"
            className="absolute inset-0 w-full h-full object-contain"
            onPlay={() => setPlaying(true)}
          />
        ) : playing ? (
          <iframe
            key={item.embed}
            src={item.embed}
            title={label}
            className="absolute inset-0 w-full h-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={poster ? { backgroundImage: `url(${poster})` } : undefined}
            aria-hidden="true"
          />
        )}
        {!playing && (
          <button
            type="button"
            onClick={start}
            aria-label={playLabel}
            className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors hover:bg-black/40"
          >
            <span className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-background/90 flex items-center justify-center shadow-lg">
              <Play className="w-7 h-7 md:w-8 md:h-8 translate-x-0.5" fill="currentColor" />
            </span>
          </button>
        )}
      </div>
      {items.length > 1 && (
        <div className="max-w-5xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((it, i) => (
            <button
              key={it.url + i}
              type="button"
              onClick={() => choose(i)}
              aria-label={`${label} ${i + 1}`}
              aria-pressed={i === active}
              className={`relative shrink-0 w-28 md:w-36 aspect-video overflow-hidden rounded-md border-2 ${i === active ? "border-foreground" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              {it.kind === "file" ? (
                <video src={`${it.url}${it.url.includes("#") ? "" : "#t=0.1"}`} preload="metadata" muted playsInline className="w-full h-full object-cover" />
              ) : (
                <span className="w-full h-full bg-muted flex items-center justify-center"><Play className="w-5 h-5" /></span>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
