// Normaliza la columna `videos` de la tabla propiedades para la ficha pública.
// Acepta: string simple, JSON string, array de URLs, array de objetos con url/src/...
export type VideoKind = "file" | "youtube" | "vimeo";

export interface VideoItem {
  url: string;
  kind: VideoKind;
  embed?: string;
}

const isHttp = (s: string) => /^https?:\/\//i.test(s.trim());

export function normalizeVideos(raw: unknown): string[] {
  if (raw == null) return [];
  if (typeof raw === "string") {
    const s = raw.trim();
    if (!s) return [];
    if (s.startsWith("[") || s.startsWith("{")) {
      try {
        return normalizeVideos(JSON.parse(s));
      } catch {
        /* no era JSON: se intenta como lista de enlaces */
      }
    }
    return s.split(/[\s,]+/).map((x) => x.trim()).filter(isHttp);
  }
  if (Array.isArray(raw)) {
    const out: string[] = [];
    for (const v of raw) for (const u of normalizeVideos(v)) if (!out.includes(u)) out.push(u);
    return out;
  }
  if (typeof raw === "object") {
    const o = raw as Record<string, unknown>;
    for (const k of ["url", "src", "videoUrl", "video_url", "enlace", "link", "video"]) {
      const v = o[k];
      if (typeof v === "string" && isHttp(v)) return [v.trim()];
      if (Array.isArray(v)) return normalizeVideos(v);
    }
  }
  return [];
}

export function videoItem(url: string): VideoItem {
  const u = url.trim();
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (yt) return { url: u, kind: "youtube", embed: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0` };
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { url: u, kind: "vimeo", embed: `https://player.vimeo.com/video/${vm[1]}?autoplay=1` };
  return { url: u, kind: "file" };
}
