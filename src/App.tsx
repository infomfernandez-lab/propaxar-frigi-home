import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Helmet, HelmetProvider } from "react-helmet-async";
import Index from "./pages/Index";
import MarketReport from "./pages/MarketReport";
import Comprar from "./pages/Comprar";
import TerminosFinder from "./pages/TerminosFinder";
import ReporteKatinkaEN from "./pages/ReporteKatinkaEN";
import ReporteNadiaEN from "./pages/ReporteNadiaEN";
import ReporteHenriEN from "./pages/ReporteHenriEN";
import ComprarReporte from "./pages/ComprarReporte";
import DemoReporte from "./pages/DemoReporte";
import Mercado from "./pages/Mercado";
import Invertir from "./pages/Invertir";
import Alquilar from "./pages/Alquilar";
import EncuentraTuAlquiler from "./pages/EncuentraTuAlquiler";
import PisoFrigiliana from "./pages/PisoFrigiliana";
import VillaFrigiliana from "./pages/VillaFrigiliana";
import VillaVistas from "./pages/VillaVistas";
import VillaPatricia from "./pages/VillaPatricia";
import VillaCelia from "./pages/VillaCelia";
import CasaRural from "./pages/CasaRural";
import VillaPanorama from "./pages/VillaPanorama";
import CasaFrigiliana from "./pages/CasaFrigiliana";
import Propiedades from "./pages/Propiedades";
import ReportePublico from "./pages/ReportePublico";
import DevReporteSource from "./pages/DevReporteSource";
import ReservaLlamada from "./pages/ReservaLlamada";
import GestionLlamada from "./pages/GestionLlamada";
import BajaEmails from "./pages/BajaEmails";
import BrochurePublico from "./pages/BrochurePublico";
import CasaPublica from "./pages/CasaPublica";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <Helmet>
      <meta property="og:title" content="Propaxar" />
      <meta property="og:description" content="Deja de buscar. Empieza a encontrar." />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://propaxar.es/" />
      <meta property="og:site_name" content="Propaxar" />
      <meta property="og:image" content="https://propaxar.es/__l5e/assets-v1/29e60a0f-1cb2-487f-9948-899cc32e8ea7/propaxar-social.jpg" />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Logo de Propaxar" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@Propaxar" />
      <meta name="twitter:title" content="Propaxar" />
      <meta name="twitter:description" content="Encuentra tu casa en Frigiliana y La Axarquía, Málaga. Propaxar busca, visita y analiza propiedades de alquiler y venta para recomendarte la opción adecuada." />
      <meta name="twitter:image" content="https://propaxar.es/__l5e/assets-v1/29e60a0f-1cb2-487f-9948-899cc32e8ea7/propaxar-social.jpg" />
      <meta name="twitter:image:alt" content="Logo de Propaxar" />
    </Helmet>
    <LanguageProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/market-report" element={<MarketReport />} />
              {/* <Route path="/terminos-finder" element={<TerminosFinder />} /> hidden temporarily */}
              <Route path="/reporte/katinka-durkstra-a7k9m2-en" element={<ReporteKatinkaEN />} />
              <Route path="/reporte/nadia-horsted-n-b4x9k2-en" element={<ReporteNadiaEN />} />
              <Route path="/reporte/henri-gloudemans-h3v7p9-en" element={<ReporteHenriEN />} />
              <Route path="/comprar-reporte" element={<ComprarReporte />} />
              <Route path="/demo-reporte" element={<DemoReporte />} />
              <Route path="/comprar" element={<Comprar />} />
              <Route path="/mercado" element={<Mercado />} />
              <Route path="/invertir" element={<Invertir />} />
              <Route path="/alquilar" element={<Alquilar />} />
              <Route path="/encuentra-tu-alquiler" element={<EncuentraTuAlquiler />} />
              <Route path="/property/pisoenfrigiliana" element={<PisoFrigiliana />} />
              <Route path="/property/villaenfrigiliana" element={<VillaFrigiliana />} />
              <Route path="/property/villavistas" element={<VillaVistas />} />
              <Route path="/property/villaolivos" element={<VillaPatricia />} />
              <Route path="/property/villacelia" element={<VillaCelia />} />
              <Route path="/property/casarural" element={<CasaRural />} />
              <Route path="/property/villapanorama" element={<VillaPanorama />} />
              <Route path="/property/casaenfrigiliana" element={<CasaFrigiliana />} />
              <Route path="/propiedades" element={<Propiedades />} />
              <Route path="/r/:slug" element={<ReportePublico />} />
              {/* Proceso brochure/llamada/portal (2026-12-25): estas rutas
                  van ANTES de /:ref para que «b», «llamada» y «baja» no
                  se lean como referencias de casa. */}
              <Route path="/b/:codigo" element={<BrochurePublico />} />
              <Route path="/llamada" element={<ReservaLlamada />} />
              <Route path="/llamada/gestion/:token" element={<GestionLlamada />} />
              <Route path="/baja/:token" element={<BajaEmails />} />
              {import.meta.env.DEV && (
                <Route path="/dev/reporte-source" element={<DevReporteSource />} />
              )}
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              {/* La página de la casa ES el diseño del brochure
                  (orden de Manuel, 2026-12-26): /<ref> pinta
                  CasaPublica, ya no la ficha típica. */}
              <Route path="/:ref" element={<CasaPublica />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </LanguageProvider>
  </HelmetProvider>
);

export default App;
