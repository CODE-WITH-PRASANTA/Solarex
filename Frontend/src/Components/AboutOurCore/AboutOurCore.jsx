import React, { useEffect, useRef, useState } from 'react'
import './AboutOurCore.css'

// Right-side image – adjust the path if your assets folder is elsewhere
import coreImage from '../../assets/aboutcore.png'

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */

const ValueIcon = ({ name }) => {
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
    case 'leaf':
      return (
        <svg {...c}>
          <path d="M5 19C3 11 8 4 20 4c0 11-5 16-13 15" />
          <path d="M5 19c3-5 6-8 11-10" />
        </svg>
      )
    case 'handshake':
      return (
        <svg {...c}>
          <path d="m11 17 2 2a1 1 0 1 0 3-3" />
          <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
          <path d="m21 3 1 11h-2" />
          <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
          <path d="M3 4h8" />
        </svg>
      )
    case 'star':
      return (
        <svg {...c} fill="currentColor" strokeWidth={1.2}>
          <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.100 20.500l1.200-6.500L2.500 9.400l6.600-.9L12 2.500z" />
        </svg>
      )
    case 'users':
      return (
        <svg {...c}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6" />
          <circle cx="17" cy="9" r="2.500" />
          <path d="M17 14c2.500 0 4.500 2 4.500 4.500" />
        </svg>
      )
    case 'shield':
      return (
        <svg {...c}>
          <path d="M12 3l8 3v6c0 4.500-3.200 8.200-8 9-4.800-.8-8-4.500-8-9V6l8-3z" />
          <path d="M8.500 12l2.500 2.500L15.500 10" />
        </svg>
      )
    default:
      return null
  }
}

const Leaf = ({ className }) => (
  <svg className={className} viewBox="0 0 60 80" aria-hidden="true">
    <defs>
      <linearGradient id="AboutOurCoreLeafGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8be063" />
        <stop offset="1" stopColor="#2e9e3f" />
      </linearGradient>
    </defs>
    <path d="M30 2C52 20 58 48 30 78 2 48 8 20 30 2z" fill="url(#AboutOurCoreLeafGradient)" />
    <path d="M30 10v62" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.500" />
  </svg>
)

/* ------------------------------------------------------------------ */
/*  Certification marks (stylised placeholders)                        */
/*  Swap each one for the official logo image when you have the files  */
/* ------------------------------------------------------------------ */

const CertMnre = () => (
  <span className="AboutOurCore-cert-mark">
    <svg className="AboutOurCore-cert-svg" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#eef1f4" stroke="#6b7783" strokeWidth="1.500" />
      <path d="M12 28h16M14 28V16M18 28V14M22 28V14M26 28V16M12 15l8-5 8 5z" stroke="#4d5964" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
    <span className="AboutOurCore-cert-label">
      <strong className="AboutOurCore-cert-name">MNRE</strong>
      <span className="AboutOurCore-cert-sub AboutOurCore-cert-sub-green">Approved</span>
    </span>
  </span>
)

const CertIso = () => (
  <span className="AboutOurCore-cert-mark AboutOurCore-cert-mark-stack">
    <svg className="AboutOurCore-cert-svg AboutOurCore-cert-svg-lg" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#1d3f8f" />
      <circle cx="24" cy="24" r="17" fill="none" stroke="#fff" strokeWidth="1.200" strokeDasharray="2 2" />
      <text x="24" y="28" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="Arial, sans-serif">ISO</text>
    </svg>
    <span className="AboutOurCore-cert-sub AboutOurCore-cert-sub-navy">9001:2015</span>
  </span>
)

const CertCe = () => (
  <span className="AboutOurCore-cert-mark">
    <svg className="AboutOurCore-cert-svg AboutOurCore-cert-svg-ce" viewBox="0 0 80 40" aria-hidden="true">
      <text x="40" y="33" textAnchor="middle" fontSize="40" fontWeight="900" fill="#111" fontFamily="Arial Black, Arial, sans-serif" letterSpacing="2">CE</text>
    </svg>
  </span>
)

const CertTuv = () => (
  <span className="AboutOurCore-cert-mark">
    <svg className="AboutOurCore-cert-svg AboutOurCore-cert-svg-lg" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 2l18 10v24L24 46 6 36V12z" fill="#1d3f8f" />
      <path d="M24 6l14 8v20L24 42 10 34V14z" fill="none" stroke="#fff" strokeWidth="1.200" />
      <text x="24" y="22" textAnchor="middle" fontSize="8.500" fontWeight="800" fill="#fff" fontFamily="Arial, sans-serif">TÜV</text>
      <text x="24" y="32" textAnchor="middle" fontSize="8.500" fontWeight="800" fill="#fff" fontFamily="Arial, sans-serif">SÜD</text>
    </svg>
  </span>
)

