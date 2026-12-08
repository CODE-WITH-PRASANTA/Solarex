
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sun,
  Wrench,
  ShieldCheck,
  Zap,
  Droplets,
  Gauge,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Phone,
  Menu,
  ClipboardCheck,
  Settings,
  Leaf,
  Home,
} from "lucide-react";

import "./Solarmaintainance.css";

import HeroImage from "../../assets/solar-installation-hero.webp";
import MaintenanceImage from "../../assets/solar-installation-cleaning.webp";
import PromoImage from "../../assets/solar-installation-promo.webp";

const navigation = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "benefits", label: "Why Maintenance?", icon: ShieldCheck },
  { id: "services", label: "Our Services", icon: Settings },
  { id: "process", label: "Our Process", icon: ClipboardCheck },
];

const services = [
  {
    icon: Droplets,
    title: "Solar Panel Cleaning",
    description:
      "Professional panel cleaning to remove dust, dirt and debris that reduce solar performance.",
  },
  {
    icon: Gauge,
    title: "System Inspection",
    description:
      "Routine checks of panels, wiring, connections and overall system condition.",
  },
  {
    icon: Zap,
    title: "Performance Monitoring",
    description:
      "Identify performance drops and help your solar system operate efficiently.",
  },
  {
    icon: Wrench,
    title: "Repair & Troubleshooting",
    description:
      "Find and address common system issues with careful technical inspection.",
  },
];

const faqs = [
  {
    question: "How often should solar panels be maintained?",
    answer:
      "A routine inspection every 6 to 12 months is a useful starting point. Cleaning frequency depends on dust, rainfall and the surrounding environment.",
  },
  {
    question: "Does solar panel cleaning improve performance?",
    answer:
      "Yes. Removing accumulated dust and dirt can help panels receive more sunlight and maintain their expected output.",
  },
  {
    question: "What does a maintenance inspection include?",
    answer:
      "It can include panel condition, mounting structures, wiring, electrical connections, inverter status and system performance checks.",
  },
  {
    question: "Can I request maintenance for an existing solar system?",
    answer:
      "Yes. You can contact our team with your system details to discuss the maintenance support you need.",
  },
];

const processSteps = [
  [
    "01",
    "Understand",
    "We understand your system and maintenance requirements.",
  ],
  [
    "02",
    "Inspect",
    "We check the system and identify areas that need attention.",
  ],
  [
    "03",
    "Maintain",
    "We carry out the agreed cleaning and maintenance work.",
  ],
  [
    "04",
    "Review",
    "We review the work and share important observations.",
  ],
];

