import React, { useState, useEffect, useCallback } from 'react'
import { api } from './services/api.js'

const fmt = (n) => n != null ? `₹${Number(n).toLocaleString('en-IN')}` : '—'

// SVG car silhouettes
const CarSVG = ({ type, className }) => {
  const shapes = {
    SUV: <svg viewBox="0 0 260 100" className={className} fill="currentColor">
      <path d="M12 68 Q14 28 55 22 L85 16 Q115 10 140 14 L175 20 Q212 26 226 50 L228 68 Q195 80 130 82 Q65 80 12 68Z" opacity="0.18"/>
      <ellipse cx="60" cy="76" rx="17" ry="13" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <ellipse cx="190" cy="76" rx="17" ry="13" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <rect x="80" y="18" width="90" height="28" rx="4" opacity="0.25"/>
      <path d="M60 68L60 76M190 68L190 76" stroke="currentColor" strokeWidth="1"/>
    </svg>,
    Sedan: <svg viewBox="0 0 260 90" className={className} fill="currentColor">
      <path d="M14 60 Q18 34 58 28 L90 20 Q120 12 145 16 L185 26 Q218 34 226 52 L228 62 Q195 74 130 76 Q65 74 14 60Z" opacity="0.18"/>
      <ellipse cx="62" cy="70" rx="16" ry="11" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <ellipse cx="188" cy="70" rx="16" ry="11" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <path d="M72 30 Q110 16 155 20 L158 32 Q118 28 80 36Z" opacity="0.3"/>
    </svg>,
    Hatchback: <svg viewBox="0 0 240 88" className={className} fill="currentColor">
      <path d="M14 60 Q16 36 55 28 L85 20 Q112 14 130 16 L165 22 Q200 30 208 52 L210 62 Q178 74 112 76 Q54 74 14 60Z" opacity="0.18"/>
      <ellipse cx="58" cy="70" rx="15" ry="11" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <ellipse cx="170" cy="70" rx="15" ry="11" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <path d="M68 30 Q100 18 132 20 L130 32 Q100 30 74 38Z" opacity="0.3"/>
    </svg>,
    MUV: <svg viewBox="0 0 270 100" className={className} fill="currentColor">
      <path d="M10 68 Q12 22 52 18 L82 12 Q120 8 148 12 L190 18 Q224 24 236 52 L238 70 Q205 82 130 84 Q62 82 10 68Z" opacity="0.18"/>
      <ellipse cx="58" cy="78" rx="17" ry="12" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <ellipse cx="192" cy="78" rx="17" ry="12" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <rect x="75" y="14" width="100" height="32" rx="3" opacity="0.22"/>
    </svg>,
    Coupe: <svg viewBox="0 0 260 88" className={className} fill="currentColor">
      <path d="M16 62 Q20 40 62 30 L95 20 Q125 12 152 15 L188 26 Q216 36 222 54 L224 64 Q192 76 128 78 Q62 76 16 62Z" opacity="0.18"/>
      <ellipse cx="65" cy="72" rx="15" ry="11" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <ellipse cx="185" cy="72" rx="15" ry="11" fill="none" stroke="currentColor" strokeWidth="2.5"/>
      <path d="M76 32 Q118 14 165 20 L165 32 Q125 28 88 40Z" opacity="0.3"/>
    </svg>,
  }
  return shapes[type] || shapes['SUV']
}

const STEPS = ['Model', 'Color', 'Lights', 'Mirrors', 'Tyres', 'Interior', 'Location']

