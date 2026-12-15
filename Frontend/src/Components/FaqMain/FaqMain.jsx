
import React, { useEffect, useRef, useState } from 'react'
import './FaqMain.css'

// Left-side image – adjust the path if your assets folder is elsewhere
import faqImage from '../../assets/faq-section.png'

/* ------------------------------------------------------------------ */
/* Business details                                                    */
/* ------------------------------------------------------------------ */

const PHONE_LINK = 'tel:+917205303511'
const PHONE_DISPLAY = '+91 7205303511'

/* ------------------------------------------------------------------ */
/* FAQ Questions and Answers                                           */
/* 3 Original FAQs + 4 New Dhenkanal SEO FAQs                           */
/* ------------------------------------------------------------------ */

const faqs = [
  // ORIGINAL FAQ 1
  {
    id: 1,
    question: 'How does a solar power system work?',
    answer:
      'A solar power system converts sunlight into electricity using solar panels (photovoltaic cells). The electricity can be used to power your home or business, with excess energy stored in batteries or sent to the grid.',
  },

  // ORIGINAL FAQ 2
  {
    id: 2,
    question: 'How much can I save on my electricity bill with solar?',
    answer:
      'Most homes and businesses can reduce a significant portion of their monthly electricity bills after installing solar. Your actual savings depend on system capacity, electricity consumption, sunlight availability and installation requirements. Contact Solarex for a customized solar solution and savings estimate.',
  },

  // ORIGINAL FAQ 3
  {
    id: 3,
    question: 'Is there any government subsidy for solar installation?',
    answer:
      'Government subsidies may be available for eligible residential rooftop solar installations under applicable central and state government schemes. Eligibility, subsidy amounts and guidelines can change. The Solarex team can help you understand the applicable requirements and guide you through the installation process.',
  },

  // NEW SEO FAQ 1
  {
    id: 4,
    question: 'Which solar company and solar panel dealers provide services in Dhenkanal, Odisha?',
    answer:
      'Solarex offers solar energy solutions for homeowners and businesses in Dhenkanal, Odisha. If you are searching for a reliable solar company or solar panel dealer in Dhenkanal, our team can help you explore suitable solar panels, inverters and complete solar power systems according to your electricity requirements and budget.',
  },

  // NEW SEO FAQ 2
  {
    id: 5,
    question: 'Does Solarex provide rooftop and residential solar panel installation in Dhenkanal?',
    answer:
      'Yes. Solarex provides residential rooftop solar installation solutions in Dhenkanal, Odisha. Our installation process includes understanding your electricity consumption, assessing available rooftop space, selecting suitable system capacity and planning the installation. We help homeowners choose an appropriate solar system for their daily energy needs.',
  },

  // NEW SEO FAQ 3
  {
    id: 6,
    question: 'What is the price of solar panels and commercial solar installation in Dhenkanal?',
    answer:
      'Solar panel prices and commercial solar installation costs in Dhenkanal depend on system capacity, panel technology, inverter selection, mounting structure, battery requirements and project specifications. Solarex provides customized solar solutions for residential and commercial properties. Contact our team to discuss your requirements and receive a personalized quotation.',
  },

  // NEW SEO FAQ 4
  {
    id: 7,
    question: 'Does Solarex provide solar system installation and EV charging station installation in Dhenkanal?',
    answer:
      'Solarex offers solar system installation solutions for residential and commercial properties in Dhenkanal, Odisha. We also provide EV charging station installation solutions for suitable homes, businesses and other locations. Our team can help you understand the available options based on your electricity requirements, property space and charging needs.',
  },
]

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

