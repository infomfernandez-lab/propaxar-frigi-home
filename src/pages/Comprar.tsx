import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { EMAIL_PROPA, TEXTOS_LEAD, enviarLead, presupuestoMaxDeTexto, telefonoPlausible, whatsappAlternativo } from "@/lib/web-lead";

const txt = {
  es: {
    metaTitle: "Comprar en Frigiliana — Tu Casa en La Axarquía | Propaxar",
    metaDesc: "Compra tu propiedad en Frigiliana con un especialista local. Datos reales de mercado, gestión NIE y proceso completo. Consulta gratuita.",
    eyebrow: "Comprar en Frigiliana · La Axarquía · Málaga",
    heroTitle: "Tu casa en el pueblo más bonito de España.",
    heroSub: "Frigiliana. Calles blancas, vistas al Mediterráneo, comunidad de expats consolidada. El pueblo que buscas — con alguien que lo conoce de verdad.",
    ctaStart: "Empezar mi búsqueda",
    ctaProcess: "Ver el proceso →",
    trustPills: ["✓ Consulta gratuita · Sin compromiso", "✓ Respuesta en 24h", "✓ EN · ES"],
    stats: [
      { icon: "🏡", val: "374.000€", label: "Precio medio listado Frigiliana" },
      { icon: "📈", val: "+6,4% anual", label: "Revalorización 2026" },
      { icon: "🌍", val: "32,3% extranjeros", label: "Compradores Málaga provincia" },
      { icon: "✈️", val: "26,7M pasajeros", label: "Aeropuerto Málaga 2026" },
    ],
    trustBar: [
      "40 años viviendo en Frigiliana",
      "Propiedades antes de publicarse",
      "Gestión completa: NIE, gestoría, notaría",
      "Servicio bilingüe EN / ES",
      "Sin sorpresas en los costes",
    ],
    marketEyebrow: "El mercado en datos",
    marketTitle: "Por qué 2026 es el momento de comprar en Frigiliana",
    marketSub: "Los datos no mienten. Frigiliana combina revalorización sostenida, demanda internacional creciente y un mercado aún accesible comparado con la Costa del Sol occidental.",
    priceTitle: "Precio medio por dormitorios",
    prices: [
      { beds: "1 dormitorio", price: "185.000€", range: "120–250k€" },
      { beds: "2 dormitorios", price: "275.000€", range: "180–380k€" },
      { beds: "3 dormitorios", price: "420.000€", range: "280–600k€" },
      { beds: "4+ dormitorios", price: "580.000€", range: "400–900k€" },
    ],
    buyersTitle: "¿Quién compra en la Axarquía?",
    buyers: [
      { country: "🇬🇧 Reino Unido", pct: "28%" },
      { country: "🇳🇱 Países Bajos", pct: "14%" },
      { country: "🇧🇪 Bélgica", pct: "11%" },
      { country: "🇩🇰 Dinamarca / Suecia", pct: "9%" },
      { country: "🇩🇪 Alemania", pct: "8%" },
      { country: "🇪🇸 España (otras provincias)", pct: "30%" },
    ],
    processEyebrow: "El proceso",
    processTitle: "De la búsqueda a las llaves. Paso a paso.",
    processSub: "Te acompaño en cada fase. Sin sorpresas, sin letra pequeña. Cada paso tiene un timing claro y una gestión profesional detrás.",
    steps: [
      { step: "01", title: "NIE + Cuenta bancaria", time: "2–4 semanas", desc: "Gestión completa del NIE y apertura de cuenta bancaria española. Sin desplazamientos innecesarios." },
      { step: "02", title: "Búsqueda personalizada", time: "1–4 semanas", desc: "Selección de propiedades según tu perfil exacto. Incluyendo las que no están publicadas en portales." },
      { step: "03", title: "Visitas guiadas", time: "2–3 días", desc: "Visitas organizadas y acompañadas. Te cuento lo que no se ve en las fotos: vecinos, humedades, orientación real." },
      { step: "04", title: "Contrato de arras", time: "1 semana", desc: "Negociación del precio y redacción del contrato de arras. Revisión legal incluida." },
      { step: "05", title: "Due diligence", time: "3–6 semanas", desc: "Verificación registral, cargas, deudas de comunidad, licencias urbanísticas. Todo antes de firmar." },
      { step: "06", title: "Escritura y llaves", time: "1 día", desc: "Firma ante notario y entrega de llaves. Alta de suministros y gestión post-venta si la necesitas." },
    ],
    costsEyebrow: "Transparencia total",
    costsTitle: "Los costes reales de comprar en Andalucía",
    costsSub: "Además del precio de la propiedad, hay costes obligatorios. Aquí los tienes, sin letra pequeña.",
    costsHeaders: ["Concepto", "%", "En 300.000€"],
    costs: [
      { concept: "ITP (Impuesto Transmisiones)", pct: "7%", amount: "21.000€" },
      { concept: "Notaría", pct: "~0,8%", amount: "2.400€" },
      { concept: "Registro de la Propiedad", pct: "~0,4%", amount: "1.200€" },
      { concept: "Gestoría", pct: "~0,3%", amount: "900€" },
      { concept: "Total costes adicionales", pct: "~8,5%", amount: "25.500€" },
    ],
    costsNote: "* Para vivienda nueva el IVA es 10% en lugar de ITP 7%. Importes orientativos. Siempre solicitamos presupuesto notarial exacto antes de la firma.",
    contactEyebrow: "Empezar la búsqueda",
    contactTitle: "Cuéntame qué buscas. Yo me encargo del resto.",
    contactSub: "Completa el formulario. En 24 horas laborables te envío una selección de propiedades que encajan, incluyendo las que no están publicadas.",
    contactBenefits: [
      "Acceso a propiedades fuera del mercado público",
      "Análisis de precio: ¿está bien valorada?",
      "Gestión NIE, gestoría, notaría desde el inicio",
      "Acompañamiento total hasta escritura y llaves",
      "Sin coste para el comprador — honorarios al vendedor",
    ],
    formTitle: "Iniciar búsqueda de propiedad",
    formMicro: "Sin compromiso · Respuesta en <24h · EN / ES",
    labelName: "Nombre *",
    labelCountry: "País de origen",
    labelEmail: "Email *",
    labelPhone: "Teléfono / WhatsApp (opcional)",
    phoneHelp: "Para responderte por WhatsApp si lo prefieres.",
    labelType: "Tipo de propiedad",
    labelBudget: "Presupuesto",
    labelWhen: "¿Cuándo piensas comprar?",
    labelNotes: "¿Qué más debo saber?",
    phName: "Tu nombre completo",
    phEmail: "tu@email.com",
    phPhone: "+34 600 123 456",
    phNotes: "Dormitorios, uso previsto, zonas preferidas, requisitos especiales...",
    select: "Seleccionar",
    countries: ["Reino Unido", "Países Bajos", "Bélgica", "Dinamarca", "Suecia", "Alemania", "Irlanda", "Estados Unidos", "España", "Otro"],
    types: ["Apartamento", "Casa", "Villa", "Casa rural", "Terreno", "Indiferente"],
    budgets: ["Hasta 150.000€", "150–250k€", "250–400k€", "400–600k€", "Más de 600k€"],
    whens: ["Ahora mismo", "En los próximos 3 meses", "En 3–12 meses", "Más de un año"],
    submit: "Enviar — empezar mi búsqueda →",
    formDisclaimer: "Sin coste para compradores. Honorarios exclusivamente al vendedor. RGPD — datos no compartidos con terceros.",
    sentTitle: "¡Búsqueda iniciada!",
    sentText1: "He recibido tu solicitud. Mañana por la mañana te escribo con propiedades seleccionadas — incluyendo las fuera del mercado público.",
    videoLabel: "Videollamada disponible:",
    videoDays: "Lunes a Viernes",
  },
  en: {
    metaTitle: "Buy in Frigiliana — Your Home in La Axarquía | Propaxar",
    metaDesc: "Buy your property in Frigiliana with a local specialist. Real market data, NIE management and full process. Free consultation.",
    eyebrow: "Buying in Frigiliana · La Axarquía · Málaga",
    heroTitle: "Your home in the most beautiful village in Spain.",
    heroSub: "Frigiliana. White streets, Mediterranean views, an established expat community. The village you're looking for — with someone who truly knows it.",
    ctaStart: "Start my search",
    ctaProcess: "See the process →",
    trustPills: ["✓ Free consultation · No commitment", "✓ Response within 24h", "✓ EN · ES"],
    stats: [
      { icon: "🏡", val: "€374,000", label: "Average listing price Frigiliana" },
      { icon: "📈", val: "+6.4% yearly", label: "Appreciation 2026" },
      { icon: "🌍", val: "32.3% foreigners", label: "Buyers Málaga province" },
      { icon: "✈️", val: "26.7M passengers", label: "Málaga Airport 2026" },
    ],
    trustBar: [
      "40 years living in Frigiliana",
      "Properties before they're listed",
      "Full management: NIE, legal, notary",
      "Bilingual service EN / ES",
      "No hidden costs",
    ],
    marketEyebrow: "The market in data",
    marketTitle: "Why 2026 is the right time to buy in Frigiliana",
    marketSub: "The data doesn't lie. Frigiliana combines sustained appreciation, growing international demand, and a market still accessible compared to the western Costa del Sol.",
    priceTitle: "Average price by bedrooms",
    prices: [
      { beds: "1 bedroom", price: "€185,000", range: "€120–250k" },
      { beds: "2 bedrooms", price: "€275,000", range: "€180–380k" },
      { beds: "3 bedrooms", price: "€420,000", range: "€280–600k" },
      { beds: "4+ bedrooms", price: "€580,000", range: "€400–900k" },
    ],
    buyersTitle: "Who buys in La Axarquía?",
    buyers: [
      { country: "🇬🇧 United Kingdom", pct: "28%" },
      { country: "🇳🇱 Netherlands", pct: "14%" },
      { country: "🇧🇪 Belgium", pct: "11%" },
      { country: "🇩🇰 Denmark / Sweden", pct: "9%" },
      { country: "🇩🇪 Germany", pct: "8%" },
      { country: "🇪🇸 Spain (other provinces)", pct: "30%" },
    ],
    processEyebrow: "The process",
    processTitle: "From search to keys. Step by step.",
    processSub: "I accompany you at every stage. No surprises, no fine print. Each step has a clear timeline and professional management behind it.",
    steps: [
      { step: "01", title: "NIE + Bank account", time: "2–4 weeks", desc: "Full NIE management and Spanish bank account opening. No unnecessary trips." },
      { step: "02", title: "Personalised search", time: "1–4 weeks", desc: "Property selection tailored to your exact profile. Including those not listed on portals." },
      { step: "03", title: "Guided viewings", time: "2–3 days", desc: "Organised and accompanied viewings. I tell you what photos don't show: neighbours, damp, real orientation." },
      { step: "04", title: "Reservation contract", time: "1 week", desc: "Price negotiation and drafting of the reservation contract. Legal review included." },
      { step: "05", title: "Due diligence", time: "3–6 weeks", desc: "Registry checks, charges, community debts, urban planning licences. All before you sign." },
      { step: "06", title: "Deed & keys", time: "1 day", desc: "Notary signature and key handover. Utility setup and after-sales support if needed." },
    ],
    costsEyebrow: "Full transparency",
    costsTitle: "The real costs of buying in Andalusia",
    costsSub: "Beyond the property price, there are mandatory costs. Here they are, no fine print.",
    costsHeaders: ["Item", "%", "On €300,000"],
    costs: [
      { concept: "Transfer Tax (ITP)", pct: "7%", amount: "€21,000" },
      { concept: "Notary", pct: "~0.8%", amount: "€2,400" },
      { concept: "Property Registry", pct: "~0.4%", amount: "€1,200" },
      { concept: "Legal fees (Gestoría)", pct: "~0.3%", amount: "€900" },
      { concept: "Total additional costs", pct: "~8.5%", amount: "€25,500" },
    ],
    costsNote: "* For new-build properties VAT is 10% instead of Transfer Tax 7%. Amounts are indicative. We always request an exact notary quote before signing.",
    contactEyebrow: "Start your search",
    contactTitle: "Tell me what you're looking for. I'll handle the rest.",
    contactSub: "Fill in the form. Within 24 business hours I'll send you a selection of matching properties, including those not publicly listed.",
    contactBenefits: [
      "Access to off-market properties",
      "Price analysis: is it fairly valued?",
      "NIE, legal and notary management from day one",
      "Full support until deed and keys",
      "No cost for the buyer — fees charged to the seller",
    ],
    formTitle: "Start property search",
    formMicro: "No commitment · Response in <24h · EN / ES",
    labelName: "Name *",
    labelCountry: "Country of origin",
    labelEmail: "Email *",
    labelPhone: "Phone / WhatsApp (optional)",
    phoneHelp: "So we can reply on WhatsApp if you prefer.",
    labelType: "Property type",
    labelBudget: "Budget",
    labelWhen: "When are you planning to buy?",
    labelNotes: "Anything else I should know?",
    phName: "Your full name",
    phEmail: "you@email.com",
    phPhone: "+44 7700 900123",
    phNotes: "Bedrooms, intended use, preferred areas, special requirements...",
    select: "Select",
    countries: ["United Kingdom", "Netherlands", "Belgium", "Denmark", "Sweden", "Germany", "Ireland", "United States", "Spain", "Other"],
    types: ["Apartment", "House", "Villa", "Country house", "Land", "No preference"],
    budgets: ["Up to €150,000", "€150–250k", "€250–400k", "€400–600k", "More than €600k"],
    whens: ["Right now", "Within 3 months", "In 3–12 months", "More than a year"],
    submit: "Send — start my search →",
    formDisclaimer: "No cost for buyers. Fees charged exclusively to the seller. GDPR — data not shared with third parties.",
    sentTitle: "Search started!",
    sentText1: "I've received your request. Tomorrow morning I'll send you selected properties — including those off the public market.",
    videoLabel: "Video call available:",
    videoDays: "Monday to Friday",
  },
};

