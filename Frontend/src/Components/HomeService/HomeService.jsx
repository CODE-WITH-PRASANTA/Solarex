import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './HomeService.css'

// Assets
import img1 from '../../assets/homeservice-1.png'
import img2 from '../../assets/homeservice-2.png'
import img3 from '../../assets/Home_solar-consultantIMG3.webp'
import img4 from '../../assets/homeservice-4.png'

const whatsappNumber = '919876543210' // Replace with your actual WhatsApp number
const whatsappMessage = encodeURIComponent(
  'Hello Solarex, I am interested in your solar services. Please share more details.'
)
const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`

const Icon = ({ name }) => {
  const common = {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  switch (name) {
    case 'solar':
      return (
        <svg {...common}>
          <path d="M4 7h16l2 9H2l2-9z" />
          <path d="M9.3 7l-.8 9M14.7 7l.8 9M3 11.5h18" />
          <path d="M12 16v4M8 20h8" />
          <circle cx="12" cy="3" r="0.6" />
        </svg>
      )

    case 'battery':
      return (
        <svg {...common}>
          <rect x="6" y="4" width="12" height="17" rx="2" />
          <path d="M10 2h4v2h-4z" />
          <path d="M12.5 8l-2.5 4h4l-2.5 4" />
        </svg>
      )

    case 'bolt':
      return (
        <svg {...common}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      )

    case 'wrench':
      return (
        <svg {...common}>
          <path d="M14.5 6.5l3 3M3 21l8.5-8.5M15 3a5 5 0 0 0-4.6 6.9L3.5 17a2.1 2.1 0 0 0 3 3l7.1-6.9A5 5 0 0 0 21 9l-3 3-3-1-1-3 3-3z" />
        </svg>
      )

    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 3l8 3v6c0 4.5-3.2 8.2-8 9-4.8-.8-8-4.5-8-9V6l8-3z" />
          <path d="M8.5 12l2.5 2.5L15.5 10" />
        </svg>
      )

    case 'survey':
      return (
        <svg {...common}>
          <path d="M3 11l9-8 9 8" />
          <path d="M5 10v10h14V10" />
          <path d="M10 20v-5h4v5" />
        </svg>
      )

    case 'rupee':
      return (
        <svg {...common}>
          <path d="M7 5h10M7 9h10M7 5c5 0 7 2 7 4s-2 4-7 4l6 6" />
        </svg>
      )

    case 'support':
      return (
        <svg {...common}>
          <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
          <rect x="3" y="13" width="4" height="6" rx="1.5" />
          <rect x="17" y="13" width="4" height="6" rx="1.5" />
          <path d="M19 19c0 1.5-2 2.5-5 2.5" />
        </svg>
      )

    case 'arrow':
      return (
        <svg {...common} strokeWidth={2.2}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )

    case 'phone':
      return (
        <svg {...common}>
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
        </svg>
      )

    default:
      return null
  }
}

const Leaf = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 60 80"
    aria-hidden="true"
  >
    <defs>
      <linearGradient
        id="HomeServiceLeafGradient"
        x1="0"
        y1="0"
        x2="1"
        y2="1"
      >
        <stop offset="0" stopColor="#7ddc5a" />
        <stop offset="1" stopColor="#2e9e3f" />
      </linearGradient>
    </defs>

    <path
      d="M30 2C52 20 58 48 30 78 2 48 8 20 30 2z"
      fill="url(#HomeServiceLeafGradient)"
    />
    <path
      d="M30 10v62"
      stroke="#ffffff"
      strokeOpacity="0.45"
      strokeWidth="1.5"
    />
  </svg>
)

const services = [
  {
    id: 1,
    icon: 'solar',
    title: 'Solar Panel Installation',
    text: 'High-efficiency solar systems for homes and businesses.',
    image: 'https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/homeservice-1.webp',
    link: '/solar-panel-installation',
  },
  {
    id: 2,
    icon: 'battery',
    title: 'Battery Storage',
    text: 'Store excess solar energy and use it when you need it.',
    image: 'https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/homeservice-2.webp',
    link: '/solar-panel-installation',
  },
  {
    id: 3,
    icon: 'sun',
    title: 'Solar System Design',
    text: 'Custom-designed solar solutions tailored to your energy needs.',
    image: 'https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/Home_solar-consultantIMG3_(1).webp',
    link: '/solar-panel-installation',
  },
  {
    id: 4,
    icon: 'wrench',
    title: 'Solar Maintenance',
    text: 'Keep your solar system running at peak performance.',
    image: 'https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/homeservice-4.webp',
    link: '/services/solar-maintenance',
  },
]

const perks = [
  {
    icon: 'survey',
    title: 'Free Site Survey',
    text: 'Expert visit and roof assessment at no cost.',
  },
  {
    icon: 'shield',
    title: 'Long Warranty',
    text: 'Panels and inverters backed for years.',
  },
  {
    icon: 'rupee',
    title: 'Subsidy Support',
    text: 'We handle the paperwork for available subsidies.',
  },
  {
    icon: 'support',
    title: 'Dedicated Support',
    text: 'A local team that answers when you call.',
  },
]

const HomeService = () => {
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
      { threshold: 0.15 }
    )

    observer.observe(node)

    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className={`HomeService ${visible ? 'HomeService-visible' : ''}`}
      aria-labelledby="HomeService-heading"
    >
      <Leaf className="HomeService-leaf HomeService-leaf-left" />
      <Leaf className="HomeService-leaf HomeService-leaf-right" />

      <span
        className="HomeService-glow HomeService-glow-one"
        aria-hidden="true"
      />
      <span
        className="HomeService-glow HomeService-glow-two"
        aria-hidden="true"
      />

      <div className="HomeService-container">
        <header className="HomeService-header">
          <span className="HomeService-badge">Our Services</span>

          <h2
            id="HomeService-heading"
            className="HomeService-title"
          >
            Complete{' '}
            <span className="HomeService-title-accent">
              Solar &amp; Energy
            </span>{' '}
            Solutions
          </h2>

          <p className="HomeService-subtitle">
            From installation to maintenance, Solarex offers a full
            range of renewable energy services to meet your needs.
          </p>
        </header>

        <ul className="HomeService-grid">
          {services.map((item, index) => (
            <li
              key={item.id}
              className="HomeService-card"
              style={{
                '--HomeService-delay': `${0.25 + index * 0.12}s`,
              }}
            >
              <div className="HomeService-card-media">
                <img
                  className="HomeService-card-image"
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                />
              </div>

              <div className="HomeService-card-body">
                <span className="HomeService-card-icon">
                  <Icon name={item.icon} />
                </span>

                <h3 className="HomeService-card-title">
                  {item.title}
                </h3>

                <p className="HomeService-card-text">
                  {item.text}
                </p>

                <Link
                  className="HomeService-card-link"
                  to={item.link}
                >
                  Learn More
                  <span className="HomeService-card-link-arrow">
                    <Icon name="arrow" />
                  </span>
                </Link>
              </div>
            </li>
          ))}
        </ul>

        <div className="HomeService-bottom">
          <ul className="HomeService-perks">
            {perks.map((perk) => (
              <li
                key={perk.title}
                className="HomeService-perk"
              >
                <span className="HomeService-perk-icon">
                  <Icon name={perk.icon} />
                </span>

                <div className="HomeService-perk-content">
                  <h4 className="HomeService-perk-title">
                    {perk.title}
                  </h4>

                  <p className="HomeService-perk-text">
                    {perk.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="HomeService-cta">
            <span
              className="HomeService-cta-sun"
              aria-hidden="true"
            />

            <div className="HomeService-cta-content">
              <p className="HomeService-cta-brand">
                Solarex
              </p>

              <h3 className="HomeService-cta-title">
                Ready to cut your electricity bill with clean energy?
              </h3>

              <p className="HomeService-cta-text">
                Tell us about your home or business and we will design
                the right solar setup for you.
              </p>
            </div>

            <div className="HomeService-cta-actions">
              <a
                className="HomeService-cta-button HomeService-cta-button-primary"
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get a Free Quote
                <Icon name="arrow" />
              </a>

              <a
                className="HomeService-cta-button HomeService-cta-button-ghost"
                href="tel:+910000000000"
              >
                <Icon name="phone" />
                Call Our Team
              </a>

              <Link
                className="HomeService-cta-button HomeService-cta-button-ghost"
                to="/contact"
              >
                Contact Us
                <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HomeService