const Icon = ({ name }) => {
  const c = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  switch (name) {
    case 'chevron':
      return (
        <svg {...c} strokeWidth={2.600}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      )

    case 'headset':
      return (
        <svg {...c} strokeWidth={1.900}>
          <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
          <rect x="3" y="13" width="4.500" height="6.500" rx="2" />
          <rect x="16.500" y="13" width="4.500" height="6.500" rx="2" />
          <path d="M19 19.500c0 1.500-2 2.500-5 2.500" />
        </svg>
      )

    case 'send':
      return (
        <svg {...c}>
          <path d="M21 3L3 10.500l7 3 3 7L21 3z" />
          <path d="M10 13.500L21 3" />
        </svg>
      )

    case 'phone':
      return (
        <svg {...c}>
          <path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
        </svg>
      )

    case 'help':
      return (
        <svg {...c}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .9-1 1.700M12 17h.01" />
        </svg>
      )

    default:
      return null
  }
}

/* ------------------------------------------------------------------ */
/* Decorative Leaf                                                     */
/* ------------------------------------------------------------------ */

const Leaf = ({ className }) => (
  <svg className={className} viewBox="0 0 60 80" aria-hidden="true">
    <defs>
      <linearGradient id="FaqMainLeafGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8be063" />
        <stop offset="1" stopColor="#2e9e3f" />
      </linearGradient>
    </defs>

    <path
      d="M30 2C52 20 58 48 30 78 2 48 8 20 30 2z"
      fill="url(#FaqMainLeafGradient)"
    />

    <path
      d="M30 10v62"
      stroke="#ffffff"
      strokeOpacity="0.45"
      strokeWidth="1.500"
    />
  </svg>
)

/* ------------------------------------------------------------------ */
/* Solar Illustration                                                  */
/* ------------------------------------------------------------------ */

