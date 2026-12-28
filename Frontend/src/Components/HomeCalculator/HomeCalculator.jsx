import React, { useEffect, useRef, useState } from 'react'
import './HomeCalculator.css'

// Background image – adjust the path if your assets folder is elsewhere
import bgImage from '../../assets/homecalculator.png'

/* ------------------------------------------------------------------ */
/*  Calculator data & logic                                            */
/* ------------------------------------------------------------------ */

// Average electricity tariff (₹ per unit) by property type
const PROPERTY_TYPES = [
  { value: 'residential', label: 'Residential', rate: 7 },
  { value: 'commercial', label: 'Commercial', rate: 9 },
  { value: 'industrial', label: 'Industrial', rate: 8.5 },
  { value: 'agricultural', label: 'Agricultural', rate: 5 },
]

// Typical household size → midpoint used to set a minimum system size
const PERSONS = [
  { value: '1-2', label: '1 – 2 Persons', mid: 1.5 },
  { value: '3', label: '3 Persons', mid: 3 },
  { value: '4-5', label: '4 – 5 Persons', mid: 4.5 },
  { value: '6-8', label: '6 – 8 Persons', mid: 7 },
  { value: '9+', label: '9+ Persons', mid: 10 },
]

// Units (kWh) generated per kW of solar per month, by city
const CITIES = [
  { value: 'Bhubaneswar, Odisha', yield: 120 },
  { value: 'Cuttack, Odisha', yield: 120 },
  { value: 'Puri, Odisha', yield: 122 },
  { value: 'Rourkela, Odisha', yield: 118 },
  { value: 'Sambalpur, Odisha', yield: 119 },
  { value: 'Berhampur, Odisha', yield: 121 },
  { value: 'Kolkata, West Bengal', yield: 112 },
  { value: 'Visakhapatnam, Andhra Pradesh', yield: 124 },
  { value: 'Hyderabad, Telangana', yield: 126 },
  { value: 'Bengaluru, Karnataka', yield: 122 },
  { value: 'Chennai, Tamil Nadu', yield: 124 },
  { value: 'Mumbai, Maharashtra', yield: 115 },
  { value: 'Pune, Maharashtra', yield: 123 },
  { value: 'Ahmedabad, Gujarat', yield: 130 },
  { value: 'Jaipur, Rajasthan', yield: 132 },
  { value: 'Delhi NCR', yield: 118 },
  { value: 'Other City', yield: 120 },
]

// Official PM Surya Ghar: Muft Bijli Yojana (MNRE, Govt. of India) residential benchmark
const COST_PER_KW_LOW = 50000
const COST_PER_KW_HIGH = 60000
const ROOF_AREA_PER_KW = 100 // sq.ft per kW (MNRE standard guideline)
const CO2_KG_PER_UNIT = 0.82 // CEA India grid emission factor (kg CO2 / kWh)
const MIN_BILL = 300
const MAX_BILL = 1000000

const roundTo = (n, step) => Math.round(n / step) * step

// Govt. of India PM Surya Ghar central subsidy rules (Residential only)
const getGovtSubsidy = (property, sizeKw) => {
  if (property !== 'residential') return 0
  if (sizeKw <= 1) return 30000
  if (sizeKw <= 2) return Math.round(sizeKw * 30000)
  // Capped at ₹78,000 for 3 kW and above
  return Math.min(78000, Math.round(60000 + (sizeKw - 2) * 18000))
}

const calculateSolar = ({ property, bill, persons, city }) => {
  const type = PROPERTY_TYPES.find((p) => p.value === property) || PROPERTY_TYPES[0]
  const household = PERSONS.find((p) => p.value === persons) || PERSONS[2]
  const place = CITIES.find((c) => c.value === city) || CITIES[0]

  const monthlyUnits = bill / type.rate
  const sizeFromBill = monthlyUnits / place.yield
  const sizeFromHome = property === 'residential' ? household.mid * 0.45 : 0
  // Standard MNRE integer/half-kW recommendation
  const size = Math.max(1, Math.min(50, Math.ceil(Math.max(sizeFromBill, sizeFromHome) * 2) / 2))

  const costLow = roundTo(size * COST_PER_KW_LOW, 1000)
  const costHigh = roundTo(size * COST_PER_KW_HIGH, 1000)
  const avgGrossCost = (costLow + costHigh) / 2

  const subsidy = getGovtSubsidy(property, size)
  const netCostLow = Math.max(0, costLow - subsidy)
  const netCostHigh = Math.max(0, costHigh - subsidy)
  const avgNetCost = Math.max(0, avgGrossCost - subsidy)

  const roofArea = Math.round(size * ROOF_AREA_PER_KW)
  const monthlyGeneration = Math.round(size * place.yield)
  const monthlySavings = roundTo(Math.min(monthlyGeneration * type.rate, bill * 0.95), 50)
  const annualSavings = monthlySavings * 12
  const co2Tons = (monthlyGeneration * 12 * CO2_KG_PER_UNIT) / 1000
  const paybackYears = annualSavings > 0 ? avgNetCost / annualSavings : 0

  return {
    size,
    costLow,
    costHigh,
    subsidy,
    netCostLow,
    netCostHigh,
    roofArea,
    monthlyGeneration,
    monthlySavings,
    co2Tons,
    paybackYears,
    annualSavings,
  }
}

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */

