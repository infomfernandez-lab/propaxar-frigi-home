import { supabase } from "./supabase";

/**
 * Cable web → CRM (Fase A, pieza 2).
 *
 * Todos los formularios de la web envían aquí, a la función `web-lead`,
 * que guarda el lead en el CRM de Manuel (tabla peticiones_info) y
 * avisa. El visitante SOLO ve «recibido» cuando el CRM confirma el
 * guardado (respuesta ok). Si algo falla, el formulario enseña un
 * mensaje honesto con WhatsApp alternativo: nunca un «recibido» falso.
 */

export type FormularioWeb =
  | "comprar"
  | "alquilar"
  | "invertir"
  | "encuentra_alquiler"
  | "ficha_casa"
  | "otro";

export type EnvioLead = {
  formulario: FormularioWeb;
  nombre: string;
  email: string;
  telefono?: string | null;
  mensaje?: string | null;
  /** Solo ficha_casa: referencia de la casa (pa2015…). */
  ref?: string | null;
  /** Lo que busca, con las claves que lee el CRM (presupuesto_max, tipo…). */
  criterios?: Record<string, unknown>;
  /** Consentimiento RGPD: sin él no se envía nada. */
  consentimiento_rgpd: true;
  idioma: "es" | "en";
  /** Trampa anti-spam: campo invisible que un humano nunca rellena. */
  honeypot: string;
};

export type ResultadoLead = { ok: true; duplicado?: boolean };

export class ErrorLead extends Error {
  codigo: string;
  constructor(codigo: string) {
    super(codigo);
    this.codigo = codigo;
  }
}

const TIMEOUT_MS = 15000;

/**
 * Traduce el envío al contrato de la función `web-lead` (pieza 1):
 * tipo derivado del formulario, consentimiento/website con los
 * nombres que la función y la RPC esperan, criterios en camelCase
 * (presupuestoMax, habitacionesMin…) conservando también las claves
 * originales de la web (presupuesto_texto, mascotas…), y clave de
 * idempotencia por envío para que un reintento no duplique el lead.
 */
function aContratoWebLead(envio: EnvioLead): Record<string, unknown> {
  const c = envio.criterios ?? {};
  const num = (v: unknown): number | undefined => {
    const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(/[^\d]/g, "")) : NaN;
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };
  const tipoOperacion =
    envio.formulario === "comprar" || envio.formulario === "invertir" ? "compra"
    : envio.formulario === "alquilar" || envio.formulario === "encuentra_alquiler" ? "alquiler_larga_duracion"
    : undefined;
  const criterios: Record<string, unknown> = {
    ...c,
    ...(tipoOperacion ? { tipoOperacion } : {}),
    ...(num(c.presupuesto_max) ? { presupuestoMax: num(c.presupuesto_max) } : {}),
    ...(num(c.habitaciones) ? { habitacionesMin: num(c.habitaciones) } : {}),
    ...(typeof c.tipo === "string" && c.tipo ? { tipoPropiedad: c.tipo } : {}),
  };
  return {
    tipo: envio.formulario === "ficha_casa" ? "peticion_casa" : "busqueda",
    formulario: envio.formulario,
    ref: envio.ref ?? undefined,
    nombre: envio.nombre,
    email: envio.email,
    telefono: envio.telefono ?? undefined,
    mensaje: envio.mensaje ?? undefined,
    idioma: envio.idioma,
    consentimiento: true,
    consentimientoVersion: "web-2026-12-v1",
    criterios,
    claveIdempotencia: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : undefined,
    website: envio.honeypot,
    pagina: typeof window !== "undefined" ? window.location.href : null,
  };
}

