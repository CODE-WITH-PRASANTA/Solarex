import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./HomeGallery.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const GALLERY_API = `${API_BASE}/api/gallery?published=true`;

const SIZES = ["large", "normal", "normal", "wide", "wide"];

const getImageUrl = (img) => {
  if (!img) return "";
  if (
    img.startsWith("http://") ||
    img.startsWith("https://") ||
    img.startsWith("data:")
  ) {
    return img;
  }
  return `${API_BASE}${img}`;
};

const getItemImages = (item) => {
  if (!item) return [];
  if (Array.isArray(item.images) && item.images.length > 0) return item.images;
  return item.image ? [item.image] : [];
};

const Icon = ({ name, className = "" }) => {
  const paths = {
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </>
    ),
    zoom: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
      </>
    ),
    pin: (
      <>
        <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    close: <path d="M6 6l12 12M18 6 6 18" />,
    left: <path d="m15 6-6 6 6 6" />,
    right: <path d="m9 6 6 6-6 6" />,
  };

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};

const Leaf = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="HomeGalleryLeafGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#a8d879" />
        <stop offset="100%" stopColor="#4f9642" />
      </linearGradient>
    </defs>
    <path
      d="M16 104C16 48 56 16 104 16C104 68 72 104 16 104Z"
      fill="url(#HomeGalleryLeafGradient)"
    />
    <path
      d="M22 98C44 74 68 50 96 24"
      stroke="rgba(255,255,255,0.65)"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

const HomeGallery = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeProject, setActiveProject] = useState(null);
  const [slideIndex, setSlideIndex] = useState(0);

  // Fetch up to 5 published gallery PROJECTS (1 cover tile per project)
  useEffect(() => {
    let mounted = true;
    fetch(GALLERY_API)
      .then((res) => res.json())
      .then((result) => {
        if (!mounted) return;
        if (result.success && Array.isArray(result.data)) {
          const cards = result.data
            .map((item) => {
              const imgs = getItemImages(item);
              if (imgs.length === 0) return null;
              return {
                id: item._id,
                title: item.title,
                place: item.location || item.category || "Odisha, India",
                category: item.category || "Solar Project",
                cover: getImageUrl(imgs[0]),
                slides: imgs.map(getImageUrl),
              };
            })
            .filter(Boolean)
            .slice(0, 5);
          setProjects(cards);
        }
      })
      .catch(() => {
        // leave empty cleanly
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Scroll reveal
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const openProject = useCallback((project) => {
    setActiveProject(project);
    setSlideIndex(0);
  }, []);

  const close = useCallback(() => {
    setActiveProject(null);
    setSlideIndex(0);
  }, []);

  const next = useCallback(() => {
    if (!activeProject || activeProject.slides.length === 0) return;
    setSlideIndex((i) => (i + 1) % activeProject.slides.length);
  }, [activeProject]);

  const prev = useCallback(() => {
    if (!activeProject || activeProject.slides.length === 0) return;
    setSlideIndex(
      (i) => (i - 1 + activeProject.slides.length) % activeProject.slides.length
    );
  }, [activeProject]);

  useEffect(() => {
    if (!activeProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeProject, close, next, prev]);

  const current = useMemo(() => activeProject, [activeProject]);

  return (
    <section
      ref={sectionRef}
      className={`HomeGallery ${visible ? "HomeGallery-visible" : ""}`}
      aria-labelledby="HomeGallery-heading"
    >
      <Leaf className="HomeGallery-leaf HomeGallery-leaf-left" />
      <Leaf className="HomeGallery-leaf HomeGallery-leaf-right" />

      <span className="HomeGallery-glow HomeGallery-glow-one" aria-hidden="true" />
      <span className="HomeGallery-glow HomeGallery-glow-two" aria-hidden="true" />

      <div className="HomeGallery-container">
        {/* Heading */}
        <header className="HomeGallery-header">
          <span className="HomeGallery-badge">
            <span className="HomeGallery-badge-icon">
              <Icon name="sun" />
            </span>
            Our Gallery
          </span>

          <h2 id="HomeGallery-heading" className="HomeGallery-title">
            Explore Our{" "}
            <span className="HomeGallery-title-accent">Solar Projects</span>
          </h2>

          <p className="HomeGallery-subtitle">
            A glimpse of Solarex&rsquo;s recent solar installations
          </p>
        </header>

        {/* Gallery Grid */}
        {loading ? (
          <p style={{ textAlign: "center", color: "#8a6446", padding: "36px 0" }}>
            Loading solar projects...
          </p>
        ) : projects.length === 0 ? (
          <p style={{ textAlign: "center", color: "#8a6446", padding: "36px 0" }}>
            Solar project photos coming soon.
          </p>
        ) : (
          <ul className="HomeGallery-grid">
            {projects.map((item, index) => (
              <li
                key={item.id}
                className={`HomeGallery-item HomeGallery-item-${
                  SIZES[index % SIZES.length]
                }`}
                style={{
                  "--HomeGallery-delay": `${0.2 + index * 0.08}s`,
                }}
              >
                <button
                  type="button"
                  className="HomeGallery-tile"
                  onClick={() => openProject(item)}
                  aria-label={`View ${item.title}`}
                >
                  <img
                    className="HomeGallery-image"
                    src={item.cover}
                    alt={`${item.title} by Solarex`}
                    loading="lazy"
                    style={{ objectFit: "contain", background: "#f8f2e8" }}
                  />

                  {item.slides.length > 1 && (
                    <span
                      style={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        zIndex: 2,
                        padding: "4px 10px",
                        borderRadius: 999,
                        background: "rgba(42, 22, 10, 0.82)",
                        color: "#fff",
                        fontSize: 11,
                        fontWeight: 700,
                        backdropFilter: "blur(4px)",
                      }}
                    >
                      {item.slides.length} Photos
                    </span>
                  )}

                  <span className="HomeGallery-overlay">
                    <span className="HomeGallery-zoom">
                      <Icon name="zoom" />
                    </span>

                    <span className="HomeGallery-caption">
                      <strong className="HomeGallery-caption-title">
                        {item.title}
                      </strong>

                      <span className="HomeGallery-caption-place">
                        <Icon name="pin" />
                        {item.place}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* View Full Gallery */}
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
          aria-label={`${current.title} – image ${slideIndex + 1} of ${current.slides.length}`}
          onClick={close}
        >
          <button
            type="button"
            className="HomeGallery-lightbox-close"
            onClick={close}
            aria-label="Close image preview"
          >
            <Icon name="close" />
          </button>

          {current.slides.length > 1 && (
            <button
              type="button"
              className="HomeGallery-lightbox-nav HomeGallery-lightbox-prev"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous image"
            >
              <Icon name="left" />
            </button>
          )}

          <figure
            className="HomeGallery-lightbox-figure"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              className="HomeGallery-lightbox-image"
              src={current.slides[slideIndex]}
              alt={`${current.title} by Solarex`}
            />

            <figcaption className="HomeGallery-lightbox-caption">
              <span className="HomeGallery-lightbox-title">
                {current.title}
              </span>
              <span className="HomeGallery-lightbox-meta">
                Solarex · {current.place} · {slideIndex + 1}/{current.slides.length}
              </span>
            </figcaption>
          </figure>

          {current.slides.length > 1 && (
            <button
              type="button"
              className="HomeGallery-lightbox-nav HomeGallery-lightbox-next"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next image"
            >
              <Icon name="right" />
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default HomeGallery;
