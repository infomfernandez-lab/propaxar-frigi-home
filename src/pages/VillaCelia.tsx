import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";

/**
 * Villa Celia (pa226) ya no se anuncia desde esta página fija.
 *
 * Antes esta ruta anunciaba la casa a 2.500 €/mes con datos escritos
 * a mano, aunque en el CRM está oculta (pagina_publicada = false).
 * Ahora la única fuente es el CRM: esta ruta lleva a la ficha viva
 * /pa226, que solo muestra la casa si Manuel la publica en el CRM.
 * Mientras esté oculta, /pa226 responde «no encontrada» y Villa
 * Celia deja de anunciarse.
 */
export default function VillaCelia() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/pa226", { replace: true });
  }, [navigate]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[hsl(222,20%,96%)] px-5">
      <Helmet>
        <title>Villa Celia · Propaxar</title>
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://propaxar.es/pa226" />
      </Helmet>
      <p className="text-sm text-[hsl(222,28%,16%)]/60">
        Redirigiendo a la ficha actual…{" "}
        <a href="/pa226" className="font-semibold underline">Ver la ficha</a>
      </p>
    </main>
  );
}
