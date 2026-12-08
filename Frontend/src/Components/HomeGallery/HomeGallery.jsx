
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './HomeGallery.css'

// Gallery images
import img1 from '../../assets/homegallery-1.png'
import img2 from '../../assets/homegallery-2.png'
import img3 from '../../assets/homegallery-3.png'
import img4 from '../../assets/homegallery-4.png'
import img5 from '../../assets/homegallery-5.png'

const projects = [
  {
    id: 1,
    image: img1,
    title: 'Residential Rooftop Solar',
    place: 'Home installation',
    size: 'large',
  },
  {
    id: 2,
    image: img2,
    title: 'Commercial Rooftop Plant',
    place: 'Business installation',
    size: 'small',
  },
  {
    id: 3,
    image: img3,
    title: 'Solar Carport & EV Charging',
    place: 'EV charging solution',
    size: 'small',
  },
  {
    id: 4,
    image: img4,
    title: 'Ground-Mounted Solar Farm',
    place: 'Industrial installation',
    size: 'small',
  },
  {
    id: 5,
    image: img5,
    title: 'Battery Storage & Inverter',
    place: 'Energy storage',
    size: 'small',
  },
]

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
    case 'image':
      return (
        <svg {...c}>
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="9" cy="10" r="1.8" />
          <path d="M3.5 17l5-4.5 3.5 3 3-2.5 5.5 4.5" />
        </svg>
      )

    case 'zoom':
      return (
        <svg {...c}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5" />
        </svg>
      )

    case 'arrow':
      return (
        <svg {...c} strokeWidth={2.4}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )

    case 'left':
      return (
        <svg {...c} strokeWidth={2.4}>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      )

    case 'right':
      return (
        <svg {...c} strokeWidth={2.4}>
          <path d="M9 5l7 7-7 7" />
        </svg>
      )

    case 'close':
      return (
        <svg {...c} strokeWidth={2.4}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      )

    default:
      return null
  }
}

const Leaf = ({ className }) => (
  <svg className={className} viewBox="0 0 60 80" aria-hidden="true">
    <defs>
      <linearGradient
        id="HomeGalleryLeafGradient"
        x1="0"
        y1="0"
        x2="1"
        y2="1"
      >
        <stop offset="0" stopColor="#8be063" />
        <stop offset="1" stopColor="#2e9e3f" />
      </linearGradient>
    </defs>

    <path
      d="M30 2C52 20 58 48 30 78 2 48 8 20 30 2z"
      fill="url(#HomeGalleryLeafGradient)"
    />

    <path
      d="M30 10v62"
      stroke="#ffffff"
      strokeOpacity="0.45"
      strokeWidth="1.5"
    />
  </svg>
)

