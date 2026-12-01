import React, { useEffect, useRef, useState } from 'react'
import './ContactMain.css'

/* ------------------------------------------------------------------ */
/*  Business details – edit these to match Famous Power                */
/* ------------------------------------------------------------------ */

const PHONE_DISPLAY = '+91 7327092477'
const PHONE_LINK = 'tel:+917327092477'
const EMAIL = 'support@famouspower.com'
const ADDRESS_LINES = 'Sahid Nagar, Bhubaneswar, Odisha – 751007, India'
const MAP_QUERY = 'Sahid Nagar, Bhubaneswar, Odisha'

// Free Google Maps embed – no API key needed
const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&t=&z=15&ie=UTF8&iwloc=&output=embed`
const MAP_OPEN_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`

// Set this to your backend / form service URL (it receives a JSON POST).
// While it is empty, the form simulates a successful send so you can test the UI.
const CONTACT_ENDPOINT = ''

const SUBJECTS = [
  'Get a Free Quote',
  'Solar Panel Installation',
  'Battery Storage',
  'EV Chargers',
  'Solar Maintenance',
  'Other Enquiry',
]

const MESSAGE_MAX = 500

const INITIAL_VALUES = { name: '', phone: '', email: '', subject: '', message: '' }

/* ------------------------------------------------------------------ */
/*  Validation                                                         */
/* ------------------------------------------------------------------ */

const validateField = (name, value) => {
  const v = value.trim()
  switch (name) {
    case 'name':
      if (!v) return 'Please enter your full name.'
      if (v.length < 2) return 'Name looks too short.'
      return ''
    case 'phone':
      if (!v) return 'Please enter your phone number.'
      if (!/^[6-9]\d{9}$/.test(v)) return 'Enter a valid 10-digit mobile number.'
      return ''
    case 'email':
      if (!v) return 'Please enter your email address.'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email address.'
      return ''
    case 'subject':
      return v ? '' : 'Please choose a subject.'
    case 'message':
      if (!v) return 'Please write your message.'
      if (v.length < 10) return 'Message should be at least 10 characters.'
      return ''
    default:
      return ''
  }
}

const validateAll = (values) =>
  Object.keys(values).reduce((acc, key) => {
    const err = validateField(key, values[key])
    return err ? { ...acc, [key]: err } : acc
  }, {})

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */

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
    case 'user':
      return (
        <svg {...c}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7" />
        </svg>
      )
    case 'phone':
      return (
        <svg {...c}>
          <path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
        </svg>
      )
    case 'mail':
      return (
        <svg {...c}>
          <rect x="3" y="5" width="18" height="14" rx="2.500" />
          <path d="M3.500 7l8.500 6 8.500-6" />
        </svg>
      )
    case 'list':
      return (
        <svg {...c}>
          <path d="M9 6h12M9 12h12M9 18h12" />
          <path d="M4 6h.01M4 12h.01M4 18h.01" strokeWidth="2.600" />
        </svg>
      )
    case 'message':
      return (
        <svg {...c}>
          <path d="M21 12a8 8 0 0 1-11.800 7L4 20.500l1.500-4.800A8 8 0 1 1 21 12z" />
          <path d="M8.500 12h.01M12 12h.01M15.500 12h.01" strokeWidth="2.400" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...c}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      )
    case 'pin':
      return (
        <svg {...c}>
          <path d="M12 22s7-6.300 7-12a7 7 0 1 0-14 0c0 5.700 7 12 7 12z" />
          <circle cx="12" cy="10" r="2.500" />
        </svg>
      )
    case 'send':
      return (
        <svg {...c}>
          <path d="M21 3L3 10.500l7 3 3 7L21 3z" />
          <path d="M10 13.500L21 3" />
        </svg>
      )
    case 'map':
      return (
        <svg {...c}>
          <path d="M9 4L3 6.500v13L9 17l6 3 6-2.500v-13L15 7 9 4z" />
          <path d="M9 4v13M15 7v13" />
        </svg>
      )
    case 'external':
      return (
        <svg {...c} strokeWidth={2.200}>
          <path d="M7 17L17 7M9 7h8v8" />
        </svg>
      )
    case 'check':
      return (
        <svg {...c} strokeWidth={2.600}>
          <path d="M5 12.500l4.500 4.500L19 7.500" />
        </svg>
      )
    default:
      return null
  }
}