const SolarArt = () => (
  <svg className="FaqMain-cta-art" viewBox="0 0 200 130" aria-hidden="true">
    <defs>
      <linearGradient id="FaqMainPanelGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#2a6fd6" />
        <stop offset="1" stopColor="#123c91" />
      </linearGradient>

      <linearGradient id="FaqMainGrassGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7ddc5a" />
        <stop offset="1" stopColor="#2e9e3f" />
      </linearGradient>
    </defs>

    <ellipse cx="100" cy="112" rx="92" ry="16" fill="url(#FaqMainGrassGradient)" />

    <path
      d="M96 104l-6-30M126 104l6-34"
      stroke="#8e9aa3"
      strokeWidth="4"
      strokeLinecap="round"
    />

    <path
      d="M26 66L58 16h122l-24 52H26z"
      fill="url(#FaqMainPanelGradient)"
      stroke="#dfe8f2"
      strokeWidth="3"
      strokeLinejoin="round"
    />

    <path
      d="M52 66l24-50M78 66l24-50M104 66l24-50M130 66l24-50M38 50h126M44 36h122M32 58h124"
      stroke="#9cc0f5"
      strokeWidth="1.400"
      opacity="0.8"
    />

    <path
      d="M40 112c-8-6-10-16-4-24 8 4 10 14 4 24zM164 112c8-6 10-16 4-24-8 4-10 14-4 24z"
      fill="#4cbf45"
    />
  </svg>
)

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const FaqMain = () => {
  const sectionRef = useRef(null)
  const buttonRefs = useRef([])

  const [visible, setVisible] = useState(false)
  const [openId, setOpenId] = useState(1)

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

  const toggle = (id) => {
    setOpenId((current) => (current === id ? null : id))
  }

  const handleKeyDown = (e, index) => {
    const last = faqs.length - 1
    let target = null

    if (e.key === 'ArrowDown') target = index === last ? 0 : index + 1
    if (e.key === 'ArrowUp') target = index === 0 ? last : index - 1
    if (e.key === 'Home') target = 0
    if (e.key === 'End') target = last

    if (target !== null) {
      e.preventDefault()

      const el = buttonRefs.current[target]

      if (el) el.focus()
    }
  }

  return (
    <section
      ref={sectionRef}
      className={`FaqMain ${visible ? 'FaqMain-visible' : ''}`}
      aria-labelledby="FaqMain-heading"
    >
      <Leaf className="FaqMain-leaf FaqMain-leaf-left" />
      <Leaf className="FaqMain-leaf FaqMain-leaf-right" />

      <span className="FaqMain-glow FaqMain-glow-one" aria-hidden="true" />
      <span className="FaqMain-glow FaqMain-glow-two" aria-hidden="true" />

      <div className="FaqMain-container">

        <div className="FaqMain-layout">

          {/* ---------------- Left: image + help card ---------------- */}

          <aside className="FaqMain-side">

            <div className="FaqMain-side-media">
              <img
                className="FaqMain-side-image"
                src={faqImage}
                alt="Solarex solar expert ready to answer your questions"
                loading="lazy"
              />
            </div>

            <div className="FaqMain-help">

              <span className="FaqMain-help-icon">
                <Icon name="headset" />
              </span>

              <h3 className="FaqMain-help-title">
                Still Have Questions?
              </h3>

              <p className="FaqMain-help-text">
                Can&rsquo;t find what you&rsquo;re looking for? The Solarex team is here to
                help you.
              </p>

              <a className="FaqMain-button FaqMain-button-small" href="/contact">
                <span className="FaqMain-button-icon">
                  <Icon name="send" />
                </span>
                Contact Our Experts
              </a>

            </div>
          </aside>

          {/* ---------------- Right: accordion ---------------- */}

          <div className="FaqMain-main">

            <header className="FaqMain-header">

              <span className="FaqMain-badge">
                General Questions
              </span>

              <h2 id="FaqMain-heading" className="FaqMain-title">
                Common <span className="FaqMain-title-accent">Questions</span> &amp;{' '}
                <span className="FaqMain-title-accent">Answers</span>
              </h2>

            </header>

            <ul className="FaqMain-list">

              {faqs.map((item, index) => {
                const isOpen = openId === item.id

                return (
                  <li
                    key={item.id}
                    className={`FaqMain-item ${isOpen ? 'FaqMain-item-open' : ''}`}
                    style={{ '--FaqMain-delay': `${0.25 + index * 0.08}s` }}
                  >

                    <h3 className="FaqMain-item-heading">

                      <button
                        ref={(el) => {
                          buttonRefs.current[index] = el
                        }}
                        type="button"
                        id={`FaqMain-question-${item.id}`}
                        className="FaqMain-question"
                        aria-expanded={isOpen}
                        aria-controls={`FaqMain-answer-${item.id}`}
                        onClick={() => toggle(item.id)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                      >

                        <span className="FaqMain-question-text">
                          <span className="FaqMain-question-number">
                            {item.id}.
                          </span>{' '}
                          {item.question}
                        </span>

                        <span className="FaqMain-question-chevron">
                          <Icon name="chevron" />
                        </span>

                      </button>

                    </h3>

                    <div
                      id={`FaqMain-answer-${item.id}`}
                      className="FaqMain-answer"
                      role="region"
                      aria-labelledby={`FaqMain-question-${item.id}`}
                    >

                      <div className="FaqMain-answer-inner">
                        <p className="FaqMain-answer-text">
                          {item.answer}
                        </p>
                      </div>

                    </div>

                  </li>
                )
              })}

            </ul>

          </div>
        </div>

        {/* ---------------- Bottom CTA banner ---------------- */}

        <div className="FaqMain-cta">

          <SolarArt />

          <div className="FaqMain-cta-content">

            <h3 className="FaqMain-cta-title">
              Ready to <span className="FaqMain-title-accent">Switch to Solar?</span>
            </h3>

            <p className="FaqMain-cta-text">
              Get a free consultation and customized solar solution for your home or business
              today with Solarex.
            </p>

          </div>

          <div className="FaqMain-cta-action">

            <a
              className="FaqMain-button FaqMain-button-pulse"
              href={PHONE_LINK}
              aria-label={`Get a free quote – call ${PHONE_DISPLAY}`}
            >
              <span className="FaqMain-button-icon">
                <Icon name="send" />
              </span>
              Get a Free Quote
            </a>

            <span className="FaqMain-cta-call">
              <Icon name="phone" />
              {PHONE_DISPLAY}
            </span>

          </div>

          <Leaf className="FaqMain-cta-leaf" />

        </div>

      </div>
    </section>
  )
}

export default FaqMain
