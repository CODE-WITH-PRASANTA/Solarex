import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  FaStar,
  FaRegStar,
  FaUser,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaCommentDots,
  FaPaperPlane,
  FaQuoteLeft,
  FaChevronLeft,
  FaChevronRight,
  FaLeaf,
  FaCheckCircle,
  FaSun,
  FaBolt,
  FaLock,
} from "react-icons/fa";

/* Put your house image here: src/assets/testimonial-house.png
   (or change the file name below) */
import HomeTestimonialHouse from "../../assets/testimonial-house.png";

import "./HomeTestimonial.css";

/* ---------- Settings ---------- */
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const TESTIMONIAL_API = `${API_BASE}/api/testimonials`;
const HOMETESTIMONIAL_BRAND = "Solarex";
const HOMETESTIMONIAL_AUTOPLAY_MS = 4000; /* cards move every 4 seconds */
const HOMETESTIMONIAL_MAX_TEXT = 400;

const HomeTestimonialRatingLabels = [
  "",
  "Poor",
  "Fair",
  "Good",
  "Very good",
  "Excellent",
];

/* ---------- Live testimonials are fetched from MongoDB API ---------- */

const HomeTestimonialFields = [
  {
    name: "name",
    label: "Your Name",
    icon: FaUser,
    type: "text",
    placeholder: "Enter your name",
    autoComplete: "name",
    required: true,
  },
  {
    name: "email",
    label: "Email Address",
    icon: FaEnvelope,
    type: "email",
    placeholder: "Enter your email",
    autoComplete: "email",
    required: true,
  },
  {
    name: "phone",
    label: "Phone Number",
    icon: FaPhoneAlt,
    type: "tel",
    placeholder: "Enter your phone number",
    autoComplete: "tel",
    required: false,
  },
  {
    name: "city",
    label: "City / Location",
    icon: FaMapMarkerAlt,
    type: "text",
    placeholder: "Enter your city",
    autoComplete: "address-level2",
    required: false,
  },
];

const HomeTestimonialEmptyForm = {
  name: "",
  email: "",
  phone: "",
  city: "",
  text: "",
};

/* ---------- Helpers ---------- */
const getHomeTestimonialPerView = () => {
  if (typeof window === "undefined") return 3;
  if (window.innerWidth >= 1100) return 3;
  if (window.innerWidth >= 700) return 2;
  return 1;
};

const getHomeTestimonialInitials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