export default function Solarmaintainance() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [openFaq, setOpenFaq] = useState(0);

  const touchStartX = useRef(0);
  const scrollFrame = useRef(null);
  const manualNavigation = useRef(false);
  const manualNavigationTimer = useRef(null);

  const closeMenu = () => setMenuOpen(false);

  const scrollToSection = (id) => {
    const section = document.getElementById(id);
    const content = document.querySelector(".sm-content");

    if (!section || !content) return;

    manualNavigation.current = true;
    setActiveSection(id);
    closeMenu();

    if (window.matchMedia("(max-width: 760px)").matches) {
      const top =
        section.getBoundingClientRect().top +
        window.scrollY -
        78;

      window.scrollTo({
        top,
        behavior: "smooth",
      });
    } else {
      const top =
        section.getBoundingClientRect().top -
        content.getBoundingClientRect().top +
        content.scrollTop;

      content.scrollTo({
        top: Math.max(0, top - 18),
        behavior: "smooth",
      });
    }

    window.clearTimeout(manualNavigationTimer.current);

    manualNavigationTimer.current = window.setTimeout(() => {
      manualNavigation.current = false;
      updateActiveSection();
    }, 900);
  };

  const updateActiveSection = () => {
    if (manualNavigation.current) return;

    const content = document.querySelector(".sm-content");
    if (!content) return;

    const isMobile = window.matchMedia(
      "(max-width: 760px)"
    ).matches;

    const activationLine = isMobile
      ? 125
      : content.getBoundingClientRect().top + 145;

    let currentSection = navigation[0].id;

    navigation.forEach(({ id }) => {
      const section = document.getElementById(id);

      if (!section) return;

      const sectionTop = section.getBoundingClientRect().top;

      if (sectionTop <= activationLine) {
        currentSection = id;
      }
    });

    setActiveSection((previous) =>
      previous === currentSection ? previous : currentSection
    );
  };

  useEffect(() => {
    const content = document.querySelector(".sm-content");

    if (!content) return;

    const handleScroll = () => {
      if (scrollFrame.current !== null) return;

      scrollFrame.current = window.requestAnimationFrame(() => {
        updateActiveSection();
        scrollFrame.current = null;
      });
    };

    content.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    updateActiveSection();

    return () => {
      content.removeEventListener("scroll", handleScroll);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);

      if (scrollFrame.current !== null) {
        window.cancelAnimationFrame(scrollFrame.current);
      }

      window.clearTimeout(manualNavigationTimer.current);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    const touchEndX = event.changedTouches[0].clientX;
    const difference = touchEndX - touchStartX.current;

    if (difference < -65) {
      closeMenu();
    }
  };

  return (
    <div className="sm-page">
      <div className="sm-promo">
        <div className="sm-promo-inner">
          <img src={PromoImage} alt="Solar energy" />

          <span>
            Keep Your Solar System Performing at Its Best
          </span>

          <Link to="/contact">
            Talk to Our Team <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div className="sm-mobile-header">
        <div className="sm-mobile-brand">
          <Sun size={23} />
          <span>Solar Maintenance</span>
        </div>

        <button
          className="sm-menu-toggle"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
        >
          <Menu size={23} />
        </button>
      </div>

      <div className="sm-layout">
        {menuOpen && (
          <div
            className="sm-overlay"
            onClick={closeMenu}
            aria-hidden="true"
          />
        )}

        <aside
          className={`sm-service-card ${
            menuOpen ? "sm-service-card-open" : ""
          }`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="sm-sidebar-service">
            <span className="sm-sidebar-label">
              CURRENT SERVICE
            </span>

            <div className="sm-current-service">
              <span className="sm-current-icon">
                <Wrench size={19} />
              </span>

              <div>
                <strong>Solar Maintenance</strong>
                <small>Care & Performance</small>
              </div>
            </div>
          </div>

          <div className="sm-sidebar-nav">
            <span className="sm-sidebar-label">
              ON THIS PAGE
            </span>

            {navigation.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`sm-nav-link ${
                  activeSection === id ? "active" : ""
                }`}
                onClick={() => scrollToSection(id)}
                aria-current={
                  activeSection === id ? "location" : undefined
                }
              >
                <Icon size={19} />

                <span>{label}</span>

                <ChevronRight
                  size={17}
                  className="sm-nav-arrow"
                />
              </button>
            ))}
          </div>

          <div className="sm-sidebar-contact">
            <img
              src={MaintenanceImage}
              alt="Solar maintenance"
            />

            <div className="sm-contact-content">
              <strong>Need Expert Support?</strong>

              <p>
                Let our team help maintain your solar system.
              </p>

              <Link to="/contact">
                <Phone size={14} /> Contact Us
              </Link>
            </div>
          </div>

          <div className="sm-sidebar-footer">
            <Sun size={15} />
            <span>Powering a brighter tomorrow</span>
          </div>
        </aside>

        <main className="sm-content">
          <div className="sm-breadcrumb">
            <span>Home</span>
            <ChevronRight size={14} />
            <strong>Solar Maintenance</strong>
          </div>

          <section className="sm-hero" id="overview">
            <div className="sm-hero-content">
              <span className="sm-eyebrow">
                <span />
                COMPLETE SOLAR CARE
              </span>

              <h1>
                Keep Your Solar System
                <span> Running at Its Best.</span>
              </h1>

              <p>
                Reliable solar maintenance that helps protect your
                investment, improve system performance and keep your
                energy flowing.
              </p>

              <div className="sm-hero-points">
                <span>
                  <CheckCircle2 size={16} />
                  Regular Inspection
                </span>

                <span>
                  <CheckCircle2 size={16} />
                  Expert Support
                </span>
              </div>

              <button
                className="sm-primary-btn"
                onClick={() => scrollToSection("services")}
              >
                Explore Our Services
                <ArrowRight size={17} />
              </button>
            </div>

            <div className="sm-hero-image">
              <img
                src={HeroImage}
                alt="Solar panel maintenance"
              />

              <div className="sm-image-badge">
                <ShieldCheck size={22} />

                <div>
                  <strong>Reliable Care</strong>
                  <small>For long-term performance</small>
                </div>
              </div>
            </div>
          </section>

          <section className="sm-intro">
            <div>
              <span className="sm-section-tag">
                SMART SOLAR CARE
              </span>

              <h2>
                Protect Your Investment with Regular Maintenance
              </h2>
            </div>

            <p>
              Your solar system needs periodic attention to deliver
              dependable performance. Our maintenance approach focuses
              on cleanliness, system checks and early identification
              of potential issues.
            </p>
          </section>

          <section className="sm-benefits" id="benefits">
            <div className="sm-section-heading">
              <span className="sm-section-tag">
                WHY MAINTENANCE MATTERS
              </span>

              <h2>Better Care. Better Performance.</h2>

              <p>
                Simple maintenance can make a meaningful difference.
              </p>
            </div>

            <div className="sm-benefit-grid">
              <article className="sm-benefit-card">
                <span><Zap size={22} /></span>
                <h3>Improved Efficiency</h3>
                <p>
                  Help your panels receive sunlight without unnecessary
                  dirt buildup.
                </p>
              </article>

              <article className="sm-benefit-card">
                <span><ShieldCheck size={22} /></span>
                <h3>System Protection</h3>
                <p>
                  Identify wear, loose connections and visible issues
                  early.
                </p>
              </article>

              <article className="sm-benefit-card">
                <span><Gauge size={22} /></span>
                <h3>Performance Checks</h3>
                <p>
                  Monitor system output and spot unusual performance
                  changes.
                </p>
              </article>

              <article className="sm-benefit-card">
                <span><Leaf size={22} /></span>
                <h3>Long-Term Care</h3>
                <p>
                  Support dependable operation through regular attention.
                </p>
              </article>
            </div>
          </section>

          <section className="sm-services" id="services">
            <div className="sm-section-heading">
              <span className="sm-section-tag">
                WHAT WE OFFER
              </span>

              <h2>Our Solar Maintenance Services</h2>

              <p>
                Practical care for the important parts of your solar
                system.
              </p>
            </div>

            <div className="sm-services-layout">
              <div className="sm-services-image">
                <img
                  src={MaintenanceImage}
                  alt="Solar panel cleaning and maintenance"
                />
              </div>

              <div className="sm-services-list">
                {services.map(
                  ({ icon: Icon, title, description }) => (
                    <article
                      className="sm-service-item"
                      key={title}
                    >
                      <span className="sm-service-icon">
                        <Icon size={21} />
                      </span>

                      <div>
                        <h3>{title}</h3>
                        <p>{description}</p>
                      </div>
                    </article>
                  )
                )}
              </div>
            </div>
          </section>

          <section className="sm-process" id="process">
            <div className="sm-section-heading">
              <span className="sm-section-tag">
                HOW WE WORK
              </span>

              <h2>A Simple Maintenance Process</h2>
            </div>

            <div className="sm-process-grid">
              {processSteps.map(
                ([number, title, description]) => (
                  <article
                    className="sm-process-item"
                    key={number}
                  >
                    <span>{number}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                )
              )}
            </div>
          </section>

          <section className="sm-faq" id="faq">
            <div className="sm-section-heading">
              <span className="sm-section-tag">
                COMMON QUESTIONS
              </span>

              <h2>Frequently Asked Questions</h2>
            </div>

            <div className="sm-faq-list">
              {faqs.map((faq, index) => (
                <article
                  className={`sm-faq-item ${
                    openFaq === index ? "sm-faq-active" : ""
                  }`}
                  key={faq.question}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenFaq(
                        openFaq === index ? -1 : index
                      )
                    }
                    aria-expanded={openFaq === index}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={19} />
                  </button>

                  {openFaq === index && (
                    <p>{faq.answer}</p>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section className="sm-cta">
            <div>
              <span>
                KEEP YOUR SOLAR SYSTEM IN GOOD SHAPE
              </span>

              <h2>
                Give Your Solar System the Care It Deserves.
              </h2>

              <p>
                Speak with our team about your maintenance requirements.
              </p>
            </div>

            <Link to="/contact">
              <Phone size={17} />
              Talk to Our Team
            </Link>
          </section>

          <footer className="sm-footer">
            <span>
              © {new Date().getFullYear()} Solar Care. All rights
              reserved.
            </span>

            <span>
              Clean Energy. Reliable Performance.
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
