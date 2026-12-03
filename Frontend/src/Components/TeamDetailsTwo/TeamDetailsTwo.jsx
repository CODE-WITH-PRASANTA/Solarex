
import React, { useEffect, useRef, useState } from "react";
import "./TeamDetailsTwo.css";

const TeamDetailsTwo = () => {
  const sectionRef = useRef(null);
  const alertTimer = useRef(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const elements = section.querySelectorAll(".tdt-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("tdt-visible");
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

  // Clear alert timer when component unmounts
  useEffect(() => {
    return () => {
      if (alertTimer.current) {
        clearTimeout(alertTimer.current);
      }
    };
  }, []);

  const showSuccessAlert = () => {
    setSubmitted(true);

    if (alertTimer.current) {
      clearTimeout(alertTimer.current);
    }

    alertTimer.current = setTimeout(() => {
      setSubmitted(false);
    }, 5000);
  };

  const closeSuccessAlert = () => {
    setSubmitted(false);

    if (alertTimer.current) {
      clearTimeout(alertTimer.current);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const form = e.currentTarget;

    // Show success notification
    showSuccessAlert();

    // Reset all form fields
    form.reset();
  };

  return (
    <>
      <section className="tdt-section" ref={sectionRef}>
        <div className="tdt-container">

          <span className="tdt-decoration tdt-decoration-one" />
          <span className="tdt-decoration tdt-decoration-two" />

          {/* Heading */}
          <div className="tdt-heading tdt-reveal">
            <span className="tdt-eyebrow">
              <span className="tdt-eyebrow-icon">↗</span>
              SEND MESSAGE
            </span>

            <h2>
              Get a Free <span>Quote</span>
            </h2>

            <p>
              Have a project in mind? Tell us about it and let’s create
              something extraordinary together.
            </p>
          </div>

          {/* Contact Form */}
          <form className="tdt-form" onSubmit={handleSubmit}>
            <div className="tdt-fields">

              <div className="tdt-field tdt-reveal">
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  aria-label="Name"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="tdt-field tdt-reveal">
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  aria-label="Email"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="tdt-field tdt-reveal">
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone"
                  aria-label="Phone"
                  autoComplete="tel"
                  pattern="[0-9+\-\s()]{7,18}"
                  required
                />
              </div>

              <div className="tdt-field tdt-reveal">
                <input
                  type="text"
                  name="subject"
                  placeholder="Subject"
                  aria-label="Subject"
                  required
                />
              </div>

              <div className="tdt-field tdt-message-field tdt-reveal">
                <textarea
                  name="message"
                  placeholder="Write a Message"
                  aria-label="Write a Message"
                  required
                />
              </div>

            </div>

            {/* Submit Button */}
            <div className="tdt-submit-wrap tdt-reveal">
              <button type="submit" className="tdt-submit-btn">
                <span>Submit Now</span>
                <span className="tdt-btn-arrow">↗</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Green Success Alert */}
      {submitted && (
        <div className="tdt-alert-wrapper">
          <div
            className="tdt-success-alert"
            role="status"
            aria-live="polite"
          >
            <div className="tdt-alert-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12.5l4.5 4.5L19 7" />
              </svg>
            </div>

            <div className="tdt-alert-content">
              <h3>Success!</h3>
              <p>
                Your query has been submitted successfully.
                Our team will contact you shortly.
              </p>
            </div>

            <button
              type="button"
              className="tdt-alert-close"
              onClick={closeSuccessAlert}
              aria-label="Close notification"
            >
              ×
            </button>

            <span className="tdt-alert-progress" />
          </div>
        </div>
      )}
    </>
  );
};

export default TeamDetailsTwo;