export default function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [config, setConfig] = useState({
    model: null, color: null, light: null, mirror: null,
    tyre: null, features: [], location: null
  })
  const [step, setStep] = useState(0)
  const [quote, setQuote] = useState(null)
  const [quoting, setQuoting] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  useEffect(() => {
    Promise.all([
      api.getModels(), api.getColors(), api.getLights(),
      api.getMirrors(), api.getTyres(), api.getFeatures(), api.getLocations()
    ]).then(([models, colors, lights, mirrors, tyres, features, locations]) => {
      setData({ models, colors, lights, mirrors, tyres, features, locations })
      // defaults
      setConfig({
        model: models[0] || null, color: colors[0] || null,
        light: lights[0] || null, mirror: mirrors[0] || null,
        tyre: tyres[0] || null, features: [], location: locations[0] || null
      })
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const fetchQuote = useCallback(async (cfg) => {
    if (!cfg.model || !cfg.color || !cfg.light || !cfg.mirror || !cfg.tyre || !cfg.location) return
    setQuoting(true)
    try {
      const q = await api.getQuote({
        modelId: cfg.model.id, colorId: cfg.color.id,
        lightTypeId: cfg.light.id, mirrorTypeId: cfg.mirror.id,
        tyreTypeId: cfg.tyre.id, featureIds: cfg.features.map(f => f.id),
        locationId: cfg.location.id
      })
      setQuote(q)
    } catch (_) {}
    finally { setQuoting(false) }
  }, [])

  useEffect(() => { if (!loading) fetchQuote(config) }, [config, loading, fetchQuote])

  const toggle = (key, item) => {
    setConfig(c => ({
      ...c, features: c.features.find(f => f.id === item.id)
        ? c.features.filter(f => f.id !== item.id)
        : [...c.features, item]
    }))
  }

  const groupedFeatures = data?.features?.reduce((acc, f) => {
    (acc[f.category] = acc[f.category] || []).push(f); return acc
  }, {}) || {}

  if (loading) return (
    <div className="loading-screen">
      <div className="loader-ring"/>
      <p style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: '2px', fontSize: '12px', textTransform: 'uppercase' }}>
        Loading Configurator
      </p>
    </div>
  )

  return (
    <div>
      {/* NAV */}
      <nav className="nav">
        <div className="nav-logo">AUTO<span>CONFIG</span></div>
        <div className="nav-links">
          <a href="#models">Models</a>
          <a href="#configure">Configure</a>
          <a href="#configure">Compare</a>
        </div>
        <button className="nav-cta" onClick={() => document.getElementById('configure').scrollIntoView({ behavior: 'smooth' })}>
          Build Yours
        </button>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">Personalise Every Detail</p>
          <h1 className="hero-title">
            Build Your<br/><em>Dream Car</em><br/>Your Way
          </h1>
          <p className="hero-subtitle">
            Configure colour, lighting, mirrors, tyres and interior features.
            Get instant on-road pricing including GST, RTO and insurance for your city.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => document.getElementById('configure').scrollIntoView({ behavior: 'smooth' })}>
              Start Configuring
            </button>
            <button className="btn-outline" onClick={() => document.getElementById('models').scrollIntoView({ behavior: 'smooth' })}>
              View Models
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-grid-overlay"/>
          <svg viewBox="0 0 400 180" className="hero-car-svg" fill="rgba(184,136,42,0.9)">
            <path d="M20 118 Q24 52 85 38 L135 24 Q185 12 225 18 L290 34 Q345 50 360 92 L364 118 Q310 140 200 144 Q90 140 20 118Z"/>
            <ellipse cx="98" cy="132" rx="28" ry="20" fill="rgba(0,0,0,0.6)" stroke="rgba(184,136,42,0.8)" strokeWidth="3"/>
            <ellipse cx="292" cy="132" rx="28" ry="20" fill="rgba(0,0,0,0.6)" stroke="rgba(184,136,42,0.8)" strokeWidth="3"/>
            <path d="M120 50 Q175 22 248 30 L250 56 Q185 48 132 64Z" fill="rgba(255,255,255,0.1)"/>
          </svg>
        </div>
      </section>

      {/* MODELS */}
      <section id="models" className="models-section">
        <div className="section-header">
          <p className="section-eyebrow">Our Lineup</p>
          <h2 className="section-title">Choose Your Vehicle</h2>
        </div>
        <div className="models-grid">
          {data?.models?.map(m => (
            <button key={m.id} className={`model-card ${config.model?.id === m.id ? 'selected' : ''}`}
              onClick={() => {
                setConfig(c => ({ ...c, model: m }))
                document.getElementById('configure').scrollIntoView({ behavior: 'smooth' })
              }}>
              <div className="model-card-img">
                <CarSVG type={m.segment} className="model-car-icon"/>
                <span className="model-segment-badge">{m.segment}</span>
              </div>
              <div className="model-card-body">
                <div className="model-card-name">{m.name}</div>
                <div className="model-card-variant">{m.variant}</div>
                <div className="model-card-price">{fmt(m.basePrice)}</div>
                <div className="model-card-desc">{m.description}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* CONFIGURATOR */}
      <section id="configure" className="configurator-section">
        <div className="section-header">
          <p className="section-eyebrow">Personalise</p>
          <h2 className="section-title">Configure Your {config.model?.name || 'Car'}</h2>
        </div>

        <div className="steps-bar">
          {STEPS.map((s, i) => (
            <button key={s} className={`step-tab ${step === i ? 'active' : ''} ${step > i ? 'done' : ''}`}
              onClick={() => setStep(i)}>{s}</button>
          ))}
        </div>

        <div className="configurator-layout">
          <div className="config-panel">
            {/* STEP 0: MODEL */}
            {step === 0 && (
              <div>
                <h2 className="panel-title">Select Model</h2>
                <p className="panel-subtitle">Pick the base vehicle for your configuration</p>
                <div className="option-list">
                  {data?.models?.map(m => (
                    <div key={m.id} className={`option-item ${config.model?.id === m.id ? 'selected' : ''}`}
                      onClick={() => setConfig(c => ({ ...c, model: m }))}>
                      <div className="option-radio"/>
                      <div className="option-info">
                        <div className="option-name">{m.name} — {m.variant}</div>
                        <div className="option-desc">{m.description}</div>
                        <div className="option-meta">{m.segment}</div>
                      </div>
                      <div className="option-price">{fmt(m.basePrice)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 1: COLOR */}
            {step === 1 && (
              <div>
                <h2 className="panel-title">Exterior Color</h2>
                <p className="panel-subtitle">Select the perfect finish for your vehicle</p>
                <div className="color-palette">
                  {data?.colors?.map(c => (
                    <div key={c.id} className={`color-chip ${config.color?.id === c.id ? 'selected' : ''}`}
                      onClick={() => setConfig(cfg => ({ ...cfg, color: c }))}>
                      <div className="color-dot" style={{ background: c.hexCode }}/>
                      <div className="color-chip-name">{c.name}</div>
                      <div className="color-chip-finish">{c.finish}</div>
                      <div className="color-chip-price">{c.price > 0 ? fmt(c.price) : 'Included'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: LIGHTS */}
            {step === 2 && (
              <div>
                <h2 className="panel-title">Lighting Package</h2>
                <p className="panel-subtitle">Choose your headlamp technology</p>
                <div className="option-list">
                  {data?.lights?.map(l => (
                    <div key={l.id} className={`option-item ${config.light?.id === l.id ? 'selected' : ''}`}
                      onClick={() => setConfig(c => ({ ...c, light: l }))}>
                      <div className="option-radio"/>
                      <div className="option-info">
                        <div className="option-name">{l.name}</div>
                        <div className="option-desc">{l.description}</div>
                      </div>
                      <div className="option-price">{l.price > 0 ? fmt(l.price) : 'Standard'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3: MIRRORS */}
            {step === 3 && (
              <div>
                <h2 className="panel-title">Mirror Configuration</h2>
                <p className="panel-subtitle">Select your ORVM type and features</p>
                <div className="option-list">
                  {data?.mirrors?.map(m => (
                    <div key={m.id} className={`option-item ${config.mirror?.id === m.id ? 'selected' : ''}`}
                      onClick={() => setConfig(c => ({ ...c, mirror: m }))}>
                      <div className="option-radio"/>
                      <div className="option-info">
                        <div className="option-name">{m.name}</div>
                        <div className="option-desc">{m.description}</div>
                      </div>
                      <div className="option-price">{m.price > 0 ? fmt(m.price) : 'Standard'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 4: TYRES */}
            {step === 4 && (
              <div>
                <h2 className="panel-title">Tyre Selection</h2>
                <p className="panel-subtitle">Choose the right tyres for your driving needs</p>
                <div className="option-list">
                  {data?.tyres?.map(t => (
                    <div key={t.id} className={`option-item ${config.tyre?.id === t.id ? 'selected' : ''}`}
                      onClick={() => setConfig(c => ({ ...c, tyre: t }))}>
                      <div className="option-radio"/>
                      <div className="option-info">
                        <div className="option-name">{t.name}</div>
                        <div className="option-desc">{t.description}</div>
                        <div className="option-meta">{t.size} · {t.brand}</div>
                      </div>
                      <div className="option-price">{t.price > 0 ? fmt(t.price) : 'Standard'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 5: INTERIOR FEATURES */}
            {step === 5 && (
              <div>
                <h2 className="panel-title">Interior & Features</h2>
                <p className="panel-subtitle">Personalise comfort, safety and convenience</p>
                <div className="features-categories">
                  {Object.entries(groupedFeatures).map(([cat, feats]) => (
                    <div key={cat}>
                      <div className="feature-category-title">{cat}</div>
                      <div className="features-grid">
                        {feats.map(f => (
                          <div key={f.id} className={`feature-chip ${config.features.find(x => x.id === f.id) ? 'selected' : ''}`}
                            onClick={() => toggle('features', f)}>
                            <div className="feature-check">✓</div>
                            <div className="feature-chip-info">
                              <div className="feature-chip-name">{f.name}</div>
                              <div className="feature-chip-price">+{fmt(f.price)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 6: LOCATION */}
            {step === 6 && (
              <div>
                <h2 className="panel-title">Your City</h2>
                <p className="panel-subtitle">On-road price varies by city due to RTO charges and taxes</p>
                <div className="location-select-wrap">
                  <select className="location-select"
                    value={config.location?.id || ''}
                    onChange={e => {
                      const loc = data.locations.find(l => l.id === parseInt(e.target.value))
                      setConfig(c => ({ ...c, location: loc }))
                    }}>
                    {data?.locations?.map(l => (
                      <option key={l.id} value={l.id}>{l.city}, {l.state}</option>
                    ))}
                  </select>
                </div>
                {config.location && (
                  <div className="location-info-cards">
                    <div className="loc-info-card">
                      <div className="loc-info-label">GST Rate</div>
                      <div className="loc-info-value">{config.location.taxRate}%</div>
                    </div>
                    <div className="loc-info-card">
                      <div className="loc-info-label">RTO Charge</div>
                      <div className="loc-info-value">{fmt(config.location.rtoCharge)}</div>
                    </div>
                    <div className="loc-info-card">
                      <div className="loc-info-label">Insurance</div>
                      <div className="loc-info-value">{config.location.insurancePct}%</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* NAVIGATION */}
            <div className="panel-nav">
              {step > 0
                ? <button className="btn-nav-back" onClick={() => setStep(s => s - 1)}>← Previous</button>
                : <span/>
              }
              {step < STEPS.length - 1
                ? <button className="btn-nav-next" onClick={() => setStep(s => s + 1)}>Next →</button>
                : <button className="btn-nav-next" onClick={() => setShowCheckout(true)} disabled={!quote}>
                    Book Now →
                  </button>
              }
            </div>
          </div>

          {/* PRICE PANEL */}
          <aside>
            <div className="price-panel">
              <div className="price-panel-title">Your Configuration</div>
              <div className="price-model-name">{config.model?.name || '—'}</div>
              <div className="price-model-variant">{config.model?.variant || 'Select a model'} · {config.location?.city || 'Select city'}</div>

              {quoting
                ? <p className="price-calculating">Calculating…</p>
                : quote ? (
                  <div>
                    <div className="price-rows">
                      <div className="price-row">
                        <span className="label">Base Price</span>
                        <span className="value">{fmt(quote.basePrice)}</span>
                      </div>
                      {quote.colorPrice > 0 && <div className="price-row">
                        <span className="label">Colour: {config.color?.name}</span>
                        <span className="value">+{fmt(quote.colorPrice)}</span>
                      </div>}
                      {quote.lightPrice > 0 && <div className="price-row">
                        <span className="label">Lighting</span>
                        <span className="value">+{fmt(quote.lightPrice)}</span>
                      </div>}
                      {quote.mirrorPrice > 0 && <div className="price-row">
                        <span className="label">Mirrors</span>
                        <span className="value">+{fmt(quote.mirrorPrice)}</span>
                      </div>}
                      {quote.tyrePrice > 0 && <div className="price-row">
                        <span className="label">Tyres</span>
                        <span className="value">+{fmt(quote.tyrePrice)}</span>
                      </div>}
                      {quote.featuresPrice > 0 && <div className="price-row highlight">
                        <span className="label">Interior Features ({config.features.length})</span>
                        <span className="value">+{fmt(quote.featuresPrice)}</span>
                      </div>}
                      <hr className="price-divider"/>
                      <div className="price-row highlight">
                        <span className="label">Ex-Showroom</span>
                        <span className="value">{fmt(quote.subtotalBeforeTax)}</span>
                      </div>
                      <div className="price-row">
                        <span className="label">GST ({quote.taxRate}%)</span>
                        <span className="value">+{fmt(quote.taxAmount)}</span>
                      </div>
                      <div className="price-row">
                        <span className="label">RTO — {config.location?.city}</span>
                        <span className="value">+{fmt(quote.rtoCharge)}</span>
                      </div>
                      <div className="price-row">
                        <span className="label">Insurance</span>
                        <span className="value">+{fmt(quote.insuranceAmount)}</span>
                      </div>
                    </div>
                    <div className="price-total-block">
                      <div className="price-total-label">On-Road Price</div>
                      <div className="price-total-value">{fmt(quote.totalOnRoadPrice)}</div>
                      <div className="price-total-sub">All-inclusive · {config.location?.city}, {config.location?.state}</div>
                    </div>
                  </div>
                ) : (
                  <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', marginTop: '20px' }}>
                    Complete your configuration to see pricing.
                  </p>
                )
              }
              <button className="btn-get-quote" disabled={!quote || quoting}
                onClick={() => setShowCheckout(true)}>
                Book Test Drive / Order
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* CHECKOUT MODAL */}
      {showCheckout && <CheckoutModal
        config={config} quote={quote}
        onClose={() => setShowCheckout(false)}
        onSuccess={(conf) => { setShowCheckout(false); setConfirmation(conf) }}
      />}

      {/* CONFIRMATION */}
      {confirmation && <ConfirmationScreen data={confirmation} onReset={() => {
        setConfirmation(null); setStep(0)
        setConfig(c => ({ ...c, features: [] }))
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}/>}
    </div>
  )
}

function CheckoutModal({ config, quote, onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState(null)

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.email.includes('@')) e.email = 'Valid email required'
    if (!form.phone.trim()) e.phone = 'Required'
    return e
  }

  const handleSubmit = async () => {
    const e = validate(); if (Object.keys(e).length) { setErrors(e); return }
    setSubmitting(true); setApiError(null)
    try {
      const result = await api.createOrder({
        customerName: form.name, customerEmail: form.email, customerPhone: form.phone,
        modelId: config.model.id, colorId: config.color.id,
        lightTypeId: config.light.id, mirrorTypeId: config.mirror.id,
        tyreTypeId: config.tyre.id, featureIds: config.features.map(f => f.id),
        locationId: config.location.id
      })
      onSuccess({ ...result, form, quote, config })
    } catch (err) {
      setApiError(err.message); setSubmitting(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Complete Your Order</h2>
            <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>
              {config.model?.name} {config.model?.variant} · {config.location?.city}
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="order-summary-mini">
            <div className="order-summary-mini-row"><span>Model</span><span>{config.model?.name} {config.model?.variant}</span></div>
            <div className="order-summary-mini-row"><span>Colour</span><span>{config.color?.name}</span></div>
            <div className="order-summary-mini-row"><span>Lighting</span><span>{config.light?.name}</span></div>
            <div className="order-summary-mini-row"><span>Mirrors</span><span>{config.mirror?.name}</span></div>
            <div className="order-summary-mini-row"><span>Tyres</span><span>{config.tyre?.name}</span></div>
            <div className="order-summary-mini-row"><span>Features</span><span>{config.features.length} selected</span></div>
            <div className="order-summary-mini-row"><span>City</span><span>{config.location?.city}</span></div>
            <div className="order-summary-mini-total"><span>On-Road Total</span><span>{quote ? `₹${Number(quote.totalOnRoadPrice).toLocaleString('en-IN')}` : '…'}</span></div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Your Details</div>
            <div className="form-grid">
              {[['name','Full Name','text'],['email','Email Address','email'],['phone','Phone Number','tel']].map(([key, label, type]) => (
                <div key={key} className={`form-field ${key === 'email' ? '' : ''}`}>
                  <label className="form-label">{label}</label>
                  <input type={type} className={`form-input ${errors[key] ? 'error' : ''}`}
                    value={form[key]}
                    onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(er => ({ ...er, [key]: null })) }}
                    placeholder={label}
                  />
                  {errors[key] && <span className="form-error">{errors[key]}</span>}
                </div>
              ))}
            </div>
          </div>

          {apiError && <div style={{ background: '#fff0f0', border: '1px solid #c0392b', borderRadius: '4px', padding: '12px 16px', color: '#c0392b', marginBottom: '16px', fontSize: '13px' }}>{apiError}</div>}

          <button className="btn-submit" disabled={submitting} onClick={handleSubmit}>
            {submitting ? 'Placing Order…' : 'Place Order →'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ConfirmationScreen({ data, onReset }) {
  return (
    <div className="confirm-overlay">
      <div className="confirm-modal">
        <div className="confirm-check">✓</div>
        <h1 className="confirm-title">Order Placed!</h1>
        <p className="confirm-subtitle">Your dream car configuration has been received. Our team will contact you shortly.</p>
        <div className="confirm-order-id">Order Reference</div>
        <div className="confirm-order-num">{data.orderId}</div>
        <div className="confirm-detail-grid">
          <div className="confirm-detail-cell">
            <div className="confirm-detail-label">Customer</div>
            <div className="confirm-detail-value">{data.form.name}</div>
          </div>
          <div className="confirm-detail-cell">
            <div className="confirm-detail-label">Email</div>
            <div className="confirm-detail-value">{data.form.email}</div>
          </div>
          <div className="confirm-detail-cell">
            <div className="confirm-detail-label">Vehicle</div>
            <div className="confirm-detail-value">{data.config.model?.name} {data.config.model?.variant}</div>
          </div>
          <div className="confirm-detail-cell">
            <div className="confirm-detail-label">City</div>
            <div className="confirm-detail-value">{data.config.location?.city}</div>
          </div>
          <div className="confirm-detail-cell" style={{ gridColumn: '1/-1' }}>
            <div className="confirm-detail-label">On-Road Price</div>
            <div className="confirm-detail-value" style={{ fontSize: '22px', color: '#e8b84b' }}>
              ₹{Number(data.totalPrice).toLocaleString('en-IN')}
            </div>
          </div>
        </div>
        <button className="btn-start-over" onClick={onReset}>Configure Another Vehicle</button>
      </div>
    </div>
  )
}