const HomeGallery = () => {
  const sectionRef = useRef(null)
  const closeRef = useRef(null)
  const lastFocusRef = useRef(null)
  const touchStartX = useRef(null)

  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState(null)

  // Reveal animation on scroll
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

  // Open image
  const open = (index, event) => {
    lastFocusRef.current = event.currentTarget
    setActive(index)
  }

  // Close lightbox
  const close = useCallback(() => {
    setActive(null)

    if (lastFocusRef.current) {
      lastFocusRef.current.focus()
    }
  }, [])

  // Next image
  const next = useCallback(() => {
    setActive((i) =>
      i === null ? i : (i + 1) % projects.length
    )
  }, [])

  // Previous image
  const prev = useCallback(() => {
    setActive((i) =>
      i === null ? i : (i - 1 + projects.length) % projects.length
    )
  }, [])

  // Keyboard navigation and scroll lock
  useEffect(() => {
    if (active === null) return undefined

    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }

    document.addEventListener('keydown', onKey)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    if (closeRef.current) {
      closeRef.current.focus()
    }

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [active, close, next, prev])

  // Touch swipe
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return

    const diff =
      e.changedTouches[0].clientX - touchStartX.current

    if (Math.abs(diff) > 50) {
      if (diff < 0) next()
      else prev()
    }

    touchStartX.current = null
  }

  const current = active !== null ? projects[active] : null

  return (
    <section
      ref={sectionRef}
      className={`HomeGallery ${visible ? 'HomeGallery-visible' : ''}`}
      aria-labelledby="HomeGallery-heading"
    >
      <Leaf className="HomeGallery-leaf HomeGallery-leaf-left" />
      <Leaf className="HomeGallery-leaf HomeGallery-leaf-right" />

      <span
        className="HomeGallery-glow HomeGallery-glow-one"
        aria-hidden="true"
      />

      <span
        className="HomeGallery-glow HomeGallery-glow-two"
        aria-hidden="true"
      />

      <div className="HomeGallery-container">

        {/* Header */}
        <header className="HomeGallery-header">
          <span className="HomeGallery-badge">
            <span className="HomeGallery-badge-icon">
              <Icon name="image" />
            </span>
            Our Gallery
          </span>

          <h2
            id="HomeGallery-heading"
            className="HomeGallery-title"
          >
            Explore Our{' '}
            <span className="HomeGallery-title-accent">
              Solar Projects
            </span>
          </h2>

          <p className="HomeGallery-subtitle">
            A glimpse of Famous Power&rsquo;s recent solar installations
            for homes, businesses, and industries.
          </p>
        </header>

        {/* Gallery Grid */}
        <ul className="HomeGallery-grid">
          {projects.map((item, index) => (
            <li
              key={item.id}
              className={`HomeGallery-item HomeGallery-item-${item.size}`}
              style={{
                '--HomeGallery-delay': `${0.3 + index * 0.12}s`,
              }}
            >
              <button
                type="button"
                className="HomeGallery-tile"
                onClick={(e) => open(index, e)}
                aria-label={`View larger image: ${item.title}`}
              >
                <img
                  className="HomeGallery-image"
                  src={item.image}
                  alt={`${item.title} by Famous Power`}
                  loading="lazy"
                />

                <span className="HomeGallery-overlay">
                  <span className="HomeGallery-zoom">
                    <Icon name="zoom" />
                  </span>

                  <span className="HomeGallery-caption">
                    <strong className="HomeGallery-caption-title">
                      {item.title}
                    </strong>

                    <span className="HomeGallery-caption-place">
                      {item.place}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {/* View Full Gallery - Opens /gallery */}
        <div className="HomeGallery-footer">
          <Link
            className="HomeGallery-button"
            to="/gallery"
            aria-label="View full solar project gallery"
          >
            View Full Gallery

            <span className="HomeGallery-button-arrow">
              <Icon name="arrow" />
            </span>
          </Link>
        </div>

      </div>

      {/* Lightbox */}
      {current && (
        <div
          className="HomeGallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title} – image ${active + 1} of ${projects.length}`}
          onClick={close}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Close */}
          <button
            ref={closeRef}
            type="button"
            className="HomeGallery-lightbox-close"
            onClick={close}
            aria-label="Close image"
          >
            <Icon name="close" />
          </button>

          {/* Previous */}
          <button
            type="button"
            className="HomeGallery-lightbox-nav HomeGallery-lightbox-prev"
            onClick={(e) => {
              e.stopPropagation()
              prev()
            }}
            aria-label="Previous image"
          >
            <Icon name="left" />
          </button>

          {/* Image */}
          <figure
            className="HomeGallery-lightbox-figure"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              key={current.id}
              className="HomeGallery-lightbox-image"
              src={current.image}
              alt={`${current.title} by Famous Power`}
            />

            <figcaption className="HomeGallery-lightbox-caption">
              <span className="HomeGallery-lightbox-title">
                {current.title}
              </span>

              <span className="HomeGallery-lightbox-meta">
                Famous Power · {current.place} · {active + 1}/{projects.length}
              </span>
            </figcaption>
          </figure>

          {/* Next */}
          <button
            type="button"
            className="HomeGallery-lightbox-nav HomeGallery-lightbox-next"
            onClick={(e) => {
              e.stopPropagation()
              next()
            }}
            aria-label="Next image"
          >
            <Icon name="right" />
          </button>
        </div>
      )}
    </section>
  )
}

export default HomeGallery
