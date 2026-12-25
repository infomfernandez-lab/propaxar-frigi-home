// src/pages/BajaEmails.tsx
// Baja de emails — ruta /baja/:token. El token del enlace es la
// llave (HMAC sobre el email, lo genera la función cliente-email).
// La baja solo se hace efectiva cuando la persona pulsa el botón:
// así un escáner de correo no da de baja a nadie sin querer.
// Debe registrarse en App.tsx ANTES de la ruta /:ref de la casa.
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useLanguage } from "@/contexts/LanguageContext";
import { confirmarBaja, reactivarBaja } from "@/lib/cliente-funciones";
import "./Llamada.css";

const T = {
  es: {
    titulo: "Dejar de recibir emails",
    intro: "Si pulsas el botón, no te volveré a enviar emails de Propaxar. Si me escribes tú, te contesto como siempre: esto solo para los envíos.",
    boton: "Sí, dejar de recibir emails",
    haciendo: "Un momento…",
    hecho: "Hecho. Ya no recibirás más emails de Propaxar.",
    deshacer: "Me lo he pensado mejor: volver a recibirlos",
    reactivado: "Hecho. Vuelves a recibir los emails de Propaxar.",
    error: "El enlace no ha funcionado. Puede que haya caducado o que ya estuvieras de baja. Si sigues recibiendo emails, escríbeme a info@propaxar.com y lo dejo hecho a mano.",
    volver: "Ir a Propaxar",
  },
  en: {
    titulo: "Stop receiving emails",
    intro: "If you tap the button, I won't send you Propaxar emails again. If you write to me, I'll reply as always: this only stops the mailings.",
    boton: "Yes, stop the emails",
    haciendo: "One moment…",
    hecho: "Done. You won't receive Propaxar emails anymore.",
    deshacer: "I've changed my mind: I'd like to receive them again",
    reactivado: "Done. You'll receive Propaxar emails again.",
    error: "The link didn't work. It may have expired or you may already be unsubscribed. If you keep receiving emails, write to me at info@propaxar.com and I'll sort it by hand.",
    volver: "Go to Propaxar",
  },
} as const;

export default function BajaEmails() {
  const { token } = useParams<{ token: string }>();
  const [params] = useSearchParams();
  const { language: langCtx } = useLanguage();
  const lang: "es" | "en" = params.get("lang") === "en" ? "en" : params.get("lang") === "es" ? "es" : langCtx;
  const t = T[lang];

  const [fase, setFase] = useState<"pedir" | "haciendo" | "hecho" | "reactivado" | "error">("pedir");
  const [tokenReactivar, setTokenReactivar] = useState<string | null>(null);

  const hacerBaja = async () => {
    if (!token) return;
    setFase("haciendo");
    try {
      const r = await confirmarBaja(token);
      if (r.ok) {
        setTokenReactivar(r.token_reactivar ?? null);
        setFase("hecho");
      } else setFase("error");
    } catch {
      setFase("error");
    }
  };

  const hacerReactivar = async () => {
    if (!tokenReactivar) return;
    setFase("haciendo");
    try {
      const r = await reactivarBaja(tokenReactivar);
      setFase(r.ok ? "reactivado" : "error");
    } catch {
      setFase("error");
    }
  };

  return (
    <div className="pll">
      <Helmet>
        <title>{t.titulo} | Propaxar</title>
        <meta name="robots" content="noindex, nofollow" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Jost:wght@500;600&display=swap" rel="stylesheet" />
      </Helmet>
      <div className="caja">
        <div className="logo"><img src="/brochure/logo.svg" alt="Propaxar" /></div>
        <h1>{t.titulo}</h1>

        {fase === "pedir" && (
          <>
            <p>{t.intro}</p>
            <p style={{ marginTop: 18 }}>
              <button type="button" className="btn" onClick={hacerBaja}>{t.boton}</button>
            </p>
          </>
        )}
        {fase === "haciendo" && <p>{t.haciendo}</p>}
        {fase === "hecho" && (
          <>
            <div className="ok" role="status"><b>✓ {t.hecho}</b></div>
            {tokenReactivar && (
              <p style={{ marginTop: 18 }}>
                <button type="button" className="btn claro" onClick={hacerReactivar}>{t.deshacer}</button>
              </p>
            )}
          </>
        )}
        {fase === "reactivado" && <div className="ok" role="status"><b>✓ {t.reactivado}</b></div>}
        {fase === "error" && <div className="aviso"><p>{t.error}</p></div>}

        <div className="pie"><b>PROPAXAR</b><Link to="/">{t.volver}</Link></div>
      </div>
    </div>
  );
}
