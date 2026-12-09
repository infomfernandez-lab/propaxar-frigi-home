import { describe, expect, it } from "vitest";
import { normalizeVideos, videoItem } from "@/lib/propertyVideos";

describe("normalizeVideos", () => {
  it("devuelve [] cuando no hay vídeo", () => {
    expect(normalizeVideos(null)).toEqual([]);
    expect(normalizeVideos(undefined)).toEqual([]);
    expect(normalizeVideos("")).toEqual([]);
    expect(normalizeVideos([])).toEqual([]);
  });

  it("acepta un array de URLs", () => {
    expect(normalizeVideos(["https://a.com/1.mp4", "https://a.com/2.mp4"])).toEqual([
      "https://a.com/1.mp4",
      "https://a.com/2.mp4",
    ]);
  });

  it("acepta un string JSON y un string simple", () => {
    expect(normalizeVideos('["https://a.com/1.mp4"]')).toEqual(["https://a.com/1.mp4"]);
    expect(normalizeVideos("https://a.com/1.mp4")).toEqual(["https://a.com/1.mp4"]);
  });

  it("acepta objetos con url y descarta lo que no es enlace", () => {
    expect(normalizeVideos([{ url: "https://a.com/1.mp4" }, { otra: "x" }])).toEqual(["https://a.com/1.mp4"]);
    expect(normalizeVideos(["no-es-url"])).toEqual([]);
  });

  it("elimina duplicados", () => {
    expect(normalizeVideos(["https://a.com/1.mp4", "https://a.com/1.mp4"])).toEqual(["https://a.com/1.mp4"]);
  });
});

describe("videoItem", () => {
  it("clasifica un mp4 como file", () => {
    expect(videoItem("https://a.com/1.mp4").kind).toBe("file");
  });

  it("construye el embed de YouTube", () => {
    const it = videoItem("https://www.youtube.com/watch?v=abc123XY");
    expect(it.kind).toBe("youtube");
    expect(it.embed).toContain("/embed/abc123XY");
  });

  it("construye el embed de Vimeo", () => {
    const it = videoItem("https://vimeo.com/76979871");
    expect(it.kind).toBe("vimeo");
    expect(it.embed).toContain("/video/76979871");
  });
});