const CertSwa = () => (
  <span className="AboutOurCore-cert-mark">
    <svg className="AboutOurCore-cert-svg" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="7" fill="#f7a600" />
      <g stroke="#f7a600" strokeWidth="2.500" strokeLinecap="round">
        <path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.700 8.700l3.500 3.500M27.800 27.800l3.500 3.500M31.300 8.700l-3.500 3.500M12.200 27.800l-3.500 3.500" />
      </g>
    </svg>
    <span className="AboutOurCore-cert-label">
      <strong className="AboutOurCore-cert-name">SWA</strong>
      <span className="AboutOurCore-cert-sub AboutOurCore-cert-sub-small">Solar Energy Association of India</span>
    </span>
  </span>
)

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const values = [
  {
    icon: 'leaf',
    title: 'Sustainability',
    text: 'Promoting clean and green energy for a better tomorrow.',
  },
  {
    icon: 'handshake',
    title: 'Trust',
    text: 'Building long-term relationships through transparency and quality.',
  },
  {
    icon: 'star',
    title: 'Excellence',
    text: 'Delivering the highest standards in products and services.',
  },
  {
    icon: 'users',
    title: 'Customer First',
    text: 'Your energy goals are at the heart of everything we do.',
  },
]

const certifications = [
  { id: 'mnre', label: 'MNRE Approved', Mark: CertMnre },
  { id: 'iso', label: 'ISO 9001:2015 certified', Mark: CertIso },
  { id: 'ce', label: 'CE marked products', Mark: CertCe },
  { id: 'tuv', label: 'TÜV SÜD certified', Mark: CertTuv },
  { id: 'swa', label: 'Solar Energy Association of India member', Mark: CertSwa },
]

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const AboutOurCore = () => {
  const sectionRef = useRef(null)
  const [visible, setVisible] = useState(false)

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
      { threshold: 0.12 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className={`AboutOurCore ${visible ? 'AboutOurCore-visible' : ''}`}
      aria-labelledby="AboutOurCore-heading"
    >
      <Leaf className="AboutOurCore-leaf AboutOurCore-leaf-left" />
      <Leaf className="AboutOurCore-leaf AboutOurCore-leaf-right" />
      <span className="AboutOurCore-glow AboutOurCore-glow-one" aria-hidden="true" />
      <span className="AboutOurCore-glow AboutOurCore-glow-two" aria-hidden="true" />

      <div className="AboutOurCore-container">
        {/* ---------------- Core values ---------------- */}
        <div className="AboutOurCore-core">
          <div className="AboutOurCore-core-content">
            <header className="AboutOurCore-header">
              <span className="AboutOurCore-badge">Our Core Values</span>
              <h2 id="AboutOurCore-heading" className="AboutOurCore-title">
                What <span className="AboutOurCore-title-accent">Drives Us</span>
              </h2>
              <p className="AboutOurCore-subtitle">
                Our values guide everything we do at Famous Power, from how we work to how we
                serve our customers.
              </p>
            </header>

            <ul className="AboutOurCore-values">
              {values.map((item, index) => (
                <li
                  key={item.title}
                  className="AboutOurCore-value"
                  style={{ '--AboutOurCore-delay': `${0.35 + index * 0.12}s` }}
                >
                  <span className="AboutOurCore-value-icon">
                    <ValueIcon name={item.icon} />
                  </span>
                  <h3 className="AboutOurCore-value-title">{item.title}</h3>
                  <p className="AboutOurCore-value-text">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>

          <figure className="AboutOurCore-media">
            <div className="AboutOurCore-media-frame">
              <img
                className="AboutOurCore-media-image"
                src={coreImage}
                alt="Famous Power solar technician with solar panels"
                loading="lazy"
              />
            </div>
            <figcaption className="AboutOurCore-media-chip">
              <span className="AboutOurCore-media-chip-icon">
                <ValueIcon name="shield" />
              </span>
              <span className="AboutOurCore-media-chip-text">
                <strong>Famous Power</strong>
                <span>Certified &amp; trained installers</span>
              </span>
            </figcaption>
          </figure>
        </div>

        {/* ---------------- Certifications ---------------- */}
        <div className="AboutOurCore-certs">
          <header className="AboutOurCore-header AboutOurCore-header-certs">
            <span className="AboutOurCore-badge">Our Certifications &amp; Partners</span>
            <h2 className="AboutOurCore-title AboutOurCore-title-certs">
              Trusted &amp; <span className="AboutOurCore-title-accent">Certified</span>
            </h2>
            <p className="AboutOurCore-subtitle">
              Famous Power works with globally recognized brands and holds industry-standard
              certifications to ensure the highest quality and safety.
            </p>
          </header>

          <ul className="AboutOurCore-cert-list">
            {certifications.map(({ id, label, Mark }, index) => (
              <li
                key={id}
                className="AboutOurCore-cert"
                style={{ '--AboutOurCore-delay': `${0.7 + index * 0.1}s` }}
                title={label}
                aria-label={label}
              >
                <Mark />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default AboutOurCore