import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Images,
  MapPin,
  Sun,
} from "lucide-react";
import "./GallaryMain.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const GALLERY_API = `${API_BASE}/api/gallery?published=true`;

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
      const res = await fetch(GALLERY_API);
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
    setSlideIndex(
      (i) => (i - 1 + lightboxSlides.length) % lightboxSlides.length
    );
  }, [selectedImage, lightboxSlides]);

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

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = selectedImage ? "hidden" : prev;
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectedImage]);

  return (
    <section className="sxf-gal-page">
      <div className="sxf-gal-container">
        {/* Clean Header */}
        <header className="sxf-gal-head">
          <div>
            <span className="sxf-gal-eyebrow">
              <Sun size={14} /> PROJECT SHOWCASE
            </span>
            <h1>
              Our Solar <span>Gallery</span>
            </h1>
            <p>
              Browse completed residential, commercial, and industrial solar
              installations by Solarex.
            </p>
          </div>
          <div className="sxf-gal-count-pill">
            <strong>{String(filteredImages.length).padStart(2, "0")}</strong>
            <span>{filteredImages.length === 1 ? "Project" : "Projects"}</span>
          </div>
        </header>

        {/* Category Filters */}
        <div className="sxf-gal-filters">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`sxf-gal-chip ${
                activeCategory === category ? "is-active" : ""
              }`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Grid / States */}
        {loading ? (
          <div className="sxf-gal-grid">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="sxf-gal-skeleton" />
            ))}
          </div>
        ) : error ? (
          <div className="sxf-gal-state">
            <h3>Unable to load gallery</h3>
            <p>{error}</p>
            <button type="button" onClick={fetchGallery}>
              Try Again
            </button>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="sxf-gal-state">
            <Images size={38} />
            <h3>
              {galleryImages.length === 0
                ? "No gallery projects uploaded yet"
                : `No ${activeCategory} projects found`}
            </h3>
            <p>
              {galleryImages.length === 0
                ? "Published projects from the Admin Panel will appear here automatically."
                : "Try selecting another category filter."}
            </p>
          </div>
        ) : (
          <div className="sxf-gal-grid">
            {filteredImages.map((item) => {
              const imgs = getItemImages(item);
              return (
                <article
                  key={item._id}
                  className="sxf-gal-card"
                  onClick={() => openLightbox(item)}
                >
                  <div className="sxf-gal-media">
                    <img
                      src={getImageUrl(imgs[0])}
                      alt={item.title}
                      loading="lazy"
                    />
                    <span className="sxf-gal-cat">{item.category}</span>
                    {imgs.length > 1 && (
                      <span className="sxf-gal-multi">
                        <Images size={12} /> {imgs.length} Photos
                      </span>
                    )}
                  </div>

                  <div className="sxf-gal-body">
                    <h3>{item.title}</h3>
                    {item.location && (
                      <span className="sxf-gal-loc">
                        <MapPin size={13} /> {item.location}
                      </span>
                    )}
                    {item.post && <p>{item.post}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Professional Editorial Multi-Image Lightbox */}
      {selectedImage && (
        <div
          className="sxf-gal-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedImage.title}
          onClick={closeLightbox}
        >
          <div
            className="sxf-gal-lb-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="sxf-gal-lb-close"
              onClick={closeLightbox}
              aria-label="Close preview"
            >
              <X size={20} />
            </button>

            {/* Left: Dark Image Stage */}
            <div className="sxf-gal-lb-stage">
              {lightboxSlides.length > 1 && (
                <button
                  type="button"
                  className="sxf-gal-lb-nav is-prev"
                  onClick={showPrevious}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={22} />
                </button>
              )}

              <img
                src={getImageUrl(
                  lightboxSlides[slideIndex] || selectedImage.image
                )}
                alt={`${selectedImage.title} - photo ${slideIndex + 1}`}
              />

              {lightboxSlides.length > 1 && (
                <button
                  type="button"
                  className="sxf-gal-lb-nav is-next"
                  onClick={showNext}
                  aria-label="Next image"
                >
                  <ChevronRight size={22} />
                </button>
              )}

              <span className="sxf-gal-lb-counter">
                {String(slideIndex + 1).padStart(2, "0")} /{" "}
                {String(lightboxSlides.length || 1).padStart(2, "0")}
              </span>
            </div>

            {/* Right: Project Details & Thumbnail Strip */}
            <aside className="sxf-gal-lb-info">
              <div className="sxf-gal-lb-meta-top">
                <span className="sxf-gal-cat is-inline">
                  {selectedImage.category}
                </span>
                <h2>{selectedImage.title}</h2>
                {selectedImage.location && (
                  <p className="sxf-gal-lb-loc">
                    <MapPin size={14} /> {selectedImage.location}
                  </p>
                )}
                {selectedImage.post && (
                  <p className="sxf-gal-lb-desc">{selectedImage.post}</p>
                )}
              </div>

              {lightboxSlides.length > 1 && (
                <div className="sxf-gal-lb-thumbs-wrap">
                  <span className="sxf-gal-lb-thumbs-label">
                    Project Photos ({lightboxSlides.length})
                  </span>
                  <div className="sxf-gal-lb-thumbs">
                    {lightboxSlides.map((src, idx) => (
                      <button
                        type="button"
                        key={src}
                        className={`sxf-gal-lb-thumb ${
                          idx === slideIndex ? "is-active" : ""
                        }`}
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`View photo ${idx + 1}`}
                      >
                        <img
                          src={getImageUrl(src)}
                          alt={`Thumbnail ${idx + 1}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}
    </section>
  );
};

export default GallaryMain;
