// src/pages/CasaPublica.tsx
// Página pública de una casa — ruta /<ref> (propaxar.es/pa217…).
// Desde 2026-12-26 esta página ES el diseño del brochure
// (BrochurePagina en modo «publica»), por orden de Manuel: nada
// de la ficha inmobiliaria típica. La casa se resuelve por su
// referencia en web-brochure, que solo devuelve casas publicadas
// (una no publicada da «no encontrada», igual que antes) y solo
// con datos seguros: zona y pueblo, nunca calle, número,
// propietario, precio mínimo ni notas, ni en lo visible ni en
// los datos que recibe el navegador. Los botones los mandan los
// interruptores en el servidor (ver BrochurePublico.tsx).
import { useParams } from "react-router-dom";
import { BrochurePagina } from "./BrochurePublico";

export default function CasaPublica() {
  const { ref } = useParams<{ ref: string }>();
  return (
    <BrochurePagina
      key={ref}
      fuente={{ tipo: "ref", valor: ref ?? "" }}
      publica
    />
  );
}
