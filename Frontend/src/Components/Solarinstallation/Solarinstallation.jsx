import React from "react";
import { Link } from "react-router-dom";
import VideoPoster from "../../assets/solar-installation-video-poster2.webp";
import "./Solarinstallation.css";

const features = [
  {
    icon: "⌂",
    title: <>Expert<br />Installation</>,
  },
  {
    icon: "✓",
    title: <>High Quality<br />Panels</>,
  },
  {
    icon: "ϟ",
    title: <>Maximum<br />Energy Savings</>,
  },
  {
    icon: "❧",
    title: <>A Greener<br />Tomorrow</>,
  },
];

const benefits = [
  {
    icon: "♙",
    title: "Reduce Electricity Bills",
    description: "Save more on your monthly power costs.",
  },
  {
    icon: "◢",
    title: "Go Green",
    description: "Contribute to a cleaner and healthier planet.",
  },
  {
    icon: "✦",
    title: "Long-Lasting Performance",
    description: "Enjoy reliable power for years to come.",
  },
  {
    icon: "⌂",
    title: "Increase Property Value",
    description: "Add more value to your home or business.",
  },
];

const Solarinstallation = () => {
  return (
    <section
      className="solar-installation"
      style={{
        "--solar-background": `url("${VideoPoster}")`,
      }}
    >
      <div className="solar-installation__background" />

      <div className="solar-installation__glow" />

      <div className="solar-installation__content">

        {/* HERO CONTENT */}

        <div className="solar-installation__hero">

          <div className="solar-installation__left">

            <div className="solar-installation__badge">
              <span></span>
            </div>

            <h1 className="solar-installation__heading">
              Professional
              <br />
              <span>Solar Panel</span> Installation
            </h1>

            <p className="solar-installation__description">
              Harness the power of the sun with our expert solar panel
              installation services. Get reliable, efficient and
              long-lasting solar solutions for your home and business.
            </p>

            {/* FEATURE CARDS */}

            <div className="solar-installation__features">
              {features.map((feature, index) => (
                <div
                  className="solar-installation__feature"
                  key={index}
                  style={{ "--delay": `${index * 0.12}s` }}
                >
                  <div className="solar-installation__feature-icon">
                    {feature.icon}
                  </div>

                  <h3>{feature.title}</h3>
                </div>
              ))}
            </div>

            {/* ACTION BUTTONS */}

            <div className="solar-installation__actions">

              <Link
                to="/contact"
                className="solar-installation__primary-btn"
              >
                <span className="solar-installation__calendar">▦</span>
                <span>Book a Free Consultation</span>
                <span className="solar-installation__arrow">→</span>
              </Link>

              <a
                href="#solar-benefits"
                className="solar-installation__video-btn"
              >
                <span className="solar-installation__play">▶</span>
                <span>Watch Our Process</span>
              </a>

            </div>
          </div>

          {/* DECORATIVE CURVE */}

          <div className="solar-installation__curve" />

        </div>

        {/* BENEFITS PANEL */}

        <div
          className="solar-installation__benefits"
          id="solar-benefits"
        >

          <div className="solar-installation__eyebrow">
            <span />
            WHY CHOOSE Solarex?
            <span />
          </div>

          <h2 className="solar-installation__benefits-heading">
            Smart Investment for a{" "}
            <span>Sustainable Future</span>
          </h2>

          <p className="solar-installation__benefits-subtitle">
            Our solar panel installation services are designed to give
            you maximum benefits with zero hassle.
          </p>

          <div className="solar-installation__benefit-grid">

            {benefits.map((benefit, index) => (
              <div
                className="solar-installation__benefit"
                key={index}
                style={{ "--delay": `${index * 0.15}s` }}
              >

                <div className="solar-installation__benefit-icon">
                  {benefit.icon}
                </div>

                <div className="solar-installation__benefit-info">
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </div>

              </div>
            ))}

          </div>

        </div>

      </div>

      <div className="solar-installation__bottom-glow" />

    </section>
  );
};

export default Solarinstallation;