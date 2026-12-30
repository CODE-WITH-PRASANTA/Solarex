
import React, { useEffect, useState } from "react";
import {
  FaRegCheckCircle,
  FaHome,
  FaCoins,
  FaArrowRight,
  FaLeaf,
  FaAward,
  FaShieldAlt,
  FaBolt,
} from "react-icons/fa";

import { Link } from "react-router-dom";
import homeSolar from "../../assets/homesolar.png";
import "./HomeMain.css";

/* Counts from 0 to end when the page loads */
const useCountUp = (end, duration = 2200, delay = 500) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      setValue(end);
      return undefined;
    }

    let frameId;
    let startTime;

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const tick = (now) => {
      if (!startTime) startTime = now;

      const progress = Math.min(
        (now - startTime) / duration,
        1
      );

      setValue(Math.round(easeOutCubic(progress) * end));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    const timerId = setTimeout(() => {
      frameId = requestAnimationFrame(tick);
    }, delay);

    return () => {
      clearTimeout(timerId);
      cancelAnimationFrame(frameId);
    };
  }, [end, duration, delay]);

  return value;
};

const HomeMain = () => {
  const homes = useCountUp(540, 2000, 600);
  const savings = useCountUp(26000, 2400, 700);
  const reduction = useCountUp(70, 2200, 900);

  // WhatsApp Configuration
  const whatsappNumber = "9827658163"; // Replace with your actual WhatsApp number

  const whatsappMessage = encodeURIComponent(
    "Hello Solarex! I am interested in getting a free solar installation quote. Please share more details."
  );

  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <section className="HomeMain" id="HomeMain">

      {/* Background decoration */}
      <span
        className="HomeMain-blob HomeMain-blob-one"
        aria-hidden="true"
      />

      <span
        className="HomeMain-blob HomeMain-blob-two"
        aria-hidden="true"
      />

      <FaLeaf
        className="HomeMain-leaf HomeMain-leaf-top-left"
        aria-hidden="true"
      />

      <FaLeaf
        className="HomeMain-leaf HomeMain-leaf-top-right"
        aria-hidden="true"
      />

      <FaLeaf
        className="HomeMain-leaf HomeMain-leaf-bottom-left"
        aria-hidden="true"
      />

      <FaLeaf
        className="HomeMain-leaf HomeMain-leaf-bottom-right"
        aria-hidden="true"
      />

      <div className="HomeMain-container">

        {/* LEFT CONTENT */}
        <div className="HomeMain-content">

          <div className="HomeMain-badge">
            <FaRegCheckCircle className="HomeMain-badge-icon" />
            <span>Trusted by 250+ Indian Homeowners</span>
          </div>

          <h1 className="HomeMain-title">
            <span className="HomeMain-title-dark">
              Power your home.
            </span>

            <span className="HomeMain-title-green">
              Protect your future.
            </span>
          </h1>

          <p className="HomeMain-text">
            Cut your bills, gain energy independence, and invest in clean,
            renewable power with <strong>Solarex</strong>, India's
            trusted solar specialists.
          </p>

          {/* STATS */}
          <div className="HomeMain-stats">

            <div className="HomeMain-stat">

              <span className="HomeMain-stat-icon">
                <FaHome />
              </span>

              <div className="HomeMain-stat-info">
                <h3 className="HomeMain-stat-number">
                  {homes.toLocaleString("en-IN")}+
                </h3>

                <p className="HomeMain-stat-label">
                  Homes Powered
                  <br />
                  Across India
                </p>
              </div>

            </div>

            <div className="HomeMain-stat">

              <span className="HomeMain-stat-icon">
                <FaCoins />
              </span>

              <div className="HomeMain-stat-info">
                <h3 className="HomeMain-stat-number">
                  ₹{savings.toLocaleString("en-IN")}+
                </h3>

                <p className="HomeMain-stat-label">
                  Average Annual
                  <br />
                  Savings
                </p>
              </div>

            </div>

          </div>

          {/* ACTION BUTTONS */}
          <div className="HomeMain-actions">

            {/* GET FREE QUOTE - WHATSAPP */}
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="HomeMain-btn HomeMain-btn-primary"
              aria-label="Get your free solar quote on WhatsApp"
            >
              Get Your Free Quote
              <FaArrowRight className="HomeMain-btn-arrow" />
            </a>

            {/* VIEW PACKAGES - RESIDENTIAL PAGE */}
            <Link
              to="/packages/residential"
              className="HomeMain-btn HomeMain-btn-outline"
            >
              View Solar Packages
            </Link>

          </div>

          {/* CERTIFICATIONS */}
          <div className="HomeMain-certified">

            <p className="HomeMain-certified-title">
              ACCREDITED & CERTIFIED
            </p>

            <div className="HomeMain-certs">

              <span className="HomeMain-cert">
                <FaAward className="HomeMain-cert-icon" />
                MNRE
              </span>

              <span className="HomeMain-cert">
                <FaShieldAlt className="HomeMain-cert-icon" />
                BIS Certified
              </span>

              <span className="HomeMain-cert">
                <FaBolt className="HomeMain-cert-icon" />
                ISO 9001
              </span>

            </div>

          </div>

        </div>

        {/* RIGHT VISUAL */}
        <div className="HomeMain-visual">

          <div
            className="HomeMain-glow"
            aria-hidden="true"
          />

          <div className="HomeMain-image-float">

            <div className="HomeMain-image-wrap">

              <img
                src='https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/homesolar.webp'
                alt="Home powered by Solarex rooftop solar panels"
                className="HomeMain-image"
              />

            </div>

          </div>

          {/* FLOATING CARD */}
          <div className="HomeMain-float-card">

            <div className="HomeMain-float-card-inner">

              <div className="HomeMain-float-card-top">

                <h4 className="HomeMain-float-number">
                  {reduction}%
                </h4>

                <FaLeaf className="HomeMain-float-leaf" />

              </div>

              <p className="HomeMain-float-label">
                Energy Bill Reduction
              </p>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
};

export default HomeMain;