const AnimatedNumber = ({ value, decimals = 0 }) => {
  const [display, setDisplay] = useState(value)
  const current = useRef(value)

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduce || current.current === value) {
      current.current = value
      setDisplay(value)
      return undefined
    }

    const from = current.current
    const start = performance.now()
    const duration = 900
    let raf

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      const next = from + (value - from) * eased
      current.current = next
      setDisplay(next)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])

  return (
    <>
      {display.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
    </>
  )
}

const Icon = ({ name }) => {
  const c = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  switch (name) {
    case 'calc':
      return (
        <svg {...c}>
          <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
          <rect x="8" y="5.5" width="8" height="3.5" rx="0.8" />
          <path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01" strokeWidth="2.4" />
        </svg>
      )
    case 'panel':
      return (
        <svg {...c}>
          <path d="M4 6h16l2 9H2l2-9z" />
          <path d="M9.3 6l-.8 9M14.7 6l.8 9M3 10.5h18" />
          <path d="M12 15v4.5M8 19.5h8" />
        </svg>
      )
    case 'home':
      return (
        <svg {...c}>
          <path d="M3 11l9-8 9 8" />
          <path d="M5 10v10h14V10" />
          <path d="M10 20v-5h4v5" />
        </svg>
      )
    case 'bolt':
      return (
        <svg {...c}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      )
    case 'users':
      return (
        <svg {...c}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M17 14c2.5 0 4.5 2 4.5 4.5" />
        </svg>
      )
    case 'pin':
      return (
        <svg {...c}>
          <path d="M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      )
    case 'leaf':
      return (
        <svg {...c}>
          <path d="M5 19C3 11 8 4 20 4c0 11-5 16-13 15" />
          <path d="M5 19c3-5 6-8 11-10" />
        </svg>
      )
    case 'hand':
      return (
        <svg {...c}>
          <circle cx="12" cy="6" r="3.5" />
          <path d="M3 15l4-1.5 4.5 1.2c1 .3 1 1.6 0 1.8L9 17.2" />
          <path d="M11 17l6.5-2.4c1-.4 2 .7 1.4 1.6L16 20.6c-.4.6-1 .9-1.7.9H8" />
        </svg>
      )
    case 'sprout':
      return (
        <svg {...c}>
          <path d="M12 21v-9" />
          <path d="M12 12C12 7 8.5 5 4 5c0 4.5 3 7 8 7z" />
          <path d="M12 14c0-4 3-6.5 8-6.5 0 4.5-3 6.5-8 6.5z" />
        </svg>
      )
    case 'coins':
      return (
        <svg {...c}>
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6v5c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
          <path d="M5 11v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
        </svg>
      )
    case 'bars':
      return (
        <svg {...c}>
          <rect x="3.5" y="14" width="4" height="7" rx="1" />
          <rect x="10" y="9" width="4" height="12" rx="1" />
          <rect x="16.5" y="3" width="4" height="18" rx="1" />
        </svg>
      )
    case 'arrow':
      return (
        <svg {...c} strokeWidth={2.2}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...c}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      )
    default:
      return null
  }
}

const SunPanel = () => (
  <svg className="HomeCalculator-sunpanel" viewBox="0 0 64 64" aria-hidden="true">
    <g className="HomeCalculator-sunpanel-rays" stroke="#f7b500" strokeWidth="2.6" strokeLinecap="round">
      <path d="M50 4v5M60 14h-5M57 7l-3.5 3.5M43 7l3.5 3.5M40 14h5" />
    </g>
    <circle cx="50" cy="14" r="5" fill="#ffd54a" />
    <path d="M6 28h38l5 22H1l5-22z" fill="#e9f8e3" stroke="#1f8a3b" strokeWidth="3" strokeLinejoin="round" />
    <path d="M18 28l-2 22M32 28l2 22M3 39h44" stroke="#1f8a3b" strokeWidth="2.4" />
    <path d="M25 50v8M16 58h18" stroke="#1f8a3b" strokeWidth="3" strokeLinecap="round" />
  </svg>
)