const Leaf = ({ className }) => (
  <svg className={className} viewBox="0 0 60 80" aria-hidden="true">
    <defs>
      <linearGradient id="ContactMainLeafGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8be063" />
        <stop offset="1" stopColor="#2e9e3f" />
      </linearGradient>
    </defs>
    <path d="M30 2C52 20 58 48 30 78 2 48 8 20 30 2z" fill="url(#ContactMainLeafGradient)" />
    <path d="M30 10v62" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.500" />
  </svg>
)

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const ContactMain = () => {
  const sectionRef = useRef(null)
  const [visible, setVisible] = useState(false)
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | success | error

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
      { threshold: 0.1 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const handleChange = (e) => {
    const { name } = e.target
    let { value } = e.target
    if (name === 'phone') value = value.replace(/\D/g, '').slice(0, 10)
    if (name === 'message') value = value.slice(0, MESSAGE_MAX)

    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
    if (status === 'success' || status === 'error') setStatus('idle')
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    const err = validateField(name, value)
    setErrors((prev) => ({ ...prev, [name]: err }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validateAll(values)
    setErrors(found)

    if (Object.keys(found).length) {
      const first = Object.keys(found)[0]
      const el = document.getElementById(`ContactMain-${first}`)
      if (el) el.focus()
      return
    }

    setStatus('sending')
    try {
      if (CONTACT_ENDPOINT) {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...values, source: 'Famous Power website' }),
        })
        if (!res.ok) throw new Error('Request failed')
      } else {
        await new Promise((resolve) => setTimeout(resolve, 900))
      }
      setStatus('success')
      setValues(INITIAL_VALUES)
      setErrors({})
    } catch (err) {
      setStatus('error')
    }
  }

  const fieldClass = (name) =>
    `ContactMain-control-wrap ${errors[name] ? 'ContactMain-control-wrap-error' : ''}`

  const contacts = [
    {
      icon: 'phone',
      title: 'Call Us',
      content: (
        <a className="ContactMain-info-link ContactMain-info-strong" href={PHONE_LINK}>
          {PHONE_DISPLAY}
        </a>
      ),
    },
    {
      icon: 'mail',
      title: 'Email Us',
      content: (
        <a className="ContactMain-info-link ContactMain-info-strong" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
      ),
    },
    {
      icon: 'pin',
      title: 'Our Office',
      content: (
        <a className="ContactMain-info-link" href={MAP_OPEN_URL} target="_blank" rel="noopener noreferrer">
          Famous Power, {ADDRESS_LINES}
        </a>
      ),
    },
    {
      icon: 'clock',
      title: 'Office Hours',
      content: (
        <span className="ContactMain-info-text">
          Mon – Sat: 9:00 AM – 6:00 PM
          <br />
          Sunday: Closed
        </span>
      ),
    },
  ]

  return (
    <section
      ref={sectionRef}
      className={`ContactMain ${visible ? 'ContactMain-visible' : ''}`}
      aria-labelledby="ContactMain-heading"
    >
      <Leaf className="ContactMain-leaf ContactMain-leaf-left" />
      <Leaf className="ContactMain-leaf ContactMain-leaf-right" />
      <span className="ContactMain-glow ContactMain-glow-one" aria-hidden="true" />
      <span className="ContactMain-glow ContactMain-glow-two" aria-hidden="true" />

      <div className="ContactMain-container">
        <div className="ContactMain-top">
          {/* ---------------- Left: contact info ---------------- */}
          <div className="ContactMain-info">
            <h2 id="ContactMain-heading" className="ContactMain-title">
              Let&rsquo;s <span className="ContactMain-title-accent">Connect</span>
            </h2>
            <p className="ContactMain-text">
              We&rsquo;re here to help you with solar solutions, project consultations, quotes,
              and support. Reach out to Famous Power through any of the following channels.
            </p>

            <ul className="ContactMain-info-list">
              {contacts.map((item, index) => (
                <li
                  key={item.title}
                  className="ContactMain-info-item"
                  style={{ '--ContactMain-delay': `${0.3 + index * 0.1}s` }}
                >
                  <span className="ContactMain-info-icon">
                    <Icon name={item.icon} />
                  </span>
                  <div className="ContactMain-info-body">
                    <h3 className="ContactMain-info-title">{item.title}</h3>
                    {item.content}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* ---------------- Right: form card ---------------- */}
          <div className="ContactMain-card">
            <div className="ContactMain-card-head">
              <span className="ContactMain-card-icon">
                <Icon name="mail" />
              </span>
              <div className="ContactMain-card-head-text">
                <h3 className="ContactMain-card-title">
                  Send Us a <span className="ContactMain-title-accent">Message</span>
                </h3>
                <p className="ContactMain-card-subtitle">
                  Fill out the form below and our team will get back to you shortly.
                </p>
              </div>
            </div>

            <form className="ContactMain-form" onSubmit={handleSubmit} noValidate>
              <div className="ContactMain-field">
                <label className="ContactMain-label" htmlFor="ContactMain-name">
                  Full Name <span className="ContactMain-required">*</span>
                </label>
                <div className={fieldClass('name')}>
                  <span className="ContactMain-control-icon"><Icon name="user" /></span>
                  <input
                    id="ContactMain-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your name"
                    className="ContactMain-control"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.name)}
                  />
                </div>
                {errors.name && <p className="ContactMain-error" role="alert">{errors.name}</p>}
              </div>

              <div className="ContactMain-field">
                <label className="ContactMain-label" htmlFor="ContactMain-phone">
                  Phone Number <span className="ContactMain-required">*</span>
                </label>
                <div className={fieldClass('phone')}>
                  <span className="ContactMain-control-icon"><Icon name="phone" /></span>
                  <input
                    id="ContactMain-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="Enter your phone number"
                    className="ContactMain-control"
                    value={values.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.phone)}
                  />
                </div>
                {errors.phone && <p className="ContactMain-error" role="alert">{errors.phone}</p>}
              </div>

              <div className="ContactMain-field">
                <label className="ContactMain-label" htmlFor="ContactMain-email">
                  Email Address <span className="ContactMain-required">*</span>
                </label>
                <div className={fieldClass('email')}>
                  <span className="ContactMain-control-icon"><Icon name="mail" /></span>
                  <input
                    id="ContactMain-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email address"
                    className="ContactMain-control"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.email)}
                  />
                </div>
                {errors.email && <p className="ContactMain-error" role="alert">{errors.email}</p>}
              </div>

              <div className="ContactMain-field">
                <label className="ContactMain-label" htmlFor="ContactMain-subject">
                  Subject <span className="ContactMain-required">*</span>
                </label>
                <div className={fieldClass('subject')}>
                  <span className="ContactMain-control-icon"><Icon name="list" /></span>
                  <select
                    id="ContactMain-subject"
                    name="subject"
                    className="ContactMain-control ContactMain-select"
                    value={values.subject}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.subject)}
                  >
                    <option value="">Select a subject</option>
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                {errors.subject && <p className="ContactMain-error" role="alert">{errors.subject}</p>}
              </div>

              <div className="ContactMain-field ContactMain-field-full">
                <label className="ContactMain-label" htmlFor="ContactMain-message">
                  Your Message <span className="ContactMain-required">*</span>
                </label>
                <div className={`${fieldClass('message')} ContactMain-control-wrap-area`}>
                  <span className="ContactMain-control-icon ContactMain-control-icon-top">
                    <Icon name="message" />
                  </span>
                  <textarea
                    id="ContactMain-message"
                    name="message"
                    rows={4}
                    placeholder="Write your message here..."
                    className="ContactMain-control ContactMain-textarea"
                    value={values.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.message)}
                  />
                </div>
                <div className="ContactMain-meta">
                  {errors.message ? (
                    <p className="ContactMain-error" role="alert">{errors.message}</p>
                  ) : (
                    <span />
                  )}
                  <span className="ContactMain-counter">
                    {values.message.length}/{MESSAGE_MAX}
                  </span>
                </div>
              </div>

              <div className="ContactMain-field-full ContactMain-submit-row">
                <button
                  type="submit"
                  className="ContactMain-button"
                  disabled={status === 'sending'}
                >
                  {status === 'sending' ? (
                    <>
                      <span className="ContactMain-spinner" aria-hidden="true" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <span className="ContactMain-button-icon"><Icon name="send" /></span>
                      Send Message
                    </>
                  )}
                </button>

                <div className="ContactMain-status" aria-live="polite">
                  {status === 'success' && (
                    <p className="ContactMain-status-box ContactMain-status-success">
                      <span className="ContactMain-status-icon"><Icon name="check" /></span>
                      Thank you! Your message has reached Famous Power. We will contact you shortly.
                    </p>
                  )}
                  {status === 'error' && (
                    <p className="ContactMain-status-box ContactMain-status-error">
                      Something went wrong while sending. Please try again or call us on{' '}
                      <a href={PHONE_LINK}>{PHONE_DISPLAY}</a>.
                    </p>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* ---------------- Map ---------------- */}
        <div className="ContactMain-map">
          <div className="ContactMain-map-frame">
            <iframe
              className="ContactMain-map-iframe"
              title="Famous Power office location – Sahid Nagar, Bhubaneswar"
              src={MAP_EMBED_URL}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
            <span className="ContactMain-map-chip">
              <span className="ContactMain-map-chip-dot" aria-hidden="true" />
              Famous Power · Sahid Nagar
            </span>
          </div>

          <div className="ContactMain-map-panel">
            <span className="ContactMain-map-panel-icon">
              <Icon name="pin" />
            </span>
            <h3 className="ContactMain-map-title">Find Us on Map</h3>
            <p className="ContactMain-map-text">
              Visit our office for a free consultation and explore the best solar solutions for
              your needs.
            </p>
            <a
              className="ContactMain-map-button"
              href={MAP_OPEN_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="map" />
              View on Google Maps
              <span className="ContactMain-map-button-arrow"><Icon name="external" /></span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContactMain