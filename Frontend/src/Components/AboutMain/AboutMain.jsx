import React, { useEffect, useRef, useState } from "react";
import {
  FaUsers,
  FaCog,
  FaLeaf,
  FaAward,
  FaBullseye,
  FaEye,
  FaSolarPanel,
} from "react-icons/fa";

/* Image: src/assets/about-1.png */
import AboutMainImage from "../../assets/about-1.png";

import "./AboutMain.css";

/* ---------- Content ---------- */
const ABOUTMAIN_BRAND = "Famous-Power";

const AboutMainStats = [
  { icon: FaUsers, end: 250, suffix: "+", label: "Happy Customers" },
  { icon: FaCog, end: 500, suffix: "+", label: "Projects Completed" },
  { icon: FaLeaf, end: 70, suffix: "%", label: "Lower Energy Bills" },
  { icon: FaAward, end: 100, suffix: "%", label: "Customer Satisfaction" },
];

const AboutMainCards = [
  {
    icon: FaBullseye,
    title: "Our Mission",
    text: "To make clean and affordable solar energy accessible to every home and business, reducing carbon emissions and building a sustainable future.",
  },
  {
    icon: FaEye,
    title: "Our Vision",
    text: "To be a trusted leader in the solar industry by delivering innovative, reliable, and eco-friendly energy solutions across India.",
  },
];

/* ---------- Hook: run once when the section scrolls into view ---------- */
const useAboutMainInView = () => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, inView];
};

/* ---------- Counter: counts from 0 to `end` smoothly ---------- */
const AboutMainCounter = ({ end, suffix = "", start, duration = 2200 }) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return undefined;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      setValue(end);
      return undefined;
    }

    let frame = 0;
    let startTime = null;

    const step = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); /* easeOutCubic */
      setValue(Math.round(end * eased));
      if (progress < 1) frame = window.requestAnimationFrame(step);
    };

    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [start, end, duration]);

  return (
    <span className="AboutMain__count">
      {value}
      {suffix}
    </span>
  );
};

/* ---------- Component ---------- */
const AboutMain = () => {
  const [sectionRef, inView] = useAboutMainInView();

  return (
    <section
      ref={sectionRef}
      className={`AboutMain ${inView ? "AboutMain--visible" : ""}`}
      aria-labelledby="AboutMain-title"
    >
      <div className="AboutMain__container">
        {/* ===== Top: image + content ===== */}
        <div className="AboutMain__grid">
          {/* Image */}
          <div
            className="AboutMain__media AboutMain__reveal AboutMain__reveal--left"
            style={{ "--AboutMain-delay": "0.05s" }}
          >
            <span className="AboutMain__glow" aria-hidden="true" />
            <span className="AboutMain__ring" aria-hidden="true" />

            <div className="AboutMain__frame">
              <img
                src={AboutMainImage}
                alt={`Home with rooftop solar panels installed by ${ABOUTMAIN_BRAND}`}
                className="AboutMain__image"
                loading="lazy"
                decoding="async"
              />
              <span className="AboutMain__shade" aria-hidden="true" />
            </div>

            <div className="AboutMain__chip">
              <span className="AboutMain__chip-icon" aria-hidden="true">
                <FaAward />
              </span>
              <span className="AboutMain__chip-text">
                <strong>Certified</strong>
                <small>Solar Experts</small>
              </span>
            </div>

            <div className="AboutMain__experience">
              <span className="AboutMain__experience-icon" aria-hidden="true">
                <FaSolarPanel />
              </span>
              <span className="AboutMain__experience-text">
                <strong>
                  <AboutMainCounter end={10} suffix="+" start={inView} duration={1800} /> Years
                </strong>
                <small>of Experience</small>
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="AboutMain__content">
            <span
              className="AboutMain__tag AboutMain__reveal"
              style={{ "--AboutMain-delay": "0.15s" }}
            >
              About {ABOUTMAIN_BRAND}
            </span>

            <h2
              id="AboutMain-title"
              className="AboutMain__title AboutMain__reveal"
              style={{ "--AboutMain-delay": "0.25s" }}
            >
              Your Trusted Partner in
              <span className="AboutMain__title-accent"> Solar Energy</span>
            </h2>

            <p
              className="AboutMain__text AboutMain__reveal"
              style={{ "--AboutMain-delay": "0.35s" }}
            >
              <strong>{ABOUTMAIN_BRAND}</strong> is a leading renewable energy company
              dedicated to providing high-quality, cost-effective, and sustainable
              solar solutions for homes, businesses, and industries. With a team of
              certified experts and years of experience, we help you reduce
              electricity <strong>costs and move</strong> towards a cleaner, greener
              future.
            </p>

            <ul className="AboutMain__stats">
              {AboutMainStats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <li
                    key={stat.label}
                    className="AboutMain__stat AboutMain__reveal"
                    style={{ "--AboutMain-delay": `${0.45 + index * 0.1}s` }}
                  >
                    <span className="AboutMain__stat-icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <span className="AboutMain__stat-number">
                      <AboutMainCounter end={stat.end} suffix={stat.suffix} start={inView} />
                    </span>
                    <span className="AboutMain__stat-label">{stat.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* ===== Bottom: mission + vision ===== */}
        <div
          className="AboutMain__cards AboutMain__reveal AboutMain__reveal--zoom"
          style={{ "--AboutMain-delay": "0.3s" }}
        >
          {AboutMainCards.map((card) => {
            const Icon = card.icon;
            return (
              <article className="AboutMain__card" key={card.title}>
                <span className="AboutMain__card-icon" aria-hidden="true">
                  <Icon />
                </span>
                <div className="AboutMain__card-body">
                  <h3 className="AboutMain__card-title">{card.title}</h3>
                  <p className="AboutMain__card-text">{card.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AboutMain;