export default function ComprarPage() {
  const { language } = useLanguage();
  const t = txt[language];
  const tl = TEXTOS_LEAD[language];
  const [sent, setSent] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [consentimiento, setConsentimiento] = useState(false);
  const [avisoConsentimiento, setAvisoConsentimiento] = useState(false);
  const [empresa, setEmpresa] = useState(""); // trampa anti-spam (invisible)
  const [avisoTelefono, setAvisoTelefono] = useState(false);
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", pais: "", tipo: "", presupuesto: "", cuando: "", nota: "" });

  const enviar = async () => {
    if (!form.nombre.trim() || !form.email.trim()) return;
    if (!telefonoPlausible(form.telefono)) { setAvisoTelefono(true); return; }
    if (!consentimiento) { setAvisoConsentimiento(true); return; }
    setEnviando(true);
    setFallo(false);
    try {
      await enviarLead({
        formulario: "comprar",
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        telefono: form.telefono.trim() || null,
        mensaje: form.nota.trim() || null,
        criterios: {
          pais: form.pais || null,
          tipo: form.tipo || null,
          presupuesto_texto: form.presupuesto || null,
          presupuesto_max: form.presupuesto ? presupuestoMaxDeTexto(form.presupuesto) : null,
          cuando: form.cuando || null,
          nota: form.nota.trim() || null,
          idioma: language,
        },
        consentimiento_rgpd: true,
        idioma: language,
        honeypot: empresa,
      });
      setSent(true); // «recibido» solo tras el ok real del CRM
    } catch {
      setFallo(true);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{t.metaTitle}</title>
        <meta name="description" content={t.metaDesc} />
      </Helmet>

      <Navigation />

      {/* 1. HERO */}
      <section className="relative min-h-screen flex items-center justify-center pt-[64px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://propaxar.com/wp-content/uploads/2026/01/Gemini_Generated_Image_wyt8u3wyt8u3wyt8.png')" }}
        />
        <div className="absolute inset-0" style={{ background: "rgba(17,24,39,0.65)" }} />
        <div className="relative z-10 max-w-4xl mx-auto px-5 text-center pb-32">
          <p className="inline-block text-[11px] uppercase tracking-[0.2em] text-white/40 border border-white/20 rounded-full px-5 py-2 mb-8">
            {t.eyebrow}
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            {t.heroTitle}
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-[560px] mx-auto mb-10 leading-relaxed">
            {t.heroSub}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            <button
              onClick={() => document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth" })}
              className="px-8 py-3 rounded-[7px] bg-white font-semibold text-sm"
              style={{ color: "hsl(222, 28%, 16%)" }}
            >
              {t.ctaStart}
            </button>
            <button
              onClick={() => document.getElementById("proceso")?.scrollIntoView({ behavior: "smooth" })}
              className="px-8 py-3 rounded-[7px] border border-white/40 text-white font-semibold text-sm hover:bg-white/10 transition"
            >
              {t.ctaProcess}
            </button>
          </div>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-white/50 text-xs">
            {t.trustPills.map((pill, i) => (
              <span key={i}>{pill}</span>
            ))}
          </div>
        </div>
        {/* Hero stats strip */}
        <div className="absolute bottom-0 left-0 right-0" style={{ background: "rgba(17,24,39,0.85)" }}>
          <div className="max-w-5xl mx-auto px-5 py-5 grid grid-cols-2 md:grid-cols-4 divide-x divide-white/10 text-center">
            {t.stats.map((s, i) => (
              <div key={i} className="px-4">
                <div className="text-2xl mb-1">{s.icon}</div>
                <div className="text-white font-bold text-lg">{s.val}</div>
                <div className="text-white/60 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. TRUST BAR */}
      <section className="bg-card py-5 border-b border-border">
        <div className="max-w-6xl mx-auto px-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-foreground-muted">
          {t.trustBar.map((item, i) => (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <span className="text-foreground-muted/40">·</span>}
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* 4. DATOS DE MERCADO */}
      <section className="py-24 bg-card">
        <div className="max-w-5xl mx-auto px-5">
          <p className="text-xs uppercase tracking-[0.2em] text-foreground-muted mb-3">{t.marketEyebrow}</p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">{t.marketTitle}</h2>
          <p className="text-foreground-muted mb-12 max-w-2xl">{t.marketSub}</p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-background border border-border rounded-[14px] p-7">
              <h3 className="font-bold text-foreground mb-4">{t.priceTitle}</h3>
              <div className="space-y-3">
                {t.prices.map((r, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <span className="text-sm text-foreground">{r.beds}</span>
                    <div className="text-right">
                      <span className="font-bold text-foreground">{r.price}</span>
                      <span className="text-xs text-foreground-muted ml-2">{r.range}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-background border border-border rounded-[14px] p-7">
              <h3 className="font-bold text-foreground mb-4">{t.buyersTitle}</h3>
              <div className="space-y-3">
                {t.buyers.map((r, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <span className="text-sm text-foreground">{r.country}</span>
                    <span className="font-bold text-foreground">{r.pct}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PROCESO DE COMPRA */}
      <section id="proceso" className="py-24 bg-background">
        <div className="max-w-5xl mx-auto px-5">
          <p className="text-xs uppercase tracking-[0.2em] text-foreground-muted mb-3">{t.processEyebrow}</p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">{t.processTitle}</h2>
          <p className="text-foreground-muted mb-12 max-w-2xl">{t.processSub}</p>
          <div className="grid md:grid-cols-3 gap-6">
            {t.steps.map((s, i) => (
              <div key={i} className="bg-card border border-border rounded-[14px] p-7">
                <div className="text-xs font-mono text-foreground-muted mb-2">{s.step}</div>
                <h3 className="font-bold text-foreground text-lg mb-1">{s.title}</h3>
                <span className="inline-block text-[10px] font-semibold px-2.5 py-1 rounded-full bg-background text-foreground-muted border border-border mb-3">{s.time}</span>
                <p className="text-foreground-muted text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. COSTES DE COMPRA */}
      <section className="py-24 bg-card">
        <div className="max-w-3xl mx-auto px-5">
          <p className="text-xs uppercase tracking-[0.2em] text-foreground-muted mb-3">{t.costsEyebrow}</p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">{t.costsTitle}</h2>
          <p className="text-foreground-muted mb-10 max-w-2xl">{t.costsSub}</p>
          <div className="bg-background border border-border rounded-[14px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {t.costsHeaders.map((h, i) => (
                      <th key={i} className={`${i === 0 ? 'text-left' : 'text-right'} px-6 py-4 text-xs uppercase tracking-wider text-foreground-muted`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.costs.map((r, i) => (
                    <tr key={i} className={`border-b border-border last:border-0 ${i === 4 ? 'font-bold bg-card' : ''}`}>
                      <td className="px-6 py-3 text-foreground">{r.concept}</td>
                      <td className="px-6 py-3 text-right text-foreground">{r.pct}</td>
                      <td className="px-6 py-3 text-right text-foreground">{r.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="px-6 py-4 text-xs text-foreground-muted border-t border-border">{t.costsNote}</p>
          </div>
        </div>
      </section>

      {/* 7. CONTACTO */}
      <section id="contacto" className="py-24 bg-card">
        <div className="max-w-5xl mx-auto px-5 grid md:grid-cols-[5fr_4fr] gap-12">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-foreground-muted mb-3">{t.contactEyebrow}</p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t.contactTitle}</h2>
            <p className="text-foreground-muted mb-8 leading-relaxed">{t.contactSub}</p>
            <ul className="space-y-3 mb-10">
              {t.contactBenefits.map((item, i) => (
                <li key={i} className="flex gap-2 text-sm text-foreground-muted">
                  <span style={{ color: "hsl(160, 84%, 39%)" }}>✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="space-y-2 text-sm text-foreground-muted">
              <p>📱 <strong className="text-foreground">WhatsApp: +34 662 317 561</strong> (ES / EN)</p>
              <p>✉️ <strong className="text-foreground">Email: info@propaxar.com</strong></p>
              <p>📅 <strong className="text-foreground">{t.videoLabel}</strong> {t.videoDays}</p>
            </div>
          </div>

          <div className="bg-background border border-border rounded-[14px] p-7 shadow-sm">
            {!sent ? (
              <>
                <h3 className="font-bold text-foreground text-lg mb-1">{t.formTitle}</h3>
                <p className="text-foreground-muted text-xs font-mono mb-6">{t.formMicro}</p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-foreground-muted mb-1">{t.labelName}</label>
                    <input className="w-full border border-border rounded-lg px-4 py-3 text-sm bg-card text-foreground" placeholder={t.phName} value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-foreground-muted mb-1">{t.labelCountry}</label>
                    <select className="w-full border border-border rounded-lg px-4 py-3 text-sm bg-card text-foreground" value={form.pais} onChange={e => setForm({ ...form, pais: e.target.value })}>
                      <option value="">{t.select}</option>
                      {t.countries.map((c, i) => <option key={i}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-foreground-muted mb-1">{t.labelEmail}</label>
                    <input className="w-full border border-border rounded-lg px-4 py-3 text-sm bg-card text-foreground" type="email" placeholder={t.phEmail} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-foreground-muted mb-1">{t.labelPhone}</label>
                    <input className="w-full border border-border rounded-lg px-4 py-3 text-sm bg-card text-foreground" type="tel" autoComplete="tel" inputMode="tel" placeholder={t.phPhone} value={form.telefono} onChange={e => { setForm({ ...form, telefono: e.target.value }); setAvisoTelefono(false); }} />
                    <p className="text-[11px] text-foreground-muted mt-1">{t.phoneHelp}</p>
                    {avisoTelefono && <p className="text-xs mt-1" style={{ color: "#b91c1c" }}>{tl.telefonoInvalido}</p>}
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-foreground-muted mb-1">{t.labelType}</label>
                    <select className="w-full border border-border rounded-lg px-4 py-3 text-sm bg-card text-foreground" value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
                      <option value="">{t.select}</option>
                      {t.types.map((tp, i) => <option key={i}>{tp}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-foreground-muted mb-1">{t.labelBudget}</label>
                    <select className="w-full border border-border rounded-lg px-4 py-3 text-sm bg-card text-foreground" value={form.presupuesto} onChange={e => setForm({ ...form, presupuesto: e.target.value })}>
                      <option value="">{t.select}</option>
                      {t.budgets.map((b, i) => <option key={i}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-foreground-muted mb-1">{t.labelWhen}</label>
                    <select className="w-full border border-border rounded-lg px-4 py-3 text-sm bg-card text-foreground" value={form.cuando} onChange={e => setForm({ ...form, cuando: e.target.value })}>
                      <option value="">{t.select}</option>
                      {t.whens.map((w, i) => <option key={i}>{w}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-foreground-muted mb-1">{t.labelNotes}</label>
                    <textarea className="w-full border border-border rounded-lg px-4 py-3 text-sm bg-card text-foreground" rows={3} placeholder={t.phNotes} value={form.nota} onChange={e => setForm({ ...form, nota: e.target.value })} />
                  </div>
                  <input type="text" name="empresa" value={empresa} onChange={e => setEmpresa(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
                  <label className="flex gap-2 items-start text-xs text-foreground-muted cursor-pointer">
                    <input type="checkbox" className="mt-0.5" checked={consentimiento} onChange={e => { setConsentimiento(e.target.checked); setAvisoConsentimiento(false); }} />
                    <span>{tl.consentimiento}</span>
                  </label>
                  {avisoConsentimiento && <p className="text-xs" style={{ color: "#b91c1c" }}>{tl.faltaConsentimiento}</p>}
                  <button
                    className="w-full py-3 rounded-[7px] text-white font-semibold text-sm disabled:opacity-60"
                    style={{ background: "hsl(222, 28%, 16%)" }}
                    disabled={enviando}
                    onClick={enviar}
                  >
                    {enviando ? tl.enviando : t.submit}
                  </button>
                  {fallo && (
                    <div className="rounded-lg border p-4 text-sm" style={{ borderColor: "#fca5a5", background: "#fef2f2", color: "#7f1d1d" }}>
                      <p className="font-semibold mb-1">{tl.errorTitulo}</p>
                      <p className="mb-3">{tl.errorTexto}</p>
                      <div className="flex flex-wrap gap-2">
                        <a className="px-3 py-1.5 rounded-md text-white text-xs font-semibold" style={{ background: "#25d366" }} href={whatsappAlternativo("comprar", language)} target="_blank" rel="noopener noreferrer">{tl.porWhatsapp}</a>
                        <a className="px-3 py-1.5 rounded-md border text-xs font-semibold" style={{ borderColor: "#fca5a5" }} href={`mailto:${EMAIL_PROPA}`}>{EMAIL_PROPA}</a>
                        <button className="px-3 py-1.5 rounded-md border text-xs font-semibold" style={{ borderColor: "#fca5a5" }} onClick={enviar}>{tl.reintentar}</button>
                      </div>
                    </div>
                  )}
                  <p className="text-[10px] text-foreground-muted text-center">{t.formDisclaimer}</p>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-5">🏡</div>
                <h3 className="font-bold text-foreground text-xl mb-3">{t.sentTitle}</h3>
                <p className="text-foreground-muted text-sm leading-relaxed">
                  {form.nombre && `${language === 'es' ? 'Hola' : 'Hi'} ${form.nombre}. `}{t.sentText1}
                  <br /><br />
                  <strong className="text-foreground">Manuel · Propaxar Frigiliana</strong>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
