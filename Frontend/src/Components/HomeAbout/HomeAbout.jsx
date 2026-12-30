
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./HomeAbout.css";

// Assets
import homeAbout1 from "../../assets/homeabout-1.png";
import homeAbout2 from "../../assets/homeabout-2.png";
import homeAbout3 from "../../assets/Home_About_img1.webp";
import homeAbout4 from "../../assets/Home_About_img2.webp";

const features = [
  {
    title: "Clean &",
    subtitle: "Renewable Energy",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.5 3.5C11 3 5 7.5 5 14c0 1.2.3 2.3.8 3.2L3 20.5l1.5 1 2.7-3c.9.5 1.9.8 3 .8 6.5 0 11-6 10.3-15.8zM9 16c1.5-3.5 4.5-6 8-7.5-2.5 2-4.5 4.5-5.5 8-.8.1-1.8-.1-2.5-.5z" />
      </svg>
    ),
  },
  {
    title: "Lower",
    subtitle: "Electricity Bills",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <ellipse cx="12" cy="6" rx="8" ry="3" />
        <path d="M4 8.5v3c0 1.7 3.6 3 8 3s8-1.3 8-3v-3c0 1.7-3.6 3-8 3s-8-1.3-8-3z" />
        <path d="M4 13.5v3c0 1.7 3.6 3 8 3s8-1.3 8-3v-3c0 1.7-3.6 3-8 3s-8-1.3-8-3z" />
      </svg>
    ),
  },
  {
    title: "Reliable &",
    subtitle: "Long-Lasting",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L4 5.5v6c0 5 3.4 9.3 8 10.5 4.6-1.2 8-5.5 8-10.5v-6L12 2zm-1.3 14.2l-3.5-3.5 1.4-1.4 2.1 2.1 5.1-5.1 1.4 1.4-6.5 6.5z" />
      </svg>
    ),
  },
  {
    title: "Eco-Friendly",
    subtitle: "& Sustainable",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M11 21v-8.1C8.5 12.6 6.6 10.5 6.6 8c0-.5 0-1 .1-1.4 2.7.1 4.9 1.5 5.3 4V21h-1zM13 21v-6c0-3 2.3-5.3 5.4-5.4.1.5.1.9.1 1.3 0 3-2.4 5.4-5.5 5.6V21h-.0z" />
        <path d="M12 4c.8 1 1.2 2.2 1.2 3.4-1-.4-1.8-.8-2.4-1.4.2-.8.6-1.5 1.2-2z" />
      </svg>
    ),
  },
];

const images = [
  { src: 'https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/homeabout-1.webp', alt: "Solarex rooftop solar home" },
  { src: 'https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/homeabout-2.webp', alt: "Solarex solar panel installation" },
  { src: 'https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/Home_About_img1-1.webp', alt: "Solarex solar inverter and battery" },
  { src: 'https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/Home_About_img2-1.webp', alt: "Solarex EV charging station" },
];

