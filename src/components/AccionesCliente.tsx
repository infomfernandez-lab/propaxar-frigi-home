// src/components/AccionesCliente.tsx
// Botones 2 y 3 del proceso brochure/llamada en la página pública
// de la casa (la ruta /<ref> con el diseño del brochure):
// «Recibir el brochure por email» y «Recibir el brochure por
// WhatsApp», cada uno con su mini-formulario. El botón 1
// («Agendar llamada de 15 minutos») es el botón propio del diseño
// del brochure y vive en BrochurePublico; aquí NO se repite.
// Este componente solo se monta cuando el servidor (web-llamada,
// accion «estado») dice que el interruptor «cliente_botones_web»
// está encendido: quien manda es el servidor, no esta pantalla.
// El envío entra por web-lead como petición de la casa, anotando
// qué botón se pulsó (mismo contrato que en la ficha anterior).
import { useState } from "react";
import { FileText, MessageCircle } from "lucide-react";
import { TEXTOS_LEAD, enviarLead, telefonoPlausible } from "@/lib/web-lead";

const T = {
  es: {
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
} as const;

export default function AccionesCliente({ refPublica, lang }: {
  refPublica: string;
  lang: "es" | "en";
}) {
  const t = T[lang];
  const tl = TEXTOS_LEAD[lang];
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
      <div className="bc-ok" role="status">
        <p>✓ {ok === "email" ? t.bcOkEmail : t.bcOkWa}</p>
      </div>
    );
  }

  const miniForm = (via: "email" | "wa") => (
    <div className="bc-form">
      <label className="bc-campo">
        <span>{t.bcNombre}</span>
        <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" />
      </label>
      {via === "email" ? (
        <label className="bc-campo">
          <span>{t.bcEmail}</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
      ) : (
        <label className="bc-campo">
          <span>{t.bcTelefono}</span>
          <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} autoComplete="tel" />
        </label>
      )}
      <input type="text" name="empresa" value={empresa} onChange={(e) => setEmpresa(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="bc-trampa" />
      <label className="bc-consent">
        <input type="checkbox" checked={consentimiento} onChange={(e) => { setConsentimiento(e.target.checked); setAvisoConsentimiento(false); }} />
        <span>{tl.consentimiento}</span>
      </label>
      {avisoConsentimiento && <p className="bc-aviso">{tl.faltaConsentimiento}</p>}
      <button type="button" className="btn bc-enviar" disabled={enviando} onClick={() => enviar(via)}>
        {enviando ? t.bcEnviando : t.bcEnviar}
      </button>
      {fallo && <p className="bc-aviso" role="alert">{t.bcError}</p>}
    </div>
  );

  return (
    <>
      <button type="button" className="btn b" aria-expanded={abierto === "email"} onClick={() => setAbierto(abierto === "email" ? null : "email")}>
        <FileText size={20} aria-hidden="true" />{t.btnBrochureEmail}
      </button>
      {abierto === "email" && miniForm("email")}
      <button type="button" className="btn b" aria-expanded={abierto === "wa"} onClick={() => setAbierto(abierto === "wa" ? null : "wa")}>
        <MessageCircle size={20} aria-hidden="true" />{t.btnBrochureWa}
      </button>
      {abierto === "wa" && miniForm("wa")}
    </>
  );
}