/** Envía el lead y devuelve solo si el CRM confirmó el guardado. */
export async function enviarLead(envio: EnvioLead): Promise<ResultadoLead> {
  const llamada = supabase.functions.invoke("web-lead", {
    body: aContratoWebLead(envio),
  });
  const limite = new Promise<never>((_, rechazar) =>
    setTimeout(() => rechazar(new ErrorLead("sin_respuesta")), TIMEOUT_MS));
  const { data, error } = await Promise.race([llamada, limite]);
  if (error) throw new ErrorLead("no_enviado");
  const cuerpo = data as { ok?: boolean; duplicado?: boolean; error?: string } | null;
  if (!cuerpo?.ok) throw new ErrorLead(cuerpo?.error ?? "no_enviado");
  return { ok: true, duplicado: cuerpo.duplicado === true };
}

/**
 * Validación suave del teléfono (opcional): vacío vale siempre; si se
 * rellena, acepta formatos españoles e internacionales razonables
 * (dígitos, +, espacios, guiones, paréntesis, prefijo 00) con 6–15
 * dígitos. Solo rechaza lo que no puede ser un teléfono (letras o
 * demasiado corto/largo): el CRM normaliza los dígitos para
 * deduplicar y para el botón de WhatsApp.
 */
export function telefonoPlausible(valor: string): boolean {
  const v = valor.trim();
  if (!v) return true;
  if (!/^[+()\-.\s\d]+$/.test(v)) return false;
  const digitos = v.replace(/\D/g, "");
  return digitos.length >= 6 && digitos.length <= 15;
}

/** «Hasta 150.000€» / «150.000€ - 250.000€» / «Más de 600.000€» → tope en euros (o null). */
export function presupuestoMaxDeTexto(texto: string): number | null {
  const t = texto.toLowerCase().replace(/\./g, "");
  const numeros = t.match(/\d+/g)?.map(Number) ?? [];
  if (numeros.length === 0) return null;
  if (t.includes("más de") || t.includes("mas de") || t.includes("more than") || t.includes("over")) return null;
  return Math.max(...numeros);
}

/** WhatsApp alternativo cuando el envío falla: el visitante no se queda sin camino. */
export function whatsappAlternativo(formulario: FormularioWeb, idioma: "es" | "en", ref?: string | null): string {
  const es = idioma === "es";
  const texto = formulario === "ficha_casa" && ref
    ? es
      ? `Hola, me interesa la casa ${ref} de vuestra web. ¿Me dais más información?`
      : `Hi, I'm interested in property ${ref} on your website. Could you send me more information?`
    : es
      ? "Hola, he intentado enviar el formulario de vuestra web y no ha funcionado. ¿Me ayudáis por aquí?"
      : "Hi, I tried to send the form on your website and it didn't work. Could you help me here?";
  return `https://wa.me/346623175561?text=${encodeURIComponent(texto)}`;
}

export const EMAIL_PROPA = "info@propaxar.com";

/** Textos comunes de los formularios conectados. */
export const TEXTOS_LEAD = {
  es: {
    enviando: "Enviando…",
    consentimiento: "Acepto que Propaxar guarde mis datos para responder a esta solicitud y enviarme casas que encajen con lo que busco.",
    faltaConsentimiento: "Marca la casilla de consentimiento para poder enviar.",
    telefonoInvalido: "Revisa el teléfono: parece incompleto. Puedes corregirlo o dejarlo vacío.",
    errorTitulo: "No se ha podido enviar",
    errorTexto: "Tu mensaje no ha llegado a Propaxar. Prueba de nuevo en un momento o escríbenos directamente:",
    porWhatsapp: "Escribir por WhatsApp",
    reintentar: "Reintentar",
  },
  en: {
    enviando: "Sending…",
    consentimiento: "I agree that Propaxar may keep my details to reply to this request and send me homes that match what I'm looking for.",
    faltaConsentimiento: "Please tick the consent box so we can send it.",
    telefonoInvalido: "Please check the phone number: it looks incomplete. You can fix it or leave it empty.",
    errorTitulo: "It couldn't be sent",
    errorTexto: "Your message didn't reach Propaxar. Please try again in a moment or write to us directly:",
    porWhatsapp: "Message us on WhatsApp",
    reintentar: "Try again",
  },
} as const;
