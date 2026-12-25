import { useState } from "react";
import { EMAIL_PROPA, TEXTOS_LEAD, enviarLead, presupuestoMaxDeTexto, telefonoPlausible, whatsappAlternativo } from "@/lib/web-lead";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import "./Invertir.css";

const SCENARIOS = [
  {
    label: "Conservador", tag: "PRIMERA INVERSIÓN",
    type: "Apartamento 1 dorm / 50m²", price: 175000,
    gross: 9.1, net: 4.9, appreciation: 6.4, total: 11.3,
    income: 16000, expenses: 7500, netIncome: 8500,
    payback: 21, color: "hsl(var(--success))",
    note: "Ideal para primer contacto con el mercado. Gestión mínima.",
  },
  {
    label: "Estándar", tag: "MÁS POPULAR",
    type: "Apartamento 2 dorm / 65m²", price: 220000,
    gross: 13.2, net: 6.1, appreciation: 6.4, total: 12.5,
    income: 29000, expenses: 14150, netIncome: 14850,
    payback: 15, color: "hsl(var(--primary))",
    note: "El modelo más replicado en Frigiliana. ROI verificado con datos reales.",
  },
  {
    label: "Premium", tag: "MÁXIMO RETORNO",
    type: "Casa rural 3 dorm / 120m²", price: 420000,
    gross: 12.4, net: 6.8, appreciation: 6.4, total: 13.2,
    income: 52000, expenses: 23500, netIncome: 28500,
    payback: 15, color: "hsl(var(--destructive))",
    note: "Alto volumen, alta gestión. Para inversores con experiencia en STR.",
  },
];

