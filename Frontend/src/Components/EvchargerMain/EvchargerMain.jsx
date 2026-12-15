
import React from "react";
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
  FiPower,
  FiLayers,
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
  return (
    <main className="evm-page">
      {/* HERO */}
      <section className="evm-hero">
        <div className="evm-hero-pattern" />

        <div className="evm-container evm-hero-grid">
          <div className="evm-hero-content">
            <div className="evm-eyebrow">
              <span className="evm-eyebrow-icon">
                <FiZap />
              </span>
              SMART ELECTRIC VEHICLE CHARGING
            </div>

            <h1>
              Power Your Drive.
              <span>Charge Your Future.</span>
            </h1>

            <div className="evm-hero-description">
              <p>
                Solarex provides a wide range of EV charging solutions in
                Odisha, including electric car chargers for residential,
                commercial, and public use in Dhenkanal. As an EV charging
                solutions provider in Odisha, we offer safe, reliable, and
                energy-efficient charging options.
              </p>

              <p>
                Our services include EV charger installation, home EV charging,
                commercial charging stations, and EV fast-charging solutions
                compatible with various electric vehicle models.
              </p>

              <p>
                Along with EV charging infrastructure, Solarex also specializes
                in solar panel installation, rooftop solar systems, residential
                solar solutions, and commercial solar projects. We help
                customers move towards cleaner energy and smarter mobility.
              </p>
            </div>

            <div className="evm-hero-actions">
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

            <div className="evm-hero-trust">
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

          <div className="evm-hero-visual">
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
            <i />
            <span>INTELLIGENT ENERGY</span>
            <i />
            <span>SUSTAINABLE FUTURE</span>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="evm-intro evm-section">
        <div className="evm-container evm-intro-grid">
          <div className="evm-intro-image">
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

          <div className="evm-intro-content">
            <span className="evm-section-tag">
              THE NEXT GENERATION OF MOBILITY
            </span>

            <h2>
              The Future of Driving
              <span>Starts With Better Charging.</span>
            </h2>

            <p>
              Electric mobility is changing how we travel. A dependable
              charging setup makes that transition easier. Solarex brings
              together modern charging technology and practical energy
              solutions to help you charge with confidence.
            </p>

            <p>
              Whether you need a charger for your home, office or commercial
              property, we help you explore the right charging setup for your
              requirements.
            </p>

            <div className="evm-intro-points">
              <div>
                <FiCheckCircle />
                Charging solutions for different locations
              </div>
              <div>
                <FiCheckCircle />
                Smart and connected technology options
              </div>
              <div>
                <FiCheckCircle />
                Support from planning to installation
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
          <div className="evm-section-heading">
            <span className="evm-section-tag">
              CHARGING FOR EVERY JOURNEY
            </span>

            <h2>
              One Charging Partner.
              <span>Multiple Possibilities.</span>
            </h2>

            <p>
              From your driveway to your business parking area, explore
              charging solutions built around your needs.
            </p>
          </div>

          <div className="evm-solution-grid">
            {solutions.map((item) => (
              <article className="evm-solution-card" key={item.number}>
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
                        <FiCheckCircle />
                        {feature}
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

      {/* AC CHARGING */}
      <section className="evm-ac-section evm-section" id="evm-ac-charging">
        <div className="evm-container evm-ac-grid">
          <div className="evm-ac-visual">
            <div className="evm-ac-image-frame">
              <img
                src="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1100&q=85"
                alt="AC electric vehicle charger installed beside an electric car"
              />

              <span className="evm-ac-image-badge">
                <FiPower /> Everyday AC Charging
              </span>
            </div>

            <div className="evm-ac-orbit" />
          </div>

          <div className="evm-ac-content">
            <span className="evm-section-tag">
              SIMPLE. CONVENIENT. DEPENDABLE.
            </span>

            <h2>
              AC EV Charging
              <span>Made Easy with Solarex.</span>
            </h2>

            <p>
              Solarex AC EV chargers offer a compact, space-saving, and
              reliable charging solution for homes, businesses, and public
              spaces across Odisha. Available in different power capacities,
              they support various compatible electric vehicle models and
              ensure convenient everyday charging. With built-in overvoltage
              protection, our AC chargers provide safe and efficient EV
              charging in Dhenkanal and beyond.
            </p>

            <div className="evm-ac-highlights">
              <div>
                <span>
                  <FiLayers />
                </span>
                <div>
                  <strong>Space-saving design</strong>
                  <small>
                    Practical charging for different locations.
                  </small>
                </div>
              </div>

              <div>
                <span>
                  <FiZap />
                </span>
                <div>
                  <strong>Multiple power options</strong>
                  <small>
                    Choose a suitable capacity for your needs.
                  </small>
                </div>
              </div>

              <div>
                <span>
                  <FiShield />
                </span>
                <div>
                  <strong>Overvoltage protection</strong>
                  <small>
                    An added layer of protection while charging.
                  </small>
                </div>
              </div>
            </div>

            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="evm-btn evm-btn-primary"
            >
              Enquire About AC Chargers <FiArrowRight />
            </a>

            <p className="evm-keyword-line">
              Looking for reliable{" "}
              <strong>EV Charging Station Installation in Dhenkanal</strong>?
              Contact Solarex to discuss your charging requirements.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURE BANNER */}
      <section className="evm-feature-banner">
        <div className="evm-container evm-feature-grid">
          <div className="evm-feature-content">
            <span className="evm-section-tag evm-tag-light">
              INTELLIGENT CHARGING EXPERIENCE
            </span>

            <h2>
              More Than Charging.
              <span>It's Connected Mobility.</span>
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

          <div className="evm-feature-image">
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
          <div className="evm-section-heading">
            <span className="evm-section-tag">
              WHY CHOOSE SMART EV CHARGING?
            </span>

            <h2>
              Designed Around
              <span>The Way You Move.</span>
            </h2>

            <p>
              The right charging solution combines convenience, safety and
              intelligent energy use.
            </p>
          </div>

          <div className="evm-benefit-grid">
            {benefits.map((benefit, index) => (
              <div className="evm-benefit-card" key={benefit.title}>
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
          <div className="evm-section-heading">
            <span className="evm-section-tag">
              SIMPLE FROM START TO FINISH
            </span>

            <h2>
              Your EV Charging Setup,
              <span>Made Simple.</span>
            </h2>

            <p>
              A straightforward process to help you move from planning to a
              ready-to-use charging solution.
            </p>
          </div>

          <div className="evm-process-grid">
            {steps.map((step, index) => (
              <div className="evm-process-card" key={step.number}>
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
        <div className="evm-container evm-cta-inner">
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
