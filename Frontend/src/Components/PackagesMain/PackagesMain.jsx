import React, { useEffect, useRef, useState } from "react";
import {
  FaHome,
  FaBuilding,
  FaIndustry,
  FaCheckCircle,
  FaArrowRight,
  FaStar,
  FaWhatsapp,
} from "react-icons/fa";
import "./PackagesMain.css";

/* ---------- CONFIG ---------- */
const WHATSAPP_NUMBER = "917205303511"; // country code 91 + 10 digit number
const BRAND = "Famous Power";

/* Premium images (swap with your own files e.g. import img from "../assets/..") */
const IMAGES = {
  residential:
    "https://images.unsplash.com/photo-1558449028-b53a39d100fc?auto=format&fit=crop&w=1200&q=80",
  commercial:
    "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80",
  industrial:
    "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
  panel:
    "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=800&q=80",
};

const PACKAGES = [
  {
    id: "residential",
    title: "Residential Package",
    desc: "Perfect for homes and small families.",
    icon: <FaHome />,
    image: IMAGES.residential,
    popular: false,
    features: [
      "System Size: 1 kW – 10 kW",
      "Monthly Savings: Up to 90%",
      "Warranty: 25 Years (Panels)",
      "Best For: Homes, Villas, Apartments",
    ],
    price: 65000,
  },
  {
    id: "commercial",
    title: "Commercial Package",
    desc: "Ideal for offices, shops, and institutions.",
    icon: <FaBuilding />,
    image: IMAGES.commercial,
    popular: true,
    features: [
      "System Size: 10 kW – 100 kW",
      "Monthly Savings: Up to 85%",
      "Warranty: 25 Years (Panels)",
      "Best For: Offices, Schools, Hospitals",
    ],
    price: 650000,
  },
  {
    id: "industrial",
    title: "Industrial Package",
    desc: "High-capacity solutions for large businesses.",
    icon: <FaIndustry />,
    image: IMAGES.industrial,
    popular: false,
    features: [
      "System Size: 100 kW – 1 MW+",
      "Monthly Savings: Up to 80%",
      "Warranty: 25 Years (Panels)",
      "Best For: Factories, Warehouses, Plants",
    ],
    price: 5500000,
  },
];

const COMPARISON_ROWS = [
  ["System Size", "1 – 10 kW", "10 – 100 kW", "100 kW – 1 MW+"],
  ["Monthly Savings", "Up to 90%", "Up to 85%", "Up to 80%"],
  ["Panel Warranty", "25 Years", "25 Years", "25 Years"],
  ["Installation Time", "3 – 7 Days", "7 – 15 Days", "15 – 30 Days"],
  ["Suitable For", "Homes & Villas", "Offices & Institutions", "Factories & Large Units"],
];

/* ---------- HOOKS ---------- */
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

const PriceCounter = ({ value, start }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    const duration = 1800;
    const startTime = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [start, value]);

  return <>{count.toLocaleString("en-IN")}</>;
};

/* ---------- COMPONENT ---------- */
const PackagesMain = () => {
  const [sectionRef, sectionInView] = useInView(0.1);
  const [compareRef, compareInView] = useInView(0.15);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  const handleQuote = (pkgTitle) => {
    const message = `Hello ${BRAND}, I am interested in the ${pkgTitle}. Please share a quick quote.`;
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
    <section className={`PackagesMain ${loaded ? "PackagesMain-loaded" : ""}`}>
      <div className="PackagesMain-bg-shape PackagesMain-bg-shape-1"></div>
      <div className="PackagesMain-bg-shape PackagesMain-bg-shape-2"></div>

      <div className="PackagesMain-container">
        {/* ---------- HEADER ---------- */}
        <div className="PackagesMain-header">
          <span className="PackagesMain-tag">Our Packages</span>
          <h2 className="PackagesMain-title">
            Choose the Right <span>Solar Package</span> for You
          </h2>
          <p className="PackagesMain-subtitle">
            Flexible, affordable, and customized solar solutions by {BRAND} for every need.
          </p>
        </div>

        {/* ---------- PACKAGE CARDS ---------- */}
        <div className="PackagesMain-grid" ref={sectionRef}>
          {PACKAGES.map((pkg, index) => (
            <div
              key={pkg.id}
              className={`PackagesMain-card ${pkg.popular ? "PackagesMain-card-popular" : ""} ${
                sectionInView ? "PackagesMain-card-show" : ""
              }`}
              style={{ transitionDelay: `${index * 150}ms` }}
            >
              {pkg.popular && (
                <div className="PackagesMain-popular-badge">
                  <FaStar /> Most Popular
                </div>
              )}

              <div className="PackagesMain-card-image">
                <img src={pkg.image} alt={pkg.title} loading="lazy" onError={handleImgError} />
                <div className="PackagesMain-card-image-overlay"></div>
              </div>

              <div className="PackagesMain-card-body">
                <div className="PackagesMain-card-head">
                  <div className="PackagesMain-card-icon">{pkg.icon}</div>
                  <div>
                    <h3 className="PackagesMain-card-title">{pkg.title}</h3>
                    <p className="PackagesMain-card-desc">{pkg.desc}</p>
                  </div>
                </div>

                <ul className="PackagesMain-features">
                  {pkg.features.map((f) => (
                    <li key={f} className="PackagesMain-feature">
                      <FaCheckCircle />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="PackagesMain-card-footer">
                  <div className="PackagesMain-price-box">
                    <span className="PackagesMain-price-label">Starting From</span>
                    <strong className="PackagesMain-price">
                      ₹ <PriceCounter value={pkg.price} start={sectionInView} />
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="PackagesMain-quote-btn"
                    onClick={() => handleQuote(pkg.title)}
                  >
                    <FaWhatsapp className="PackagesMain-quote-wa" />
                    Get Quote <FaArrowRight />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ---------- COMPARISON ---------- */}
        <div
          className={`PackagesMain-compare ${compareInView ? "PackagesMain-compare-show" : ""}`}
          ref={compareRef}
        >
          <div className="PackagesMain-compare-left">
            <div className="PackagesMain-compare-text">
              <h3 className="PackagesMain-compare-title">
                Package <span>Comparison</span>
              </h3>
              <p className="PackagesMain-compare-desc">
                A quick comparison to help you choose the right plan for your needs.
              </p>
            </div>
            <div className="PackagesMain-compare-visual">
              <div className="PackagesMain-sun"></div>
              <img
                src={IMAGES.panel}
                alt="Solar panel"
                className="PackagesMain-compare-img"
                loading="lazy"
                onError={handleImgError}
              />
            </div>
          </div>

          <div className="PackagesMain-table-wrap">
            <table className="PackagesMain-table">
              <thead>
                <tr>
                  <th>Features</th>
                  <th>
                    <FaHome /> Residential
                  </th>
                  <th>
                    <FaBuilding /> Commercial
                  </th>
                  <th>
                    <FaIndustry /> Industrial
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row[0]}>
                    <td>{row[0]}</td>
                    <td>{row[1]}</td>
                    <td>{row[2]}</td>
                    <td>{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PackagesMain;