// Builds the WhatsApp/social preview tags for a public property page.
type ShareLang = "es" | "en";

const text = (v: unknown, lang: ShareLang): string => {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v).trim();
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    const x = o[lang] ?? o.es ?? o.en;
    return typeof x === "string" || typeof x === "number" ? String(x).trim() : "";
  }
  return "";
};
const clean = (s: string) => (s && !/^(null|undefined)$/i.test(s) ? s : "");

export interface ShareInput {
  ref?: string | null;
  titulo?: unknown;
  precio?: number | null;
  ubicacion?: unknown;
  habitaciones?: number | null;
  habitacionesLabel?: unknown;
  m2Construidos?: number | null;
  imagenPortada?: string | null;
}

export function formatSharePrice(precio: number | null | undefined, lang: ShareLang): string {
  if (typeof precio !== "number" || !isFinite(precio) || precio <= 0) return "";
  const n = Math.round(precio).toString().replace(/\B(?=(\d{3})+(?!\d))/g, lang === "es" ? "." : ",");
  return lang === "es" ? `${n} €` : `€${n}`;
}

// Resized 1200x630 JPEG (~120 KB) so WhatsApp accepts the thumbnail.
export function shareImageUrl(cover: string | null | undefined): string {
  if (!cover || !/^https:\/\//i.test(cover)) return "";
  return `https://wsrv.nl/?url=${encodeURIComponent(cover)}&w=1200&h=630&fit=cover&q=75&output=jpg`;
}

export function buildShareMeta(p: ShareInput, urlRef: string, lang: ShareLang) {
  const refLabel = clean(text(p.ref, lang)).toUpperCase() || urlRef.toUpperCase();
  const title = clean(text(p.titulo, lang));
  const price = formatSharePrice(p.precio, lang) || (lang === "es" ? "Consultar precio" : "Price on request");
  const beds = typeof p.habitaciones === "number" && p.habitaciones > 0
    ? String(p.habitaciones)
    : clean(text(p.habitacionesLabel, lang)).match(/\d+/)?.[0] ?? "";
  const m2 = typeof p.m2Construidos === "number" && p.m2Construidos > 0 ? `${p.m2Construidos} m²` : "";
  const zone = clean(text(p.ubicacion, lang));
  return {
    title: [title || "Propaxar", price].join(" · "),
    description: [
      beds ? `${beds} ${lang === "es" ? "dorm." : "bed"}` : "",
      m2,
      zone,
      `Ref. ${refLabel}`,
    ].filter(Boolean).join(" · "),
    image: shareImageUrl(p.imagenPortada),
    url: `https://propaxar.es/${encodeURIComponent(urlRef.toLowerCase())}${lang === "en" ? "?lang=en" : ""}`,
  };
}
