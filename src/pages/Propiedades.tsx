import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useLanguage } from "@/contexts/LanguageContext";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabase";
import { Bed, Bath, Maximize, MapPin } from "lucide-react";

/**
 * Listado de alquileres con la fuente correcta (Fase A, pieza 2):
 * ya no hay casas escritas a mano en el código. Las tarjetas salen de
 * la función `web-listado`, que solo devuelve propiedades publicadas
 * en el CRM de Manuel. Si una casa se oculta en el CRM (p. ej. Villa
 * Celia pa226), desaparece de aquí sin tocar la web.
 */

type TarjetaListado = {
  ref: string;
  seccion: "stay" | "rent" | "buy";
  titulo: string;
  tituloEn: string | null;
  tipo: string | null;
  ubicacion: string;
  precio: number | null;
  precioFormateado: { es: string; en: string };
  precioUnidad: string | null;
  estado: "disponible" | "alquilada" | "no_disponible" | "reservada" | "vendida";
  habitaciones: number | null;
  banos: number | null;
  m2Construidos: number | null;
  imagenPortada: string | null;
  numFotos: number;
  completa: boolean;
  faltan: string[];
};

const ESTADO_LABEL: Record<TarjetaListado["estado"], { es: string; en: string }> = {
  disponible: { es: "Disponible", en: "Available" },
  alquilada: { es: "Alquilada", en: "Rented" },
  no_disponible: { es: "No disponible", en: "Not available" },
  reservada: { es: "Reservada", en: "Reserved" },
  vendida: { es: "Vendida", en: "Sold" },
};

const Propiedades = () => {
  const { language } = useLanguage();
  const isEn = language === "en";
  const [casas, setCasas] = useState<TarjetaListado[] | null>(null);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("web-listado", {
          body: { seccion: "todas" },
        });
        if (error) throw error;
        const lista = ((data as { propiedades?: TarjetaListado[] } | null)?.propiedades ?? [])
          .filter((p) => p.seccion === "rent" || p.seccion === "stay");
        if (vivo) setCasas(lista);
      } catch {
        if (vivo) setFallo(true);
      }
    })();
    return () => { vivo = false; };
  }, []);

  return (
    <main className="min-h-screen bg-[hsl(222,20%,96%)]">
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Navigation />

      {/* Hero */}
      <section
        className="pt-[60px] relative overflow-hidden"
        style={{ backgroundColor: "hsl(222, 28%, 16%)" }}
      >
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-white/50" />
            <span className="text-white/50 text-sm font-medium tracking-wide uppercase">
              Frigiliana, Málaga
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-4">
            {isEn ? "Properties for Rent" : "Propiedades en Alquiler"}
          </h1>
          <p className="text-white/60 text-lg md:text-xl max-w-2xl">
            {isEn
              ? "Handpicked homes in Frigiliana — no middlemen, direct from Propaxar."
              : "Casas seleccionadas en Frigiliana — sin intermediarios, directo desde Propaxar."}
          </p>
        </div>
      </section>

      {/* Grid: fuente viva del CRM, sin casas escritas a mano */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
        {fallo ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <h2 className="text-lg font-bold text-[hsl(222,28%,16%)] mb-2">
              {isEn ? "We couldn't load the homes" : "No se han podido cargar las casas"}
            </h2>
            <p className="text-sm text-[hsl(222,28%,16%)]/60 mb-5">
              {isEn
                ? "Please try again in a moment, or ask us directly and we'll tell you what's available."
                : "Prueba de nuevo en un momento, o pregúntanos directamente y te contamos qué hay disponible."}
            </p>
            <a
              className="inline-block px-5 py-2.5 rounded-md text-white text-sm font-semibold"
              style={{ background: "#25d366" }}
              href={`https://wa.me/346623175561?text=${encodeURIComponent(isEn ? "Hi, which rentals do you have available in Frigiliana?" : "Hola, ¿qué alquileres tenéis disponibles en Frigiliana?")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </div>
        ) : casas === null ? (
          <p className="text-center text-sm text-[hsl(222,28%,16%)]/50 py-16">
            {isEn ? "Loading homes…" : "Cargando casas…"}
          </p>
        ) : casas.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <h2 className="text-lg font-bold text-[hsl(222,28%,16%)] mb-2">
              {isEn ? "No rentals available right now" : "Ahora mismo no hay alquileres disponibles"}
            </h2>
            <p className="text-sm text-[hsl(222,28%,16%)]/60 mb-5">
              {isEn
                ? "Tell us what you're looking for and we'll write to you as soon as something comes up."
                : "Cuéntanos qué buscas y te escribimos en cuanto aparezca algo."}
            </p>
            <Link
              className="inline-block px-5 py-2.5 rounded-md text-white text-sm font-semibold"
              style={{ background: "hsl(222, 28%, 16%)" }}
              to="/encuentra-tu-alquiler"
            >
              {isEn ? "Tell us what you're looking for" : "Cuéntanos qué buscas"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {casas.map((p) => (
              <Link
                key={p.ref}
                to={`/${p.ref.toLowerCase()}`}
                className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-[hsl(222,20%,90%)]">
                  {p.imagenPortada ? (
                    <img
                      src={p.imagenPortada}
                      alt={isEn && p.tituloEn ? p.tituloEn : p.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[hsl(222,28%,16%)]/35 text-sm">
                      {isEn ? "Photos coming soon" : "Fotos en breve"}
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <span className="bg-white/95 backdrop-blur-sm text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md text-[hsl(222,28%,16%)]">
                      {(isEn ? ESTADO_LABEL[p.estado].en : ESTADO_LABEL[p.estado].es)}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3">
                    <span className="bg-[hsl(222,28%,16%)]/90 backdrop-blur-sm text-white text-sm font-bold px-3 py-1.5 rounded-md">
                      {isEn ? p.precioFormateado.en : p.precioFormateado.es}
                      {p.precio != null && (
                        <span className="text-white/60 font-normal text-xs">
                          /{p.precioUnidad === "noche" ? (isEn ? "night" : "noche") : (isEn ? "mo" : "mes")}
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-[hsl(222,28%,16%)]">
                      {isEn && p.tituloEn ? p.tituloEn : p.titulo}
                    </h2>
                    <span className="text-xs text-[hsl(222,28%,16%)]/40 font-mono">
                      {p.ref}
                    </span>
                  </div>
                  <p className="text-sm text-[hsl(222,28%,16%)]/55 mb-4 line-clamp-2">
                    {p.ubicacion}
                  </p>
                  <div className="flex items-center gap-4 text-[hsl(222,28%,16%)]/50 text-sm">
                    {p.habitaciones != null && (
                      <span className="flex items-center gap-1.5">
                        <Bed className="w-4 h-4" /> {p.habitaciones}
                      </span>
                    )}
                    {p.banos != null && (
                      <span className="flex items-center gap-1.5">
                        <Bath className="w-4 h-4" /> {p.banos}
                      </span>
                    )}
                    {p.m2Construidos != null && (
                      <span className="flex items-center gap-1.5">
                        <Maximize className="w-4 h-4" /> {p.m2Construidos}m²
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
};

export default Propiedades;
