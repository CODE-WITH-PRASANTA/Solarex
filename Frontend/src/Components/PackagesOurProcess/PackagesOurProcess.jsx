import React, { useEffect, useRef, useState } from "react";
import {
  FaClipboardList,
  FaDraftingCompass,
  FaTools,
  FaShieldAlt,
  FaHeadset,
  FaAngleRight,
  FaAngleDown,
  FaWhatsapp,
} from "react-icons/fa";
import "./PackagesOurProcess.css";

/* ---------- CONFIG ---------- */
const WHATSAPP_NUMBER = "917205303511"; // 91 + 10 digit number
const BRAND = "Famous Power";

/* Swap with your own image: import panel from "../assets/solar-panel.png" */
const PANEL_IMAGE =
  "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80";

const STEPS = [
  {
    id: 1,
    icon: <FaClipboardList />,
    title: "Consultation",
    text: "Understand your energy needs",
  },
  {
    id: 2,
    icon: <FaDraftingCompass />,
    title: "System Design",
    text: "Get a customized solar plan",
  },
  {
    id: 3,
    icon: <FaTools />,
    title: "Installation",
    text: "Professional and safe setup",
  },
  {
    id: 4,
    icon: <FaShieldAlt />,
    title: "Activation",
    text: "Start generating clean energy",
  },
  {
    id: 5,
    icon: <FaHeadset />,
    title: "After-Sales Support",
    text: "Ongoing maintenance and service",
  },
];

/* ---------- HOOK ---------- */
const useInView = (threshold = 0.2) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
};

/* ---------- COMPONENT ---------- */
const PackagesOurProcess = () => {
  const [stepsRef, stepsInView] = useInView(0.15);
  const [ctaRef, ctaInView] = useInView(0.2);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  const handleQuote = () => {
    const message = `Hello ${BRAND}, I want a free consultation and a customized solar quote.`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleImgError = (e) => {
    e.currentTarget.style.display = "none";
  };

  return (
    <section
      className={`PackagesOurProcess ${loaded ? "PackagesOurProcess-loaded" : ""}`}
    >
      <div className="PackagesOurProcess-bg-shape PackagesOurProcess-bg-shape-1"></div>
      <div className="PackagesOurProcess-bg-shape PackagesOurProcess-bg-shape-2"></div>

      <div className="PackagesOurProcess-container">
        {/* ---------- HEADER ---------- */}
        <div className="PackagesOurProcess-header">
          <span className="PackagesOurProcess-tag">Our Process</span>
          <h2 className="PackagesOurProcess-title">
            A Simple &amp; <span>Hassle-Free</span> Process
          </h2>
          <p className="PackagesOurProcess-subtitle">
            From consultation to installation, {BRAND} makes it easy for you to go solar.
          </p>
        </div>

        {/* ---------- STEPS ---------- */}
        <div className="PackagesOurProcess-steps" ref={stepsRef}>
          {STEPS.map((step, index) => (
            <React.Fragment key={step.id}>
              <div
                className={`PackagesOurProcess-step ${
                  stepsInView ? "PackagesOurProcess-step-show" : ""
                }`}
                style={{ transitionDelay: `${index * 160}ms` }}
              >
                <div className="PackagesOurProcess-step-icon">
                  <span className="PackagesOurProcess-step-ring"></span>
                  {step.icon}
                </div>
                <h3 className="PackagesOurProcess-step-title">
                  <b>{step.id}.</b> {step.title}
                </h3>
                <p className="PackagesOurProcess-step-text">{step.text}</p>
              </div>

              {index < STEPS.length - 1 && (
                <div
                  className={`PackagesOurProcess-arrow ${
                    stepsInView ? "PackagesOurProcess-arrow-show" : ""
                  }`}
                  style={{ transitionDelay: `${index * 160 + 120}ms` }}
                >
                  <FaAngleRight className="PackagesOurProcess-arrow-right" />
                  <FaAngleDown className="PackagesOurProcess-arrow-down" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* ---------- CTA BANNER ---------- */}
        <div
          className={`PackagesOurProcess-cta ${
            ctaInView ? "PackagesOurProcess-cta-show" : ""
          }`}
          ref={ctaRef}
        >
          <div className="PackagesOurProcess-cta-image">
            <img
              src={PANEL_IMAGE}
              alt="Solar panels by Famous Power"
              loading="lazy"
              onError={handleImgError}
            />
            <div className="PackagesOurProcess-cta-fade"></div>
          </div>

          <div className="PackagesOurProcess-cta-content">
            <h3 className="PackagesOurProcess-cta-title">
              Ready to Choose Your <span>Solar Package?</span>
            </h3>
            <p className="PackagesOurProcess-cta-text">
              Get a free consultation and a customized quote today.
            </p>
          </div>

          <button
            type="button"
            className="PackagesOurProcess-cta-btn"
            onClick={handleQuote}
          >
            <FaWhatsapp className="PackagesOurProcess-cta-btn-icon" />
            Get a Free Quote
            <FaAngleRight />
          </button>
        </div>
      </div>
    </section>
  );
};

export default PackagesOurProcess;