const loadHomeTestimonialSaved = () => {
  try {
    const raw = window.localStorage.getItem(HOMETESTIMONIAL_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const HomeTestimonialStars = ({ value, className = "" }) => (
  <span
    className={`HomeTestimonial__stars ${className}`}
    role="img"
    aria-label={`${value} out of 5 stars`}
  >
    {[1, 2, 3, 4, 5].map((star) =>
      star <= value ? (
        <FaStar key={star} className="HomeTestimonial__star HomeTestimonial__star--filled" />
      ) : (
        <FaRegStar key={star} className="HomeTestimonial__star" />
      )
    )}
  </span>
);

/* ---------- Component ---------- */
const HomeTestimonial = () => {
  const [reviews, setReviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [perView, setPerView] = useState(getHomeTestimonialPerView);
  const [paused, setPaused] = useState(false);
  const [freshId, setFreshId] = useState(null);

  const [form, setForm] = useState(HomeTestimonialEmptyForm);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const reviewsRef = useRef(null);
  const swipeStartRef = useRef(null);
  const indexRef = useRef(0);
  const timersRef = useRef([]);

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const total = reviews.length;
  const canLoop = total > perView;
  /* first cards are cloned at the end so the loop never jumps backwards */
  const loopSlides = canLoop ? [...reviews, ...reviews.slice(0, perView)] : reviews;
  indexRef.current = activeIndex;

  /* Responsive: how many cards are visible */
  useEffect(() => {
    const handleResize = () => setPerView(getHomeTestimonialPerView());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* Keep the slider position valid when the layout / data changes */
  useEffect(() => {
    setAnimate(false);
    setActiveIndex((previous) => (canLoop ? previous % total : 0));
  }, [perView, total, canLoop]);

  /* After a silent (no-animation) jump, turn the slide animation back on */
  useEffect(() => {
    if (animate) return undefined;
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setAnimate(true));
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [animate]);

  /* Fetch ONLY published testimonials from Backend MongoDB (no dummy fallback) */
  useEffect(() => {
    let mounted = true;
    fetch(`${TESTIMONIAL_API}?published=true`)
      .then((res) => res.json())
      .then((result) => {
        if (!mounted || !result.success || !Array.isArray(result.data)) return;
        const liveReviews = result.data.map((item) => ({
          id: item._id,
          name: item.name,
          city: item.city || "",
          rating: item.rating || 5,
          text: item.text,
          image: null,
        }));
        setReviews(liveReviews);
      })
      .catch(() => {
        if (mounted) setReviews([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  /* Clear pending timers on unmount */
  useEffect(
    () => () => timersRef.current.forEach((id) => window.clearTimeout(id)),
    []
  );

  /* Always moves right -> left (the cloned cards make the loop seamless) */
  const goNext = useCallback(() => {
    if (!canLoop) return;
    setAnimate(true);
    setActiveIndex((previous) => (previous >= total ? previous : previous + 1));
  }, [canLoop, total]);

  const goPrev = useCallback(() => {
    if (!canLoop) return;

    if (indexRef.current <= 0) {
      /* jump silently to the cloned end, then slide back one step */
      setAnimate(false);
      setActiveIndex(total);
      timersRef.current.push(
        window.setTimeout(() => {
          setAnimate(true);
          setActiveIndex(total - 1);
        }, 50)
      );
      return;
    }

    setAnimate(true);
    setActiveIndex((previous) => Math.max(0, previous - 1));
  }, [canLoop, total]);

  /* When the cloned cards are reached, snap back to the real first card */
  const handleTrackTransitionEnd = (event) => {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
    if (canLoop && indexRef.current >= total) {
      setAnimate(false);
      setActiveIndex(0);
    }
  };

  /* Auto-run: one card every 4 seconds */
  useEffect(() => {
    if (paused || reduceMotion || !canLoop) return undefined;
    const id = window.setInterval(goNext, HOMETESTIMONIAL_AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, reduceMotion, canLoop, goNext]);

  /* Swipe support */
  const handleSwipeStart = (event) => {
    swipeStartRef.current = event.clientX;
  };

  const handleSwipeEnd = (event) => {
    if (swipeStartRef.current === null) return;
    const distance = event.clientX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (Math.abs(distance) < 50) return;
    if (distance < 0) goNext();
    else goPrev();
  };

  /* Form */
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: "" }));
    if (success) setSuccess(false);
  };

  const handleRating = (value) => {
    setRating(value);
    if (errors.rating) setErrors((previous) => ({ ...previous, rating: "" }));
    if (success) setSuccess(false);
  };

  const validate = () => {
    const found = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneDigits = form.phone.replace(/\D/g, "");

    if (form.name.trim().length < 2) found.name = "Please enter your name.";
    if (!emailPattern.test(form.email.trim()))
      found.email = "Please enter a valid email.";
    if (form.phone.trim() && (phoneDigits.length < 7 || phoneDigits.length > 15))
      found.phone = "Please enter a valid phone number.";
    if (form.text.trim().length < 10)
      found.text = "Please write at least 10 characters.";
    if (!rating) found.rating = "Please select a rating.";

    return found;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const found = validate();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");
      const res = await fetch(TESTIMONIAL_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          city: form.city.trim(),
          text: form.text.trim(),
          rating,
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to submit testimonial.");
      }

      setForm(HomeTestimonialEmptyForm);
      setRating(0);
      setHoverRating(0);
      setErrors({});
      setSuccess(true);
      timersRef.current.push(window.setTimeout(() => setSuccess(false), 6000));
    } catch (err) {
      setSubmitError(err.message || "Could not submit your testimonial.");
    } finally {
      setSubmitting(false);
    }
  };

  const shownRating = hoverRating || rating;

  return (
    <section className="HomeTestimonial" aria-labelledby="HomeTestimonial-title">
      {/* =====================  TOP: FORM  ===================== */}
      <div className="HomeTestimonial__hero">
        <FaLeaf className="HomeTestimonial__leaf HomeTestimonial__leaf--left" aria-hidden="true" />
        <FaLeaf className="HomeTestimonial__leaf HomeTestimonial__leaf--right" aria-hidden="true" />

        <div className="HomeTestimonial__hero-inner">
          {/* Left: text + image */}
          <div className="HomeTestimonial__intro">
            <span className="HomeTestimonial__badge">Testimonials</span>

            <h2 id="HomeTestimonial-title" className="HomeTestimonial__title">
              Share Your Experience
              <span className="HomeTestimonial__title-accent HomeTestimonial__title-accent--line"> With Us</span>
            </h2>

            <p className="HomeTestimonial__lead">
              We value your feedback! Tell us about your experience with{" "}
              {HOMETESTIMONIAL_BRAND} and help others make the right choice.
            </p>

            <div className="HomeTestimonial__visual">
              <span className="HomeTestimonial__visual-glow" aria-hidden="true" />
              <span className="HomeTestimonial__visual-ring" aria-hidden="true" />

              <div className="HomeTestimonial__frame">
                <img
                  src={HomeTestimonialHouse}
                  alt="Modern home with rooftop solar panels"
                  className="HomeTestimonial__house"
                  loading="lazy"
                  decoding="async"
                />
                <span className="HomeTestimonial__frame-shade" aria-hidden="true" />
              </div>

              <div className="HomeTestimonial__chip HomeTestimonial__chip--top">
                <span className="HomeTestimonial__chip-icon" aria-hidden="true">
                  <FaSun />
                </span>
                <span className="HomeTestimonial__chip-text">
                  <strong>250+</strong>
                  <small>Happy Homeowners</small>
                </span>
              </div>

              <div className="HomeTestimonial__chip HomeTestimonial__chip--bottom">
                <span className="HomeTestimonial__chip-icon" aria-hidden="true">
                  <FaBolt />
                </span>
                <span className="HomeTestimonial__chip-text">
                  <strong>Clean Energy</strong>
                  <small>Save on every bill</small>
                </span>
              </div>
            </div>
          </div>

          {/* Right: form card */}
          <form
            className="HomeTestimonial__form"
            onSubmit={handleSubmit}
            noValidate
            aria-label="Submit your testimonial"
          >
            <div className="HomeTestimonial__form-head">
              <span className="HomeTestimonial__form-icon" aria-hidden="true">
                <FaCommentDots />
              </span>
              <h3 className="HomeTestimonial__form-title">Submit Your Testimonial</h3>
            </div>

            <div className="HomeTestimonial__grid">
              {HomeTestimonialFields.map((field) => {
                const Icon = field.icon;
                const inputId = `HomeTestimonial-${field.name}`;
                return (
                  <div className="HomeTestimonial__field" key={field.name}>
                    <label className="HomeTestimonial__label" htmlFor={inputId}>
                      <Icon className="HomeTestimonial__label-icon" aria-hidden="true" />
                      <span>
                        {field.label}
                        {field.required && (
                          <em className="HomeTestimonial__required"> *</em>
                        )}
                      </span>
                    </label>
                    <input
                      id={inputId}
                      name={field.name}
                      type={field.type}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      autoComplete={field.autoComplete}
                      aria-invalid={Boolean(errors[field.name])}
                      className={`HomeTestimonial__input ${
                        errors[field.name] ? "HomeTestimonial__input--error" : ""
                      }`}
                    />
                    {errors[field.name] && (
                      <span className="HomeTestimonial__error" role="alert">
                        {errors[field.name]}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="HomeTestimonial__field HomeTestimonial__field--full">
              <label className="HomeTestimonial__label" htmlFor="HomeTestimonial-text">
                <FaCommentDots className="HomeTestimonial__label-icon" aria-hidden="true" />
                <span>
                  Your Testimonial
                  <em className="HomeTestimonial__required"> *</em>
                </span>
              </label>
              <textarea
                id="HomeTestimonial-text"
                name="text"
                rows={4}
                maxLength={HOMETESTIMONIAL_MAX_TEXT}
                value={form.text}
                onChange={handleChange}
                placeholder="Share your experience with our solar solutions..."
                aria-invalid={Boolean(errors.text)}
                className={`HomeTestimonial__input HomeTestimonial__textarea ${
                  errors.text ? "HomeTestimonial__input--error" : ""
                }`}
              />
              <div className="HomeTestimonial__meta">
                {errors.text ? (
                  <span className="HomeTestimonial__error" role="alert">
                    {errors.text}
                  </span>
                ) : (
                  <span />
                )}
                <span className="HomeTestimonial__counter">
                  {form.text.length}/{HOMETESTIMONIAL_MAX_TEXT}
                </span>
              </div>
            </div>

            <div className="HomeTestimonial__bottom">
              <div className="HomeTestimonial__rating">
                <span className="HomeTestimonial__label HomeTestimonial__label--rating" id="HomeTestimonial-rating-label">
                  <FaStar className="HomeTestimonial__label-icon" aria-hidden="true" />
                  <span>
                    Rating<em className="HomeTestimonial__required"> *</em>
                  </span>
                </span>

                <div
                  className="HomeTestimonial__rating-row"
                  role="radiogroup"
                  aria-labelledby="HomeTestimonial-rating-label"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= shownRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        role="radio"
                        aria-checked={rating === star}
                        aria-label={`${star} star${star > 1 ? "s" : ""}`}
                        className={`HomeTestimonial__rate ${
                          active ? "HomeTestimonial__rate--active" : ""
                        }`}
                        onMouseEnter={() => setHoverRating(star)}
                        onFocus={() => setHoverRating(star)}
                        onBlur={() => setHoverRating(0)}
                        onClick={() => handleRating(star)}
                      >
                        {active ? <FaStar /> : <FaRegStar />}
                      </button>
                    );
                  })}
                  <span className="HomeTestimonial__rating-text" aria-live="polite">
                    {HomeTestimonialRatingLabels[shownRating]}
                  </span>
                </div>

                {errors.rating && (
                  <span className="HomeTestimonial__error" role="alert">
                    {errors.rating}
                  </span>
                )}
              </div>

              <button type="submit" className="HomeTestimonial__submit" disabled={submitting}>
                <FaPaperPlane className="HomeTestimonial__submit-icon" aria-hidden="true" />
                <span>{submitting ? "Submitting..." : "Submit Testimonial"}</span>
              </button>
            </div>

            {submitError && (
              <p className="HomeTestimonial__error" role="alert">
                {submitError}
              </p>
            )}

            <p
              className={`HomeTestimonial__success ${
                success ? "HomeTestimonial__success--visible" : ""
              }`}
              role="status"
              aria-live="polite"
            >
              {success && (
                <>
                  <FaCheckCircle aria-hidden="true" /> Thank you! Your testimonial has been submitted for review.
                </>
              )}
            </p>

            <p className="HomeTestimonial__note">
              <FaLock aria-hidden="true" />
              <span>Your email and phone number are never shown publicly.</span>
            </p>
          </form>
        </div>

        {/* curved bottom edge */}
        <svg
          className="HomeTestimonial__wave"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="HomeTestimonial__wave-back"
            d="M0,52 C260,112 520,8 800,44 C1060,78 1240,26 1440,56 L1440,120 L0,120 Z"
          />
          <path
            className="HomeTestimonial__wave-front"
            d="M0,76 C240,112 500,40 780,68 C1050,96 1230,56 1440,84 L1440,120 L0,120 Z"
          />
        </svg>
      </div>

      {/* =====================  BOTTOM: TESTIMONIAL CARDS  ===================== */}
      <div className="HomeTestimonial__reviews" ref={reviewsRef}>
        <div className="HomeTestimonial__reviews-head">
          <span className="HomeTestimonial__badge">Customer Testimonials</span>
          <h2 className="HomeTestimonial__reviews-title">
            What Our <span className="HomeTestimonial__title-accent">Customers</span> Say
          </h2>
          <p className="HomeTestimonial__reviews-lead">
            Real experiences from our happy customers who have switched to clean,
            renewable energy with {HOMETESTIMONIAL_BRAND}.
          </p>
        </div>

        <div
          className="HomeTestimonial__slider"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          aria-roledescription="carousel"
          aria-label="Customer testimonials"
        >
          <div
            className="HomeTestimonial__viewport"
            onPointerDown={handleSwipeStart}
            onPointerUp={handleSwipeEnd}
            onPointerCancel={() => {
              swipeStartRef.current = null;
            }}
          >
            <div
              className="HomeTestimonial__track"
              onTransitionEnd={handleTrackTransitionEnd}
              style={{
                "--HomeTestimonial-per-view": perView,
                transform: `translateX(-${activeIndex * (100 / perView)}%)`,
                transition: animate ? undefined : "none",
              }}
            >
              {loopSlides.map((review, index) => {
                const isClone = index >= total;
                const visible =
                  !isClone && index >= activeIndex && index < activeIndex + perView;
                return (
                  <article
                    className="HomeTestimonial__slide"
                    key={isClone ? `${review.id}-clone` : review.id}
                    aria-hidden={!visible}
                    aria-roledescription="slide"
                  >
                    <div
                      className={`HomeTestimonial__card ${
                        review.id === freshId ? "HomeTestimonial__card--fresh" : ""
                      }`}
                    >
                      <FaQuoteLeft className="HomeTestimonial__quote" aria-hidden="true" />

                      <div className="HomeTestimonial__avatar">
                        {review.image ? (
                          <img
                            src={review.image}
                            alt={review.name}
                            className="HomeTestimonial__avatar-img"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <span className="HomeTestimonial__avatar-initials" aria-hidden="true">
                            {getHomeTestimonialInitials(review.name)}
                          </span>
                        )}
                      </div>

                      <h3 className="HomeTestimonial__name">{review.name}</h3>

                      {review.city && (
                        <p className="HomeTestimonial__city">
                          <FaMapMarkerAlt aria-hidden="true" />
                          <span>{review.city}</span>
                        </p>
                      )}

                      <HomeTestimonialStars value={review.rating} />

                      <p className="HomeTestimonial__text">{review.text}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Controls */}
          <div className="HomeTestimonial__controls">
            <button
              type="button"
              className="HomeTestimonial__arrow"
              onClick={goPrev}
              aria-label="Previous testimonial"
            >
              <FaChevronLeft />
            </button>

            <div className="HomeTestimonial__dots" role="tablist" aria-label="Choose testimonial position">
              {Array.from({ length: total }).map((_, dot) => (
                <button
                  key={dot}
                  type="button"
                  role="tab"
                  aria-selected={dot === activeIndex % total}
                  aria-label={`Go to testimonial ${dot + 1}`}
                  className={`HomeTestimonial__dot ${
                    dot === activeIndex % total ? "HomeTestimonial__dot--active" : ""
                  }`}
                  onClick={() => {
                    setAnimate(true);
                    setActiveIndex(dot);
                  }}
                />
              ))}
            </div>

            <button
              type="button"
              className="HomeTestimonial__arrow"
              onClick={goNext}
              aria-label="Next testimonial"
            >
              <FaChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeTestimonial;