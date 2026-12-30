
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaLeaf,
  FaRecycle,
  FaShieldAlt,
  FaTools,
  FaUsers,
  FaCertificate,
  FaAward,
  FaArrowRight,
} from "react-icons/fa";

import aboutImage from "../../assets/homesolar-2.png";
import "./HomeMainTwo.css";

/* Becomes true once the element scrolls into view */
const useInView = (threshold = 0.25) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (!("IntersectionObserver" in window)) {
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
      { threshold }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
};

/* Counts from 0 to end once start becomes true */
const useCountUp = (end, start, duration = 2000, delay = 300) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return undefined;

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
  }, [end, start, duration, delay]);

  return value;
};

const features = [
  {
    icon: <FaLeaf />,
    title: "Lower Energy Bills",
    text: "Save up to 70% on your electricity bills, every single month.",
  },
  {
    icon: <FaRecycle />,
    title: "Clean & Green Energy",
    text: "Reduce your carbon footprint for a cleaner planet.",
  },
  {
    icon: <FaShieldAlt />,
    title: "Trusted Experts",
    text: "Certified and experienced solar professionals.",
  },
  {
    icon: <FaTools />,
    title: "End-to-End Support",
    text: "From consultation to installation and maintenance.",
  },
];

const HomeMainTwo = () => {
  const [whyRef, whyInView] = useInView(0.2);
  const [aboutRef, aboutInView] = useInView(0.25);

  const customers = useCountUp(250, aboutInView, 2200, 500);
  const quality = useCountUp(100, aboutInView, 2200, 600);
  const years = useCountUp(10, aboutInView, 1800, 700);

  const visible = (flag) =>
    flag ? " HomeMainTwo-visible" : "";

  return (
    <section className="HomeMainTwo" id="HomeMainTwo">

      <span
        className="HomeMainTwo-blob HomeMainTwo-blob-one"
        aria-hidden="true"
      />

      <span
        className="HomeMainTwo-blob HomeMainTwo-blob-two"
        aria-hidden="true"
      />

      <div className="HomeMainTwo-container">

        {/* WHY CHOOSE US */}
        <div className="HomeMainTwo-why" ref={whyRef}>

          <div
            className={
              "HomeMainTwo-heading HomeMainTwo-reveal" +
              visible(whyInView)
            }
          >
            <span className="HomeMainTwo-badge">
              WHY CHOOSE US
            </span>

            <h2 className="HomeMainTwo-title">
              Why Choose{" "}
              <span className="HomeMainTwo-title-green">
                Solarex?
              </span>
            </h2>

            <p className="HomeMainTwo-subtitle">
             Solarex is your trusted partner for smart, sustainable, and energy-efficient solutions in all over odisha. Specializing in Solar Panel Installation and EV Charging Solutions, we are committed to helping homes and businesses transition towards a cleaner and greener future. From high-performance rooftop solar systems to reliable EV charging station installations, Solarex delivers quality products, professional installation, and dependable support at every step in odisha.
            </p>
          </div>

          <div className="HomeMainTwo-features">
            {features.map((item, index) => (
              <div
                key={item.title}
                className={
                  "HomeMainTwo-feature HomeMainTwo-reveal" +
                  visible(whyInView)
                }
                style={{
                  "--HomeMainTwo-delay": `${200 + index * 130}ms`,
                }}
              >
                <span className="HomeMainTwo-feature-icon">
                  <span className="HomeMainTwo-feature-icon-inner">
                    {item.icon}
                  </span>
                </span>

                <h3 className="HomeMainTwo-feature-title">
                  {item.title}
                </h3>

                <p className="HomeMainTwo-feature-text">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ABOUT US */}
        <div className="HomeMainTwo-about" ref={aboutRef}>

          <div
            className={
              "HomeMainTwo-about-visual HomeMainTwo-reveal-left" +
              visible(aboutInView)
            }
          >
            <div className="HomeMainTwo-image-float">
              <div className="HomeMainTwo-image-wrap">
                <img
                  src='https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/homesolar-2.webp'
                  alt="Solarex technician installing rooftop solar panels"
                  className="HomeMainTwo-image"
                />
              </div>
            </div>

            <div className="HomeMainTwo-experience">
              <div className="HomeMainTwo-experience-inner">
                <FaAward className="HomeMainTwo-experience-icon" />

                <div>
                  <h4 className="HomeMainTwo-experience-number">
                    {years}+ Years
                  </h4>

                  <p className="HomeMainTwo-experience-label">
                    of Experience
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div
            className={
              "HomeMainTwo-about-content HomeMainTwo-reveal-right" +
              visible(aboutInView)
            }
          >
            <span className="HomeMainTwo-badge">
              ABOUT US
            </span>

            <h2 className="HomeMainTwo-about-title">
              Your Local{" "}
              <span className="HomeMainTwo-title-green">
                Solar Energy Partner
              </span>
            </h2>

            <p className="HomeMainTwo-about-text">
              Odisha is a prime location for harvesting clean solar 
              energy while significantly cutting down on rising electricity costs. 
              By installing a Solar Rooftop from Solarex company in Dhenkanal, 
              homeowners can enjoy energy independence and a cooler home environment. 
              With the PM Surya Ghar Muft Bijli Yojana, the financial barrier has vanished, 
              offering massive subsidies of up to ₹1,38,000 along with the Odisha state subsidy. 
              As the Best Solar Company in Dhenkanal, Solarex specializes in providing high-efficiency residential solar
               solutions in Dhenkanal, ensuring you have a seamless transition from the grid to solar. Investing in Solar Company in Dhenkanal, Odisha 
               today guarantees long-term savings and marks a step towards a greener future for our city.
              
            </p>

            {/* STATS */}
            <div className="HomeMainTwo-stats">

              <div className="HomeMainTwo-stat">
                <FaUsers className="HomeMainTwo-stat-icon" />

                <div>
                  <h4 className="HomeMainTwo-stat-number">
                    {customers}+
                  </h4>

                  <p className="HomeMainTwo-stat-label">
                    Happy Customers
                  </p>
                </div>
              </div>

              <div className="HomeMainTwo-stat">
                <FaCertificate className="HomeMainTwo-stat-icon" />

                <div>
                  <h4 className="HomeMainTwo-stat-number">
                    {quality}%
                  </h4>

                  <p className="HomeMainTwo-stat-label">
                    Quality Installation
                  </p>
                </div>
              </div>

              <div className="HomeMainTwo-stat">
                <FaLeaf className="HomeMainTwo-stat-icon" />

                <div>
                  <h4 className="HomeMainTwo-stat-number HomeMainTwo-stat-number-text">
                    Eco-Friendly
                  </h4>

                  <p className="HomeMainTwo-stat-label">
                    Solutions
                  </p>
                </div>
              </div>

            </div>

            {/* LEARN MORE - ABOUT PAGE */}
            <Link
              to="/about"
              className="HomeMainTwo-btn"
            >
              Learn More
              <FaArrowRight className="HomeMainTwo-btn-arrow" />
            </Link>

          </div>
        </div>

      </div>
    </section>
  );
};

export default HomeMainTwo;
