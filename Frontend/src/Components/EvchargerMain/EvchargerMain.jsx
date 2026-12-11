
import React, { useEffect } from "react";

import EVchargingIMG1 from "../../assets/Homeevcharge.png";
import EVchargingIMG2 from "../../assets/Evchargingimg2.webp";
import EVchargingIMG3 from "../../assets/EVchargingIMG3.webp";

import {
  FiZap,
  FiHome,
  FiBriefcase,
  FiTruck,
  FiShield,
  FiSmartphone,
  FiArrowRight,
  FiCheckCircle,
  FiActivity,
  FiPhoneCall,
  FiSun,
} from "react-icons/fi";

import "./EvchargerMain.css";

const WHATSAPP_NUMBER = "919000000000";
const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hello Solarex, I am interested in your EV charging solutions. Please share more details."
);

const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`;

const solutions = [
  {
    icon: <FiHome />,
    number: "01",
    title: "Home EV Charging",
    text: "Enjoy convenient overnight charging with an intelligent home charging solution designed around your daily routine.",
    image: EVchargingIMG1,
    features: [
      "Smart charging control",
      "Compact wall-mounted design",
      "Energy-efficient operation",
    ],
  },
  {
    icon: <FiBriefcase />,
    number: "02",
    title: "Workplace Charging",
    text: "Create a modern workplace with reliable EV charging infrastructure for employees, visitors and business vehicles.",
    image: EVchargingIMG2,
    features: [
      "Multiple charging points",
      "Smart energy management",
      "Scalable infrastructure",
    ],
  },
  {
    icon: <FiTruck />,
    number: "03",
    title: "Commercial Charging",
    text: "Build a future-ready charging destination for commercial properties, parking facilities and fleet operators.",
    image: EVchargingIMG3,
    features: [
      "Commercial-grade solutions",
      "Centralised monitoring",
      "Flexible installation options",
    ],
  },
];

const benefits = [
  {
    icon: <FiZap />,
    title: "Smart Charging",
    text: "Intelligent charging solutions that help you manage your energy consumption.",
  },
  {
    icon: <FiShield />,
    title: "Safety First",
    text: "Protection-focused charging systems designed for dependable operation.",
  },
  {
    icon: <FiSmartphone />,
    title: "Connected Control",
    text: "Monitor charging activity and manage compatible chargers through smart connectivity.",
  },
  {
    icon: <FiActivity />,
    title: "Energy Management",
    text: "Make better use of available electrical capacity with suitable load management.",
  },
];

const steps = [
  {
    number: "01",
    title: "Consultation",
    text: "Tell us about your EV, location and charging requirements.",
  },
  {
    number: "02",
    title: "Site Assessment",
    text: "We assess your electrical setup and recommend a suitable solution.",
  },
  {
    number: "03",
    title: "Installation",
    text: "Get your charging system installed by qualified professionals.",
  },
  {
    number: "04",
    title: "Start Charging",
    text: "Enjoy a convenient charging experience with ongoing support.",
  },
];

export default function EvchargerMain() {
  useEffect(() => {
    const elements = document.querySelectorAll(".evm-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("evm-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <main className="evm-page">
      {/* HERO */}
      <section className="evm-hero">
        <div className="evm-hero-pattern" />

        <div className="evm-container evm-hero-grid">
          <div className="evm-hero-content">
            <div className="evm-eyebrow evm-reveal">
              <span className="evm-eyebrow-icon">
                <FiZap />
              </span>
              SMART ELECTRIC VEHICLE CHARGING
            </div>

            <h1 className="evm-reveal">
              Power Your Drive.
              <span> Charge Your Future.</span>
            </h1>

            <p className="evm-hero-description evm-reveal">
              Make every journey smarter with advanced EV charging solutions
              for homes, workplaces and businesses. Discover convenient,
              reliable and future-ready electric vehicle charging.
            </p>

            <div className="evm-hero-actions evm-reveal">
              <a href="#evm-solutions" className="evm-btn evm-btn-primary">
                Explore Solutions <FiArrowRight />
              </a>

              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="evm-btn evm-btn-outline"
              >
                Get a Quote
              </a>
            </div>

            <div className="evm-hero-trust evm-reveal">
              <div className="evm-trust-item">
                <FiCheckCircle />
                <span>Smart Technology</span>
              </div>

              <div className="evm-trust-item">
                <FiCheckCircle />
                <span>Reliable Charging</span>
              </div>
            </div>
          </div>

          <div className="evm-hero-visual evm-reveal">
            <div className="evm-hero-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1300&q=90"
                alt="Electric vehicle charging at a modern charging station"
              />

              <div className="evm-image-shade" />

              <div className="evm-floating-card evm-floating-top">
                <span className="evm-floating-icon">
                  <FiZap />
                </span>

                <div>
                  <strong>Smart Energy</strong>
                  <small>Connected charging</small>
                </div>
              </div>

              <div className="evm-floating-card evm-floating-bottom">
                <div className="evm-live-dot" />

                <div>
                  <strong>Charging Smarter</strong>
                  <small>Built for tomorrow</small>
                </div>
              </div>
            </div>

            <div className="evm-hero-orbit evm-orbit-one" />
            <div className="evm-hero-orbit evm-orbit-two" />
          </div>
        </div>

        <div className="evm-hero-bottom">
          <div className="evm-container evm-hero-bottom-inner">
            <span>SMART MOBILITY</span>
            <span className="evm-bottom-line" />
            <span>INTELLIGENT ENERGY</span>
            <span className="evm-bottom-line" />
            <span>SUSTAINABLE FUTURE</span>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="evm-intro evm-section">
        <div className="evm-container evm-intro-grid">
          <div className="evm-intro-image evm-reveal">
            <img
              src="https://images.unsplash.com/photo-1624397640148-949b1732bb0a?auto=format&fit=crop&w=1100&q=85"
              alt="Electric vehicle charging equipment"
            />

            <div className="evm-intro-image-label">
              <span>
                <FiSun />
              </span>

              <div>
                <strong>Move Towards</strong>
                <small>Cleaner Mobility</small>
              </div>
            </div>
          </div>

          <div className="evm-intro-content evm-reveal">
            <span className="evm-section-tag">
              THE NEXT GENERATION OF MOBILITY
            </span>

            <h2>
              The Future of Driving
              <span> Starts With Better Charging.</span>
            </h2>

            <p>
              Electric mobility is changing how we travel. A dependable
              charging setup makes that transition easier. Solarex brings
              together modern charging technology and practical energy
              solutions to help you charge with confidence.
            </p>

            <p>
              Whether you need a charger for your home, office or commercial
              property, we help you explore the right charging setup for
              your requirements.
            </p>

            <div className="evm-intro-points">
              <div>
                <FiCheckCircle /> Charging solutions for different locations
              </div>
              <div>
                <FiCheckCircle /> Smart and connected technology options
              </div>
              <div>
                <FiCheckCircle /> Support from planning to installation
              </div>
            </div>

            <a href="#evm-solutions" className="evm-text-link">
              Discover Our Solutions <FiArrowRight />
            </a>
          </div>
        </div>
      </section>

      {/* SOLUTIONS */}
      <section className="evm-solutions evm-section" id="evm-solutions">
        <div className="evm-container">
          <div className="evm-section-heading evm-reveal">
            <span className="evm-section-tag">
              CHARGING FOR EVERY JOURNEY
            </span>

            <h2>
              One Charging Partner.
              <span> Multiple Possibilities.</span>
            </h2>

            <p>
              From your driveway to your business parking area, explore
              charging solutions built around your needs.
            </p>
          </div>

          <div className="evm-solution-grid">
            {solutions.map((item) => (
              <article
                className="evm-solution-card evm-reveal"
                key={item.number}
              >
                <div className="evm-solution-image">
                  <img src={item.image} alt={item.title} />

                  <span className="evm-solution-number">
                    {item.number}
                  </span>

                  <span className="evm-solution-icon">
                    {item.icon}
                  </span>
                </div>

                <div className="evm-solution-body">
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>

                  <ul>
                    {item.features.map((feature) => (
                      <li key={feature}>
                        <FiCheckCircle /> {feature}
                      </li>
                    ))}
                  </ul>

                  <a href="/product">
                    Explore Solution <FiArrowRight />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURE BANNER */}
      <section className="evm-feature-banner">
        <div className="evm-container evm-feature-grid">
          <div className="evm-feature-content evm-reveal">
            <span className="evm-section-tag evm-tag-light">
              INTELLIGENT CHARGING EXPERIENCE
            </span>

            <h2>
              More Than Charging.
              <span> It's Connected Mobility.</span>
            </h2>

            <p>
              Experience the advantages of modern EV charging technology
              with convenient controls, intelligent energy management and
              charging systems designed around everyday needs.
            </p>

            <a href="/contact" className="evm-btn evm-btn-light">
              Talk to Our Team <FiArrowRight />
            </a>
          </div>

          <div className="evm-feature-image evm-reveal">
            <img
              src="https://images.unsplash.com/photo-1617886322207-6f504e7472c5?auto=format&fit=crop&w=1100&q=85"
              alt="Modern electric vehicle"
            />

            <div className="evm-feature-sticker">
              <FiZap />
              <span>Drive Electric</span>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="evm-benefits evm-section">
        <div className="evm-container">
          <div className="evm-section-heading evm-reveal">
            <span className="evm-section-tag">
              WHY CHOOSE SMART EV CHARGING?
            </span>

            <h2>
              Designed Around
              <span> The Way You Move.</span>
            </h2>

            <p>
              The right charging solution combines convenience, safety and
              intelligent energy use.
            </p>
          </div>

          <div className="evm-benefit-grid">
            {benefits.map((benefit, index) => (
              <div
                className="evm-benefit-card evm-reveal"
                key={benefit.title}
              >
                <div className="evm-benefit-icon">
                  {benefit.icon}
                </div>

                <span className="evm-benefit-index">
                  0{index + 1}
                </span>

                <h3>{benefit.title}</h3>
                <p>{benefit.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTALLATION PROCESS */}
      <section className="evm-process evm-section">
        <div className="evm-container">
          <div className="evm-section-heading evm-reveal">
            <span className="evm-section-tag">
              SIMPLE FROM START TO FINISH
            </span>

            <h2>
              Your EV Charging Setup,
              <span> Made Simple.</span>
            </h2>

            <p>
              A straightforward process to help you move from planning to
              a ready-to-use charging solution.
            </p>
          </div>

          <div className="evm-process-grid">
            {steps.map((step, index) => (
              <div
                className="evm-process-card evm-reveal"
                key={step.number}
              >
                <div className="evm-process-top">
                  <span>{step.number}</span>
                  {index !== steps.length - 1 && <div />}
                </div>

                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="evm-cta" id="evm-enquiry">
        <div className="evm-container evm-cta-inner evm-reveal">
          <div className="evm-cta-icon">
            <FiZap />
          </div>

          <div className="evm-cta-content">
            <span>READY TO MAKE THE SWITCH?</span>

            <h2>Let's Power Your Electric Future.</h2>

            <p>
              Tell us what you need. Our team can help you explore a suitable
              EV charging solution for your location.
            </p>
          </div>

          <a href="/contact" className="evm-btn evm-btn-primary">
            <FiPhoneCall /> Contact Us
          </a>
        </div>
      </section>
    </main>
  );
}
