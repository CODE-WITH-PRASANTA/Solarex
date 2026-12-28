import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  Sun,
  Leaf,
  Zap,
  Images,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./GallaryMain.css";

const API_BASE = "http://localhost:5000";
const GALLERY_API = `${API_BASE}/api/gallery`;

const categories = [
  "All Projects",
  "Residential",
  "Commercial",
  "Industrial",
  "Maintenance",
];

const getImageUrl = (image) => {
  if (!image) return "";
  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }
  return `${API_BASE}${image}`;
};

const getItemImages = (item) => {
  if (!item) return [];
  if (Array.isArray(item.images) && item.images.length > 0) return item.images;
  return item.image ? [item.image] : [];
};

const GallaryMain = () => {
  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Projects");
  const [selectedImage, setSelectedImage] = useState(null);
  const [lightboxSlides, setLightboxSlides] = useState([]);
  const [slideIndex, setSlideIndex] = useState(0);

  const fetchGallery = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${GALLERY_API}?published=true`);
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to load gallery projects");
      }
      setGalleryImages(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  const filteredImages = useMemo(() => {
    if (activeCategory === "All Projects") return galleryImages;
    return galleryImages.filter((item) => item.category === activeCategory);
  }, [galleryImages, activeCategory]);

  const openLightbox = useCallback((item) => {
    const slides = getItemImages(item);
    setSelectedImage(item);
    setLightboxSlides(slides);
    setSlideIndex(0);
  }, []);

  const closeLightbox = useCallback(() => {
    setSelectedImage(null);
    setLightboxSlides([]);
    setSlideIndex(0);
  }, []);

  const showNext = useCallback(() => {
    if (!selectedImage || lightboxSlides.length === 0) return;
    setSlideIndex((i) => (i + 1) % lightboxSlides.length);
  }, [selectedImage, lightboxSlides]);

  const showPrevious = useCallback(() => {
    if (!selectedImage || lightboxSlides.length === 0) return;
    setSlideIndex((i) => (i - 1 + lightboxSlides.length) % lightboxSlides.length);
  }, [selectedImage, lightboxSlides]);

  // Scroll reveal animation
  useEffect(() => {
    const elements = document.querySelectorAll(".gallery-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("gallery-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [filteredImages, loading]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!selectedImage) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowRight") showNext();
      if (event.key === "ArrowLeft") showPrevious();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImage, closeLightbox, showNext, showPrevious]);

  // Prevent background scrolling when lightbox is open
  useEffect(() => {
    document.body.style.overflow = selectedImage ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedImage]);

  return (
    <main className="solar-gallery-page">
      {/* SERVICES INTRO */}
      <section className="gallery-services-intro">
        <div className="gallery-leaf-decoration">
          <Leaf />
        </div>

        <div className="gallery-intro-content gallery-reveal">
          <span className="gallery-section-label">
            <Sun size={15} />
            OUR SERVICES
          </span>

          <h1>
            Complete <span>Solar & Energy</span> Solutions
          </h1>

          <p>
            From installation to maintenance, we deliver complete renewable
            energy solutions designed to power your home, business and future
            sustainably.
          </p>

          <div className="gallery-intro-line">
            <span></span>
            <Sun size={18} />
            <span></span>
          </div>
        </div>
      </section>

      {/* PROJECT GALLERY */}
      <section className="solar-project-gallery">
        <div className="gallery-container">
          {/* Gallery Heading */}
          <div className="gallery-heading gallery-reveal">
            <div className="gallery-heading-left">
              <span className="gallery-section-label">
                <Images size={15} />
                OUR CREATIONS
              </span>

              <h2>
                Projects That <span>Inspire.</span>
                <br />
                Power That <span>Lasts.</span>
              </h2>

              <p>
                Explore our portfolio of solar installations and renewable
                energy projects. Every project reflects our commitment to
                quality, innovation and a sustainable tomorrow.
              </p>
            </div>

            <div className="gallery-heading-right">
              <div className="gallery-project-count">
                <strong>
                  {galleryImages.length.toString().padStart(2, "0")}
                </strong>
                <span>Featured Projects</span>
              </div>

              <div className="gallery-count-icon">
                <Sun size={32} />
              </div>
            </div>
          </div>

          {/* Category Filters */}
          <div className="gallery-filter-wrapper gallery-reveal">
            <div className="gallery-filters">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`gallery-filter-btn ${
                    activeCategory === category ? "active" : ""
                  }`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                  {activeCategory === category && (
                    <span className="gallery-filter-dot"></span>
                  )}
                </button>
              ))}
            </div>

            <span className="gallery-result-count">
              Showing {filteredImages.length}{" "}
              {filteredImages.length === 1 ? "Project" : "Projects"}
            </span>
          </div>

          {/* Gallery Grid / States */}
          {loading ? (
            <div className="gallery-grid">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="gallery-card"
                  style={{
                    height: 285,
                    background:
                      "linear-gradient(90deg, #f2e7d8 0%, #fff7ec 50%, #f2e7d8 100%)",
                  }}
                />
              ))}
            </div>
          ) : error ? (
            <div
              style={{
                padding: "56px 24px",
                textAlign: "center",
                borderRadius: 18,
                background: "#fff",
                border: "1px solid #eadfd3",
              }}
            >
              <h3 style={{ margin: "0 0 8px", color: "#281812" }}>
                Unable to load gallery
              </h3>
              <p style={{ margin: "0 0 20px", color: "#796d66" }}>{error}</p>
              <button
                type="button"
                onClick={fetchGallery}
                className="gallery-cta-button"
                style={{ border: 0, cursor: "pointer" }}
              >
                Try Again
              </button>
            </div>
          ) : filteredImages.length === 0 ? (
            <div
              style={{
                padding: "60px 24px",
                textAlign: "center",
                borderRadius: 18,
                background: "#fff",
                border: "1px solid #eadfd3",
              }}
            >
              <Images size={40} style={{ color: "#c45d32", marginBottom: 12 }} />
              <h3 style={{ margin: "0 0 8px", color: "#281812" }}>
                {galleryImages.length === 0
                  ? "No gallery projects uploaded yet"
                  : `No ${activeCategory} projects found`}
              </h3>
              <p style={{ margin: 0, color: "#796d66" }}>
                {galleryImages.length === 0
                  ? "Projects added from the Admin Panel will appear here automatically."
                  : "Try selecting another category to explore more installations."}
              </p>
            </div>
          ) : (
            <div className="gallery-grid">
              {filteredImages.map((item, index) => (
                <article
                  className="gallery-card gallery-reveal"
                  key={item._id}
                  style={{
                    transitionDelay: `${(index % 3) * 80}ms`,
                  }}
                  onClick={() => openLightbox(item)}
                >
                  <div className="gallery-card-image">
                    <img
                      src={getImageUrl(getItemImages(item)[0])}
                      alt={item.title}
                      loading="lazy"
                    />

                    <div className="gallery-card-overlay">
                      <span className="gallery-card-category">
                        {item.category}
                        {getItemImages(item).length > 1
                          ? ` • ${getItemImages(item).length} Photos`
                          : ""}
                      </span>

                      <div className="gallery-card-info">
                        <div>
                          <h3>{item.title}</h3>
                          {item.location && (
                            <p
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                              }}
                            >
                              <MapPin size={13} /> {item.location}
                            </p>
                          )}
                        </div>

                        <span className="gallery-card-arrow">
                          <ArrowUpRight size={21} />
                        </span>
                      </div>
                    </div>

                    <div className="gallery-card-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Bottom CTA */}
          <div className="gallery-bottom-content gallery-reveal">
            <div className="gallery-bottom-icon">
              <Zap size={24} />
            </div>

            <h3>
              Your Roof Could Be Our <span>Next Success Story.</span>
            </h3>

            <p>
              Ready to power your home or business with clean solar energy?
              Let's build something sustainable together.
            </p>

            <Link to="/contact" className="gallery-cta-button">
              Get a Free Site Visit
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* IMAGE LIGHTBOX */}
      {selectedImage && (
        <div className="gallery-lightbox" onClick={closeLightbox}>
          <button
            className="gallery-lightbox-close"
            onClick={closeLightbox}
            aria-label="Close image preview"
          >
            <X size={26} />
          </button>

          {lightboxSlides.length > 1 && (
            <button
              className="gallery-lightbox-arrow gallery-lightbox-prev"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              aria-label="Previous image"
            >
              <ChevronLeft size={30} />
            </button>
          )}

          <div
            className="gallery-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={getImageUrl(lightboxSlides[slideIndex] || selectedImage.image)}
              alt={selectedImage.title}
            />

            <div className="gallery-lightbox-caption">
              <div>
                <span>{selectedImage.category}</span>
                <h3>{selectedImage.title}</h3>
                {selectedImage.location && <p>{selectedImage.location}</p>}
                {selectedImage.post && (
                  <p style={{ marginTop: 6 }}>{selectedImage.post}</p>
                )}
              </div>

              <span className="gallery-lightbox-index">
                {String(slideIndex + 1).padStart(2, "0")}
                {" / "}
                {String(lightboxSlides.length || 1).padStart(2, "0")}
              </span>
            </div>
          </div>

          {lightboxSlides.length > 1 && (
            <button
              className="gallery-lightbox-arrow gallery-lightbox-next"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              aria-label="Next image"
            >
              <ChevronRight size={30} />
            </button>
          )}
        </div>
      )}
    </main>
  );
};

export default GallaryMain;