const HomeAbout = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  // WhatsApp Configuration
  const whatsappNumber = "919876543210"; // Replace with your actual WhatsApp number

  const whatsappMessage = encodeURIComponent(
    "Hello Solarex! I am interested in getting a free solar installation quote. Please share more details."
  );

  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  // Start animations when the section enters the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={`HomeAbout ${visible ? "HomeAbout-visible" : ""}`}
      ref={sectionRef}
      id="about"
    >
      {/* Decorative leaves */}
      <svg
        className="HomeAbout-leaf HomeAbout-leaf-top"
        viewBox="0 0 120 120"
      >
        <path
          d="M0 0c40 0 80 30 90 80-35 0-85-20-90-80z"
          fill="#43b02a"
        />
        <path
          d="M0 0c30 20 55 45 70 78"
          stroke="#2e8b1d"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M20 0c35 5 65 30 70 60-30-5-60-25-70-60z"
          fill="#6cc24a"
          opacity=".8"
        />
      </svg>

      <svg
        className="HomeAbout-leaf HomeAbout-leaf-left"
        viewBox="0 0 100 160"
      >
        <path
          d="M0 20c40 0 70 30 70 70-30 0-70-30-70-70z"
          fill="#5cb83a"
        />
        <path
          d="M0 80c35-5 70 20 75 60-35 0-75-25-75-60z"
          fill="#43b02a"
        />
      </svg>

      <div className="HomeAbout-container">

        {/* LEFT CONTENT */}
        <div className="HomeAbout-content">

          <span className="HomeAbout-badge HomeAbout-anim HomeAbout-delay-1">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
            </svg>
            About Solarex
          </span>

          <h2 className="HomeAbout-title HomeAbout-anim HomeAbout-delay-2">
            <span className="HomeAbout-title-dark">
              Solarex
            </span>

            <span className="HomeAbout-title-green">
              Solar Solutions
            </span>

            <svg
              className="HomeAbout-underline"
              viewBox="0 0 200 20"
              preserveAspectRatio="none"
            >
              <path
                d="M2 16 C 50 2, 130 0, 198 8"
                stroke="#1d9a1d"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </h2>

          <h3 className="HomeAbout-subtitle HomeAbout-anim HomeAbout-delay-3">
            Powering Homes, Businesses & a Greener Tomorrow
          </h3>

          <p className="HomeAbout-text HomeAbout-anim HomeAbout-delay-4">
            Solarex is a trusted solar energy company dedicated to
            delivering end-to-end solar solutions for homes, businesses, and
            industries. We help you reduce electricity costs, achieve energy
            independence, and contribute to a cleaner, greener planet with
            reliable and high-performance solar technology.
          </p>

          {/* FEATURES */}
          <div className="HomeAbout-features">
            {features.map((item, i) => (
              <div
                className="HomeAbout-feature HomeAbout-anim"
                style={{ "--i": i }}
                key={item.subtitle}
              >
                <div className="HomeAbout-feature-icon">
                  {item.icon}
                </div>

                <p className="HomeAbout-feature-text">
                  {item.title}
                  <br />
                  {item.subtitle}
                </p>
              </div>
            ))}
          </div>

          {/* NAVIGATION BUTTONS */}
          <div className="HomeAbout-buttons HomeAbout-anim HomeAbout-delay-6">

            {/* CONTACT US - EXISTING ROUTE */}
            <Link
              to="/contact"
              className="HomeAbout-btn HomeAbout-btn-primary"
            >
              Contact Us

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>

            {/* GET FREE QUOTE - WHATSAPP */}
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="HomeAbout-btn HomeAbout-btn-outline"
              aria-label="Get a free solar quote on WhatsApp"
            >
              Get a Free Quote

              <span className="HomeAbout-btn-bolt">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
                </svg>
              </span>
            </a>

          </div>
        </div>

        {/* RIGHT IMAGE GRID */}
        <div className="HomeAbout-gallery">
          {images.map((img, i) => (
            <div
              className={`HomeAbout-image-box HomeAbout-image-box-${i + 1}`}
              key={img.alt}
            >
              <img
                className="HomeAbout-image"
                src={img.src}
                alt={img.alt}
                loading="lazy"
              />

              <span className="HomeAbout-image-shine" />
            </div>
          ))}
        </div>

      </div>

      {/* BOTTOM SCENERY */}
      <div
        className="HomeAbout-scenery"
        aria-hidden="true"
      >
        <div className="HomeAbout-trees" />

        <svg
          className="HomeAbout-panels"
          viewBox="0 0 700 150"
          preserveAspectRatio="xMaxYMax meet"
        >
          <defs>
            <linearGradient
              id="HomeAboutPanelGrad"
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop offset="0" stopColor="#2a6fd6" />
              <stop offset="1" stopColor="#0c2c78" />
            </linearGradient>

            <radialGradient id="HomeAboutSunGrad">
              <stop offset="0" stopColor="#fff6c2" stopOpacity="1" />
              <stop offset="1" stopColor="#ffd45a" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle
            cx="260"
            cy="60"
            r="55"
            fill="url(#HomeAboutSunGrad)"
            className="HomeAbout-sun"
          />

          <g stroke="#e8f1ff" strokeWidth="2">
            <polygon
              points="0,130 70,95 330,70 270,115"
              fill="url(#HomeAboutPanelGrad)"
            />
            <polygon
              points="275,115 335,70 600,20 560,85"
              fill="url(#HomeAboutPanelGrad)"
            />
            <polygon
              points="565,85 605,20 700,5 700,70"
              fill="url(#HomeAboutPanelGrad)"
            />
          </g>

          <g stroke="#e8f1ff" strokeWidth="1" opacity=".7">
            <line x1="100" y1="112" x2="160" y2="78" />
            <line x1="190" y1="108" x2="240" y2="74" />
            <line x1="380" y1="95" x2="420" y2="45" />
            <line x1="470" y1="85" x2="500" y2="35" />
          </g>

          <g stroke="#cfd8e6" strokeWidth="5">
            <line x1="420" y1="150" x2="440" y2="85" />
            <line x1="640" y1="150" x2="650" y2="78" />
          </g>
        </svg>
      </div>
    </section>
  );
};

export default HomeAbout;
