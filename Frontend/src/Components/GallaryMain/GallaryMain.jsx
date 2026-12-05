
import React, { useEffect, useState, useCallback } from "react";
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
} from "lucide-react";

import { Link } from "react-router-dom";
import "./GallaryMain.css";

const galleryImages = [
  {
    id: 1,
    title: "Modern Rooftop Solar Installation",
    category: "Residential",
    location: "Bhubaneswar, Odisha",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 2,
    title: "Premium Residential Solar Project",
    category: "Residential",
    location: "Cuttack, Odisha",
    image:
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 3,
    title: "Large Scale Solar Energy Farm",
    category: "Commercial",
    location: "Odisha, India",
    image:
      "https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 4,
    title: "Sustainable Solar Power System",
    category: "Residential",
    location: "Puri, Odisha",
    image:
      "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 5,
    title: "Industrial Solar Panel Project",
    category: "Industrial",
    location: "Odisha, India",
    image:
      "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 6,
    title: "Clean Energy Infrastructure",
    category: "Commercial",
    location: "Odisha, India",
    image:
      "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 7,
    title: "Solar Energy Technology",
    category: "Industrial",
    location: "Eastern India",
    image:
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 8,
    title: "Renewable Energy Development",
    category: "Commercial",
    location: "Odisha, India",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 9,
    title: "Future Ready Solar Installation",
    category: "Residential",
    location: "Bhubaneswar, Odisha",
    image:
      "https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1400&q=90",
  },
];

const categories = [
  "All Projects",
  "Residential",
  "Commercial",
  "Industrial",
];

const GallaryMain = () => {
  const [activeCategory, setActiveCategory] = useState("All Projects");
  const [selectedImage, setSelectedImage] = useState(null);

  const filteredImages =
    activeCategory === "All Projects"
      ? galleryImages
      : galleryImages.filter(
          (item) => item.category === activeCategory
        );

  const closeLightbox = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const showNext = useCallback(() => {
    if (selectedImage === null || filteredImages.length === 0) return;

    const currentIndex = filteredImages.findIndex(
      (item) => item.id === selectedImage.id
    );

    const nextIndex = (currentIndex + 1) % filteredImages.length;
    setSelectedImage(filteredImages[nextIndex]);
  }, [selectedImage, filteredImages]);

  const showPrevious = useCallback(() => {
    if (selectedImage === null || filteredImages.length === 0) return;

    const currentIndex = filteredImages.findIndex(
      (item) => item.id === selectedImage.id
    );

    const previousIndex =
      (currentIndex - 1 + filteredImages.length) %
      filteredImages.length;

    setSelectedImage(filteredImages[previousIndex]);
  }, [selectedImage, filteredImages]);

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
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!selectedImage) return;

      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowRight") showNext();
      if (event.key === "ArrowLeft") showPrevious();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage, closeLightbox, showNext, showPrevious]);

  // Prevent background scrolling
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
            Complete{" "}
            <span>Solar & Energy</span>{" "}
            Solutions
          </h1>

          <p>
            From installation to maintenance, we deliver complete
            renewable energy solutions designed to power your home,
            business and future sustainably.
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
                Explore our portfolio of solar installations and
                renewable energy projects. Every project reflects
                our commitment to quality, innovation and a
                sustainable tomorrow.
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
              Showing {filteredImages.length} Projects
            </span>
          </div>

          {/* Gallery Grid */}

          <div className="gallery-grid">
            {filteredImages.map((item, index) => (
              <article
                className={`gallery-card gallery-card-${index + 1} gallery-reveal`}
                key={item.id}
                style={{
                  transitionDelay: `${(index % 3) * 100}ms`,
                }}
                onClick={() => setSelectedImage(item)}
              >
                <div className="gallery-card-image">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                  />

                  <div className="gallery-card-overlay">
                    <span className="gallery-card-category">
                      {item.category}
                    </span>

                    <div className="gallery-card-info">
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.location}</p>
                      </div>

                      <span className="gallery-card-arrow">
                        <ArrowUpRight size={21} />
                      </span>
                    </div>
                  </div>

                  <div className="gallery-card-number">
                    {String(item.id).padStart(2, "0")}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Bottom CTA */}

          <div className="gallery-bottom-content gallery-reveal">
            <div className="gallery-bottom-icon">
              <Zap size={24} />
            </div>

            <h3>
              Your Roof Could Be Our{" "}
              <span>Next Success Story.</span>
            </h3>

            <p>
              Ready to power your home or business with clean solar
              energy? Let's build something sustainable together.
            </p>

            {/* UPDATED CONTACT BUTTON */}

            <Link
              to="/contact"
              className="gallery-cta-button"
            >
              Get a Free Site Visit
              <ArrowRight size={18} />
            </Link>
          </div>

        </div>
      </section>

      {/* IMAGE LIGHTBOX */}

      {selectedImage && (
        <div
          className="gallery-lightbox"
          onClick={closeLightbox}
        >
          <button
            className="gallery-lightbox-close"
            onClick={closeLightbox}
            aria-label="Close image preview"
          >
            <X size={26} />
          </button>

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

          <div
            className="gallery-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedImage.image}
              alt={selectedImage.title}
            />

            <div className="gallery-lightbox-caption">
              <div>
                <span>{selectedImage.category}</span>
                <h3>{selectedImage.title}</h3>
                <p>{selectedImage.location}</p>
              </div>

              <span className="gallery-lightbox-index">
                {String(
                  filteredImages.findIndex(
                    (item) => item.id === selectedImage.id
                  ) + 1
                ).padStart(2, "0")}
                {" / "}
                {String(filteredImages.length).padStart(2, "0")}
              </span>
            </div>
          </div>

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
        </div>
      )}

    </main>
  );
};

export default GallaryMain;