export default function InvertirPage() {
  const [selected, setSelected] = useState(1);
  const [sent, setSent] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [consentimiento, setConsentimiento] = useState(false);
  const [avisoConsentimiento, setAvisoConsentimiento] = useState(false);
  const [empresa, setEmpresa] = useState(""); // trampa anti-spam (invisible)
  const [avisoTelefono, setAvisoTelefono] = useState(false);
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", presupuesto: "", pais: "", nota: "" });

  const enviar = async () => {
    if (!form.nombre.trim() || !form.email.trim()) return;
    if (!telefonoPlausible(form.telefono)) { setAvisoTelefono(true); return; }
    if (!consentimiento) { setAvisoConsentimiento(true); return; }
    setEnviando(true);
    setFallo(false);
    try {
      await enviarLead({
        formulario: "invertir",
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        telefono: form.telefono.trim() || null,
        mensaje: form.nota.trim() || null,
        criterios: {
          pais: form.pais || null,
          presupuesto_texto: form.presupuesto || null,
          presupuesto_max: form.presupuesto ? presupuestoMaxDeTexto(form.presupuesto) : null,
          nota: form.nota.trim() || null,
          idioma: "es",
        },
        consentimiento_rgpd: true,
        idioma: "es",
        honeypot: empresa,
      });
      setSent(true); // «recibido» solo tras el ok real del CRM
    } catch {
      setFallo(true);
    } finally {
      setEnviando(false);
    }
  };
  const sc = SCENARIOS[selected];

  return (
    <div className="invertir-page">
      <Helmet>
        <title>Invertir en Frigiliana — ROI 12-14% Verificado | Propaxar</title>
        <meta name="description" content="Modelos de inversión inmobiliaria en Frigiliana con rentabilidad verificada. Datos reales de 901 propiedades VUT. Consulta gratuita con experto local." />
      </Helmet>

      <Navigation />

      {/* HERO */}
      <section className="inv-hero" style={{ paddingTop: '64px' }}>
        <div className="inv-hero-bg" />
        
        <div className="inv-hero-eyebrow">Inversión inmobiliaria · Frigiliana · La Axarquía</div>
        <h1 className="inv-hero-h1">
          12–14% de retorno.<br />
          <em>Verificado.</em> Cada año.
        </h1>
        <p className="inv-hero-sub">
          Rentabilidad neta VUT + revalorización anual en el mercado más exclusivo de la Axarquía.
          Datos reales de 901 propiedades activas. Sin estimaciones. Sin promesas vacías.
        </p>
        <div className="inv-hero-actions">
          <button className="inv-btn-primary" onClick={() => document.getElementById('consulta')?.scrollIntoView({ behavior: 'smooth' })}>
            Analizar mi inversión
          </button>
          <button className="inv-btn-ghost" onClick={() => document.getElementById('roi')?.scrollIntoView({ behavior: 'smooth' })}>
            Ver modelos ROI →
          </button>
          <span className="inv-hero-note">Consulta gratuita · Sin compromiso</span>
        </div>

        {/* STRIP */}
        <div className="inv-hero-strip">
          {[
            { v: "3.295€/m²", l: "Precio Frigiliana", d: "+6,4% anual" },
            { v: "72%", l: "Ocupación VUT media", d: "98% en agosto" },
            { v: "29.000€", l: "Ingresos brutos/año", d: "Propiedad 65m²" },
            { v: "26,7M", l: "Pasajeros Málaga 2025", d: "Récord histórico" },
          ].map((s, i) => (
            <div className="inv-strip-cell" key={i}>
              <span className="inv-strip-val">{s.v}</span>
              <span className="inv-strip-label">{s.l}</span>
              <span className="inv-strip-delta">▲ {s.d}</span>
            </div>
          ))}
        </div>
      </section>

      {/* PROOF */}
      <div className="inv-proof-bar">
        {[
          { icon: "✓", text: <><strong>40 años</strong> de conocimiento local en Frigiliana</> },
          { icon: "✓", text: <><strong>18 fuentes</strong> de datos verificadas · Market Report mensual</> },
          { icon: "✓", text: <><strong>Nº1 VUT rural</strong> Málaga — 355 establecimientos registrados</> },
          { icon: "✓", text: <><strong>32,3%</strong> compradores extranjeros en Málaga provincia</> },
        ].map((p, i) => (
          <div className="inv-proof-item" key={i}>
            <span className="inv-proof-icon">{p.icon}</span>
            <span className="inv-proof-text">{p.text}</span>
          </div>
        ))}
      </div>

      {/* ROI CALCULATOR */}
      <section className="inv-section" id="roi">
        <div className="inv-section-eyebrow">Modelos de inversión</div>
        <h2 className="inv-section-title">
          Elige tu escenario.<br />
          Todos son <em>reales.</em>
        </h2>
        <p className="inv-section-lead">
          Tres modelos basados en propiedades reales de Frigiliana.
          Ingresos verificados con datos de 901 propiedades activas.
          Gastos calculados con operadores locales.
        </p>

        <div className="inv-roi-grid">
          {SCENARIOS.map((s, i) => (
            <div className={`inv-roi-card${selected === i ? " selected" : ""}`} key={i} onClick={() => setSelected(i)}>
              <div className="inv-roi-tag" style={{ color: s.color, borderColor: s.color }}>{s.tag}</div>
              <div className="inv-roi-type">{s.type}</div>
              <div className="inv-roi-price">{s.price.toLocaleString()}€</div>
              <div className="inv-roi-metrics">
                {[
                  ["Rent. bruta VUT", `${s.gross}%`],
                  ["Rent. neta", `${s.net}%`],
                  ["Revalorización", `+${s.appreciation}%`],
                  ["Retorno total", `${s.total}%`, s.color],
                ].map(([l, v, c]) => (
                  <div className="inv-roi-metric" key={l as string}>
                    <span className="inv-roi-metric-label">{l}</span>
                    <span className="inv-roi-metric-val" style={{ color: (c as string) || "hsl(var(--foreground))" }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* DETAIL */}
        <div className="inv-detail-panel">
          <div className="inv-detail-grid">
            <div>
              <div className="inv-detail-cell-label">Ingresos brutos/año</div>
              <div className="inv-detail-cell-val" style={{ color: "hsl(var(--success))" }}>+{sc.income.toLocaleString()}€</div>
              <div className="inv-detail-cell-sub">Airbnb/Booking estimado</div>
            </div>
            <div>
              <div className="inv-detail-cell-label">Gastos operativos</div>
              <div className="inv-detail-cell-val" style={{ color: "hsl(var(--destructive))" }}>-{sc.expenses.toLocaleString()}€</div>
              <div className="inv-detail-cell-sub">Gestión + plataformas + IBI</div>
            </div>
            <div>
              <div className="inv-detail-cell-label">Ingreso neto anual</div>
              <div className="inv-detail-cell-val" style={{ color: "hsl(var(--foreground))" }}>{sc.netIncome.toLocaleString()}€</div>
              <div className="inv-detail-cell-sub">Después de todos los gastos</div>
            </div>
            <div>
              <div className="inv-detail-cell-label">Retorno total anual</div>
              <div className="inv-detail-cell-val" style={{ color: "hsl(var(--primary))" }}>{sc.total}%</div>
              <div className="inv-detail-cell-sub">Neto + revalorización {sc.appreciation}%</div>
            </div>
          </div>
          <div className="inv-detail-breakdown">
            <div className="inv-breakdown-title">Desglose de gastos estimados</div>
            {[
              ["Plataformas (Airbnb/Booking 15%)", -Math.round(sc.income * 0.15)],
              ["Gestión integral (20% ingresos)", -Math.round(sc.income * 0.20)],
              ["IBI + Seguro responsabilidad civil", -Math.round(sc.income * 0.06)],
              ["Suministros + Comunidad + Mantenimiento", -Math.round(sc.income * 0.07)],
            ].map(([l, v]) => (
              <div className="inv-breakdown-row" key={l as string}>
                <span className="label">{l}</span>
                <span className="val-neg">{(v as number).toLocaleString()}€</span>
              </div>
            ))}
            <div className="inv-breakdown-row">
              <span className="label">Ingreso neto anual</span>
              <span className="val-total">+{sc.netIncome.toLocaleString()}€</span>
            </div>
          </div>
          <p style={{ fontSize: 11, color: "hsl(var(--foreground-subtle))", marginTop: 20, lineHeight: 1.6 }}>
            Nota: {sc.note} · Fuentes: datos de mercado verificados, operadores locales Frigiliana · 18 fuentes · Los gastos de compra (ITP 7% + notaría ~1,5% + gestoría ~1,5%) no están incluidos en el modelo de retorno.
          </p>
        </div>
      </section>

      {/* WHY FRIGILIANA */}
      <section className="inv-section">
        <div className="inv-section-eyebrow">Por qué Frigiliana</div>
        <h2 className="inv-section-title">6 razones que los números <em>confirman</em></h2>
        <p className="inv-section-lead">No es marketing. Son datos verificables. Cada punto tiene fuente oficial.</p>
        <div className="inv-why-grid">
          {[
            { n: "01", icon: "✈️", title: "26,7 millones de puertas de entrada", text: "El aeropuerto de Málaga cerró 2025 con récord histórico absoluto. +7,4% en pasajeros, inversión aprobada de 1.500M€ para ampliar. Reino Unido solo envió 6,1 millones de personas.", stat: "26,7M pax 2025", sl: "Aena — récord histórico" },
            { n: "02", icon: "🏛️", title: "Moratoria VUT: ventaja exclusiva", text: "Málaga capital suspendió nuevas licencias VUT 3 años. Frigiliana no está afectada — puedes obtener licencia ahora. La oferta de alquiler vacacional de calidad se reduce en la zona, mientras la demanda sigue creciendo.", stat: "Frigiliana libre", sl: "Moratoria NO aplica aquí" },
            { n: "03", icon: "📊", title: "Oferta estructuralmente limitada", text: "3.041 viviendas construidas totales. Crecimiento urbanístico muy restringido por normativa de Parque Natural. La escasez no es circunstancial — es permanente.", stat: "3.041 viviendas", sl: "Stock total — oferta inelástica" },
            { n: "04", icon: "🌍", title: "32,3% de compradores son extranjeros", text: "En toda la provincia de Málaga. Británicos, holandeses, suecos, belgas llevan décadas comprando en la Axarquía. Mercado internacionalizado y maduro.", stat: "32,3% extranjeros", sl: "Registradores 2025" },
            { n: "05", icon: "⭐", title: "Top 4 Pueblos más bonitos de España", text: "Reconocimiento oficial de Pueblos Más Bonitos España. Top 23 mundial según Travel & Leisure USA. 54.745 turistas con pernoctación en 2024. No es un secreto — pero aún no está sobreexplotado.", stat: "Top 4 España", sl: "Pueblos Más Bonitos España" },
            { n: "06", icon: "📈", title: "+12,8% IPV nacional — ciclo alcista confirmado", text: "El Índice de Precios de Vivienda alcanzó en Q3 2025 su máximo histórico. 705.000 compraventas en España — récord desde 2008. El ciclo expansivo tiene base sólida.", stat: "+12,8% IPV", sl: "INE Q3 2025 — máximo histórico" },
          ].map(w => (
            <div className="inv-why-card" key={w.n}>
              <div className="inv-why-number">{w.n}</div>
              <div className="inv-why-icon">{w.icon}</div>
              <h3 className="inv-why-title">{w.title}</h3>
              <p className="inv-why-text">{w.text}</p>
              <div className="inv-why-stat">{w.stat}</div>
              <div className="inv-why-stat-label">{w.sl}</div>
            </div>
          ))}
        </div>
      </section>

      {/* LEAD FORM */}
      <section className="inv-lead-section" id="consulta">
        <div>
          <div className="inv-section-eyebrow">Consulta gratuita</div>
          <h2 className="inv-lead-title">
            Cuéntame tu inversión.
          </h2>
          <ul className="inv-lead-promise">
            <li>Análisis de rentabilidad personalizado con tus datos</li>
            <li>Propiedades que encajan con tu perfil — antes de que salgan al mercado</li>
            <li>Estimación de gastos reales: compra, reforma, gestión</li>
            <li>Asesoramiento sobre VUT, regulación y gestoría local</li>
            <li>Sin compromiso. Si no encaja, te lo digo.</li>
          </ul>
        </div>
        <div className="inv-form-box">
          {!sent ? (
            <>
              <div className="inv-form-box-title">Solicitar análisis gratuito</div>
              <div className="inv-form-box-sub">Respondo en menos de 24h · Manuel C. Fernández</div>
              <div className="inv-field-row">
                <div className="inv-field">
                  <label>Nombre *</label>
                  <input placeholder="Tu nombre" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
                </div>
                <div className="inv-field">
                  <label>País de residencia</label>
                  <select value={form.pais} onChange={e => setForm({ ...form, pais: e.target.value })}>
                    <option value="">Seleccionar</option>
                    <option>Reino Unido</option>
                    <option>Países Bajos</option>
                    <option>Bélgica</option>
                    <option>Dinamarca</option>
                    <option>Suecia</option>
                    <option>Alemania</option>
                    <option>Irlanda</option>
                    <option>Estados Unidos</option>
                    <option>España</option>
                    <option>Otro</option>
                  </select>
                </div>
              </div>
              <div className="inv-field">
                <label>Email *</label>
                <input type="email" placeholder="tu@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="inv-field-row">
                <div className="inv-field">
                  <label>Teléfono / WhatsApp (opcional)</label>
                  <input type="tel" autoComplete="tel" inputMode="tel" placeholder="+34 600 123 456" value={form.telefono} onChange={e => { setForm({ ...form, telefono: e.target.value }); setAvisoTelefono(false); }} />
                  <div style={{ fontSize: 11, color: "hsl(var(--foreground-muted))", marginTop: 4 }}>Para responderte por WhatsApp si lo prefieres.</div>
                  {avisoTelefono && <p style={{ fontSize: 12, color: "#b91c1c", margin: "4px 0 0" }}>{TEXTOS_LEAD.es.telefonoInvalido}</p>}
                </div>
                <div className="inv-field">
                  <label>Presupuesto aproximado</label>
                  <select value={form.presupuesto} onChange={e => setForm({ ...form, presupuesto: e.target.value })}>
                    <option value="">Seleccionar</option>
                    <option>Hasta 150.000€</option>
                    <option>150.000 – 250.000€</option>
                    <option>250.000 – 400.000€</option>
                    <option>400.000 – 600.000€</option>
                    <option>Más de 600.000€</option>
                  </select>
                </div>
              </div>
              <div className="inv-field">
                <label>¿Qué buscas exactamente?</label>
                <textarea rows={3} placeholder="Describe tu objetivo de inversión..." value={form.nota} onChange={e => setForm({ ...form, nota: e.target.value })} />
              </div>
              <input type="text" name="empresa" value={empresa} onChange={e => setEmpresa(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
              <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12, color: "hsl(var(--foreground-muted))", cursor: "pointer", margin: "10px 0" }}>
                <input type="checkbox" style={{ marginTop: 2 }} checked={consentimiento} onChange={e => { setConsentimiento(e.target.checked); setAvisoConsentimiento(false); }} />
                <span>{TEXTOS_LEAD.es.consentimiento}</span>
              </label>
              {avisoConsentimiento && <p style={{ fontSize: 12, color: "#b91c1c", margin: "4px 0" }}>{TEXTOS_LEAD.es.faltaConsentimiento}</p>}
              <button className="inv-submit-btn" disabled={enviando} onClick={enviar}>
                {enviando ? TEXTOS_LEAD.es.enviando : "Enviar consulta gratuita →"}
              </button>
              {fallo && (
                <div style={{ border: "1px solid #fca5a5", background: "#fef2f2", color: "#7f1d1d", borderRadius: 8, padding: 14, fontSize: 13, marginTop: 12 }}>
                  <p style={{ fontWeight: 600, marginBottom: 4 }}>{TEXTOS_LEAD.es.errorTitulo}</p>
                  <p style={{ marginBottom: 10 }}>{TEXTOS_LEAD.es.errorTexto}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    <a style={{ background: "#25d366", color: "#fff", padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, textDecoration: "none" }} href={whatsappAlternativo("invertir", "es")} target="_blank" rel="noopener noreferrer">{TEXTOS_LEAD.es.porWhatsapp}</a>
                    <a style={{ border: "1px solid #fca5a5", padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, color: "#7f1d1d", textDecoration: "none" }} href={`mailto:${EMAIL_PROPA}`}>{EMAIL_PROPA}</a>
                    <button style={{ border: "1px solid #fca5a5", background: "transparent", padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, color: "#7f1d1d", cursor: "pointer" }} onClick={enviar}>{TEXTOS_LEAD.es.reintentar}</button>
                  </div>
                </div>
              )}
              <div className="inv-form-legal">Datos tratados conforme al RGPD. No compartimos información con terceros. Respuesta garantizada en 24h laborables.</div>
              <div style={{ marginTop: 20, fontSize: 13, color: "hsl(var(--foreground-muted))", lineHeight: 1.8 }}>
                <p>📱 <strong style={{ color: "hsl(var(--foreground))" }}>WhatsApp: +34 662 317 561</strong> (ES / EN)</p>
                <p>✉️ <strong style={{ color: "hsl(var(--foreground))" }}>info@propaxar.com</strong></p>
                <p>⏱ Respuesta en menos de 24h laborables</p>
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: 56, marginBottom: 20, color: "hsl(var(--success))" }}>✓</div>
              <div className="inv-form-box-title" style={{ textAlign: "center" }}>Consulta recibida</div>
              <p style={{ fontSize: 14, color: "hsl(var(--foreground-muted))", lineHeight: 1.8, marginTop: 10 }}>
                Hola {form.nombre || ""}. Revisaré tu caso esta tarde<br />y te escribo antes de 24h.<br /><br />
                <strong style={{ color: "hsl(var(--primary))" }}>Manuel · Propaxar Frigiliana</strong>
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