const Leaf = ({ className, id }) => (
  <svg className={className} viewBox="0 0 60 80" aria-hidden="true">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8be063" />
        <stop offset="1" stopColor="#2e9e3f" />
      </linearGradient>
    </defs>
    <path d="M30 2C52 20 58 48 30 78 2 48 8 20 30 2z" fill={`url(#${id})`} />
    <path d="M30 10v62" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
  </svg>
)

const features = [
  { icon: 'leaf', text: 'Reduce Electricity Bills' },
  { icon: 'hand', text: 'Higher Savings' },
  { icon: 'sprout', text: 'Eco-Friendly & Sustainable' },
]

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const HomeCalculator = () => {
  const sectionRef = useRef(null)
  const timerRef = useRef(null)

  const [visible, setVisible] = useState(false)
  const [form, setForm] = useState({
    property: 'residential',
    bill: '4000',
    persons: '4-5',
    city: 'Bhubaneswar, Odisha',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(() =>
    calculateSolar({ property: 'residential', bill: 4000, persons: '4-5', city: 'Bhubaneswar, Odisha' })
  )

  useEffect(() => {
    const node = sectionRef.current
    if (!node) return undefined
    if (!('IntersectionObserver' in window)) {
      setVisible(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'bill') {
      setForm((f) => ({ ...f, bill: value.replace(/[^0-9]/g, '').slice(0, 7) }))
    } else {
      setForm((f) => ({ ...f, [name]: value }))
    }
    if (error) setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const bill = Number(form.bill)

    if (!bill || bill < MIN_BILL) {
      setError(`Please enter a monthly bill of at least ₹${MIN_BILL}.`)
      return
    }
    if (bill > MAX_BILL) {
      setError('Please enter a bill below ₹10,00,000, or contact us for a custom quote.')
      return
    }

    setError('')
    setLoading(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setResult(calculateSolar({ ...form, bill }))
      setLoading(false)
    }, 700)
  }

  const payback = Math.max(1, Math.round(result.paybackYears * 10) / 10)

  const estimates = [
    {
      icon: 'panel',
      label: `Recommended Size (${result.roofArea} sq.ft roof)`,
      value: (
        <>
          <AnimatedNumber value={result.size} decimals={Number.isInteger(result.size) ? 0 : 1} /> kW
        </>
      ),
    },
    {
      icon: 'coins',
      label: result.subsidy > 0 ? 'Gross Cost / PM Surya Ghar Subsidy' : 'Estimated System Cost',
      value: (
        <>
          {result.subsidy > 0 ? (
            <>
              ₹<AnimatedNumber value={result.netCostLow} /> – ₹<AnimatedNumber value={result.netCostHigh} />
              <span style={{ display: 'block', fontSize: 11.5, color: '#15803d', fontWeight: 700, marginTop: 2 }}>
                After ₹<AnimatedNumber value={result.subsidy} /> Govt. Subsidy
              </span>
            </>
          ) : (
            <>
              ₹<AnimatedNumber value={result.costLow} /> – ₹<AnimatedNumber value={result.costHigh} />
            </>
          )}
        </>
      ),
    },
    {
      icon: 'bars',
      label: `Monthly Savings (≈ ${result.monthlyGeneration} units/mo)`,
      value: (
        <>
          ₹<AnimatedNumber value={result.monthlySavings} />
        </>
      ),
    },
    {
      icon: 'leaf',
      label: 'Annual CO₂ Reduction (CEA 0.82 kg/unit)',
      value: (
        <>
          ≈ <AnimatedNumber value={result.co2Tons} decimals={1} /> Tons
        </>
      ),
    },
  ]

  return (
    <section
      ref={sectionRef}
      className={`HomeCalculator ${visible ? 'HomeCalculator-visible' : ''}`}
      style={{ '--HomeCalculator-bg': `url(${bgImage})` }}
      aria-labelledby="HomeCalculator-heading"
    >
      <Leaf className="HomeCalculator-leaf HomeCalculator-leaf-one" id="HomeCalculatorLeafOne" />
      <Leaf className="HomeCalculator-leaf HomeCalculator-leaf-two" id="HomeCalculatorLeafTwo" />

      <div className="HomeCalculator-container">
        {/* ---------------- Left: intro ---------------- */}
        <div className="HomeCalculator-intro">
          <span className="HomeCalculator-badge">
            <span className="HomeCalculator-badge-icon">
              <Icon name="calc" />
            </span>
            Solar Calculator
          </span>

          <h2 id="HomeCalculator-heading" className="HomeCalculator-title">
            Calculate Your
            <span className="HomeCalculator-title-accent">Solar Savings</span>
          </h2>

          <p className="HomeCalculator-text">
            Find out the right solar system size, estimated cost, and how much you can save on
            your electricity bills with Solarex.
          </p>

          <ul className="HomeCalculator-features">
            {features.map((f) => (
              <li key={f.text} className="HomeCalculator-feature">
                <span className="HomeCalculator-feature-icon">
                  <Icon name={f.icon} />
                </span>
                <span className="HomeCalculator-feature-text">{f.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* ---------------- Right: calculator card ---------------- */}
        <div className="HomeCalculator-card">
          <div className="HomeCalculator-card-head">
            <SunPanel />
            <div className="HomeCalculator-card-head-text">
              <h3 className="HomeCalculator-card-title">Solar System Calculator</h3>
              <p className="HomeCalculator-card-subtitle">
                Get an instant estimate for your solar power system.
              </p>
            </div>
          </div>

          <div className="HomeCalculator-card-body">
            <form className="HomeCalculator-form" onSubmit={handleSubmit} noValidate>
              <div className="HomeCalculator-field">
                <label className="HomeCalculator-label" htmlFor="HomeCalculator-property">
                  <span className="HomeCalculator-label-icon"><Icon name="home" /></span>
                  Property Type
                </label>
                <select
                  id="HomeCalculator-property"
                  name="property"
                  className="HomeCalculator-control HomeCalculator-select"
                  value={form.property}
                  onChange={handleChange}
                >
                  {PROPERTY_TYPES.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div className="HomeCalculator-field">
                <label className="HomeCalculator-label" htmlFor="HomeCalculator-bill">
                  <span className="HomeCalculator-label-icon"><Icon name="bolt" /></span>
                  Average Monthly Electricity Bill (₹)
                </label>
                <input
                  id="HomeCalculator-bill"
                  name="bill"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 4000"
                  className={`HomeCalculator-control HomeCalculator-input ${error ? 'HomeCalculator-control-error' : ''}`}
                  value={form.bill}
                  onChange={handleChange}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'HomeCalculator-error' : undefined}
                />
                {error && (
                  <p id="HomeCalculator-error" className="HomeCalculator-error" role="alert">
                    {error}
                  </p>
                )}
              </div>

              <div className="HomeCalculator-field">
                <label className="HomeCalculator-label" htmlFor="HomeCalculator-persons">
                  <span className="HomeCalculator-label-icon"><Icon name="users" /></span>
                  Number of Persons in Home
                </label>
                <select
                  id="HomeCalculator-persons"
                  name="persons"
                  className="HomeCalculator-control HomeCalculator-select"
                  value={form.persons}
                  onChange={handleChange}
                >
                  {PERSONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div className="HomeCalculator-field">
                <label className="HomeCalculator-label" htmlFor="HomeCalculator-city">
                  <span className="HomeCalculator-label-icon"><Icon name="pin" /></span>
                  Your Location (City)
                </label>
                <select
                  id="HomeCalculator-city"
                  name="city"
                  className="HomeCalculator-control HomeCalculator-select"
                  value={form.city}
                  onChange={handleChange}
                >
                  {CITIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.value}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className={`HomeCalculator-button ${loading ? 'HomeCalculator-button-loading' : ''}`}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="HomeCalculator-spinner" aria-hidden="true" />
                    Calculating…
                  </>
                ) : (
                  <>
                    <span className="HomeCalculator-button-icon"><Icon name="calc" /></span>
                    Calculate Savings
                  </>
                )}
              </button>
            </form>

            <div
              className={`HomeCalculator-result ${loading ? 'HomeCalculator-result-loading' : ''}`}
              aria-live="polite"
            >
              <h4 className="HomeCalculator-result-title">Your Solar Estimate</h4>

              <ul className="HomeCalculator-result-list">
                {estimates.map((item) => (
                  <li key={item.label} className="HomeCalculator-result-item">
                    <span className="HomeCalculator-result-icon"><Icon name={item.icon} /></span>
                    <div className="HomeCalculator-result-info">
                      <span className="HomeCalculator-result-label">{item.label}</span>
                      <strong className="HomeCalculator-result-value">{item.value}</strong>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="HomeCalculator-payback">
                <span className="HomeCalculator-payback-icon"><Icon name="clock" /></span>
                <span className="HomeCalculator-payback-text">
                  Pays for itself in about <strong>{payback} years</strong>
                </span>
              </div>
            </div>
          </div>

          <p className="HomeCalculator-note">
            Estimates by Solarex are approximate. Final pricing and subsidy eligibility are
            confirmed after a free site survey.{' '}
            <a className="HomeCalculator-note-link" href="/contact">
              Book a free survey
              <span className="HomeCalculator-note-arrow"><Icon name="arrow" /></span>
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}

export default HomeCalculator