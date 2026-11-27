import { describe, it, expect } from "vitest";
import { buildShareMeta } from "@/lib/propertyShare";

const pa217 = {
  ref: "PA217", titulo: "Casa Pizarrín", precio: 329000, ubicacion: "Frigiliana Norte, Frigiliana",
  habitaciones: 2, m2Construidos: 90,
  imagenPortada: "https://jkirjhpnddkrkpghpxdz.supabase.co/storage/v1/object/public/propiedades/x/1.jpg",
};

describe("property share tags", () => {
  it("Spanish title is '<título> · <precio con punto de miles> €'", () => {
    expect(buildShareMeta(pa217, "pa217", "es").title).toBe("Casa Pizarrín · 329.000 €");
  });
  it("Spanish description is '<dorm> dorm. · <m²> m² · <zona> · Ref. <ref>'", () => {
    expect(buildShareMeta(pa217, "pa217", "es").description).toBe("2 dorm. · 90 m² · Frigiliana Norte, Frigiliana · Ref. PA217");
  });
  it("English with ?lang=en", () => {
    const m = buildShareMeta(pa217, "pa217", "en");
    expect(m.title).toBe("Casa Pizarrín · €329,000");
    expect(m.description).toBe("2 bed · 90 m² · Frigiliana Norte, Frigiliana · Ref. PA217");
    expect(m.url).toBe("https://propaxar.es/pa217?lang=en");
  });
  it("skips empty fields and never prints null", () => {
    const m = buildShareMeta({ ref: "PA300", titulo: "Casa", precio: null, ubicacion: "null", habitaciones: null, m2Construidos: null }, "pa300", "es");
    expect(m.description).toBe("Ref. PA300");
    expect(m.title).toBe("Casa · Consultar precio");
    expect(m.image).toBe("");
  });
  it("image is an absolute https URL of the cover", () => {
    expect(buildShareMeta(pa217, "pa217", "es").image).toMatch(/^https:\/\/.*1200.*630/);
  });
});
