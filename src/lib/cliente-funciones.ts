import { supabase } from "./supabase";

/**
 * Llamadas desde la web pública a las funciones del proceso
 * brochure / llamada / portal (encargo 2026-12-25).
 * Contratos:
 *  · web-llamada  {accion:'estado'} → {ok, botones_web, reserva_llamada}
 *                 {accion:'huecos', fecha} → {ok, cerrado, huecos:[ISO]}
 *                 {accion:'reservar', inicio, nombre, email?, telefono?, ref?, idioma}
 *                   → {ok:true, token} | {ok:false, motivo}
 *                 {accion:'ver'|'cancelar', token} / {accion:'cambiar', token, nuevo_inicio}
 *  · cliente-email {accion:'baja_confirmar', token} → {ok, token_reactivar?}
 *                  {accion:'baja_reactivar', token}
 * Si una función no responde, la página lo trata como «apagado»:
 * nunca se enseña como disponible algo que no se ha confirmado.
 */

export type EstadoCliente = { botones_web: boolean; reserva_llamada: boolean };

export async function estadoCliente(): Promise<EstadoCliente> {
  try {
    const { data } = await supabase.functions.invoke("web-llamada", {
      body: { accion: "estado" },
    });
    const d = data as { botones_web?: boolean; reserva_llamada?: boolean } | null;
    return {
      botones_web: d?.botones_web === true,
      reserva_llamada: d?.reserva_llamada === true,
    };
  } catch {
    return { botones_web: false, reserva_llamada: false };
  }
}

export type HuecosRespuesta =
  | { ok: true; cerrado: boolean; huecos: string[] }
  | { ok: false; motivo: string };

export async function pedirHuecos(fecha: string): Promise<HuecosRespuesta> {
  const { data, error } = await supabase.functions.invoke("web-llamada", {
    body: { accion: "huecos", fecha },
  });
  if (error) throw new Error("sin_respuesta");
  return data as HuecosRespuesta;
}

export type ReservaRespuesta = { ok: boolean; token?: string; motivo?: string };

export async function reservarLlamada(datos: {
  inicio: string;
  nombre: string;
  email?: string;
  telefono?: string;
  ref?: string;
  idioma: "es" | "en";
}): Promise<ReservaRespuesta> {
  const { data, error } = await supabase.functions.invoke("web-llamada", {
    body: {
      accion: "reservar",
      ...datos,
      consentimiento: true,
      consentimientoVersion: "web-2026-12-v1",
      claveIdempotencia:
        typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : undefined,
    },
  });
  if (error) throw new Error("sin_respuesta");
  return data as ReservaRespuesta;
}

export type ReservaVista = {
  ok: boolean;
  inicio?: string;
  fin?: string;
  estado?: string;
  nombre?: string;
  motivo?: string;
};

export async function verReserva(token: string): Promise<ReservaVista> {
  const { data, error } = await supabase.functions.invoke("web-llamada", {
    body: { accion: "ver", token },
  });
  if (error) throw new Error("sin_respuesta");
  // La función devuelve {ok:true, reserva:{...}} con la reserva dentro.
  const d = data as { ok?: boolean; reserva?: ReservaVista } | null;
  if (d?.reserva) return { ...d.reserva, ok: d.ok === true };
  return data as ReservaVista;
}

export async function cancelarReserva(token: string): Promise<{ ok: boolean; motivo?: string }> {
  const { data, error } = await supabase.functions.invoke("web-llamada", {
    body: { accion: "cancelar", token },
  });
  if (error) throw new Error("sin_respuesta");
  return data as { ok: boolean; motivo?: string };
}

export async function cambiarReserva(
  token: string,
  nuevoInicio: string,
): Promise<{ ok: boolean; motivo?: string }> {
  const { data, error } = await supabase.functions.invoke("web-llamada", {
    body: { accion: "cambiar", token, nuevo_inicio: nuevoInicio },
  });
  if (error) throw new Error("sin_respuesta");
  return data as { ok: boolean; motivo?: string };
}

export async function confirmarBaja(
  token: string,
): Promise<{ ok: boolean; token_reactivar?: string; motivo?: string }> {
  const { data, error } = await supabase.functions.invoke("cliente-email", {
    body: { accion: "baja_confirmar", token },
  });
  if (error) throw new Error("sin_respuesta");
  return data as { ok: boolean; token_reactivar?: string; motivo?: string };
}

export async function reactivarBaja(token: string): Promise<{ ok: boolean; motivo?: string }> {
  const { data, error } = await supabase.functions.invoke("cliente-email", {
    body: { accion: "baja_reactivar", token },
  });
  if (error) throw new Error("sin_respuesta");
  return data as { ok: boolean; motivo?: string };
}

/** Formato de fecha/hora para el cliente, en una zona horaria dada. */
export function formatoFechaHora(iso: string, lang: "es" | "en", zona: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: zona,
  }).format(d);
}

export function formatoHora(iso: string, lang: "es" | "en", zona: string): string {
  return new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: zona,
  }).format(new Date(iso));
}

/** YYYY-MM-DD de una fecha en la zona de Madrid (para pedir huecos). */
export function fechaMadrid(d: Date): string {
  const partes = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Europe/Madrid",
  }).format(d);
  return partes;
}
