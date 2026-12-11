
import React, { useEffect, useRef, useState } from "react";
import {
  FaShieldAlt,
  FaLock,
  FaUserShield,
  FaChevronDown,
  FaArrowRight,
  FaArrowLeft,
  FaHeadset,
  FaBars,
  FaTimes,
  FaSolarPanel,
  FaCheckCircle,
} from "react-icons/fa";
import "./Privicypolicy.css";

const privacySections = [
  {
    id: "introduction",
    title: "Introduction",
    content: (
      <>
        <p>
          Welcome to Solarex. We respect your privacy and are committed to
          protecting the personal information you share with us while
          exploring our solar energy solutions and services.
        </p>
        <p>
          This Privacy Policy explains how we collect, use, store, and
          protect your information when you visit our website, submit an
          enquiry, request a quotation, or use our solar-related services.
        </p>
        <p>
          By accessing our website or submitting your information, you
          acknowledge that you have read this Privacy Policy.
        </p>
      </>
    ),
  },
  {
    id: "information",
    title: "Information We Collect",
    content: (
      <>
        <p>
          To provide suitable solar solutions and customer support, we
          may collect the following categories of information:
        </p>
        <ul>
          <li>
            <strong>Personal Information:</strong> Your name, phone
            number, email address, and communication details.
          </li>
          <li>
            <strong>Property Information:</strong> Installation address,
            property type, rooftop details, and site-related information
            voluntarily shared with us.
          </li>
          <li>
            <strong>Service Information:</strong> Solar installation
            enquiries, maintenance requests, inspection details, and
            service preferences.
          </li>
          <li>
            <strong>Technical Information:</strong> Browser type, device
            information, IP address, and website usage data.
          </li>
          <li>
            <strong>Communication Information:</strong> Messages,
            feedback, photographs, and documents shared through our
            enquiry or support channels.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "collection",
    title: "How We Collect Your Information",
    content: (
      <>
        <p>
          We may collect information through different interactions with
          our website and services, including:
        </p>
        <ul>
          <li>Contact and enquiry forms submitted on our website.</li>
          <li>Solar installation and service booking requests.</li>
          <li>Quotation and consultation requests.</li>
          <li>Phone calls, emails, and customer support conversations.</li>
          <li>Site inspection and maintenance appointments.</li>
          <li>Cookies and similar website technologies.</li>
        </ul>
        <p>
          We only request information that is reasonably relevant to
          the purpose of your interaction with Solarex.
        </p>
      </>
    ),
  },
  {
    id: "usage",
    title: "How We Use Your Information",
    content: (
      <>
        <p>
          Your information helps us understand your requirements and
          deliver a better solar energy experience. We may use it to:
        </p>
        <ul>
          <li>Respond to solar installation and maintenance enquiries.</li>
          <li>Prepare quotations and discuss suitable solar solutions.</li>
          <li>Arrange property visits and site inspections.</li>
          <li>Coordinate installation, repair, and maintenance services.</li>
          <li>Provide service updates and customer assistance.</li>
          <li>Improve our website, services, and customer experience.</li>
          <li>Maintain business records and fulfil legal obligations.</li>
          <li>Send relevant service information and promotional updates where permitted.</li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Sharing of Information",
    content: (
      <>
        <p>
          We do not share your personal information indiscriminately.
          However, certain information may be shared when necessary
          to operate our services or fulfil your requests.
        </p>
        <ul>
          <li>
            <strong>Installation Teams:</strong> Relevant property and
            contact details to coordinate solar installation work.
          </li>
          <li>
            <strong>Service Partners:</strong> Information needed to
            arrange inspections, repairs, and maintenance.
          </li>
          <li>
            <strong>Technology Providers:</strong> Limited information
            required to maintain our website and communication systems.
          </li>
          <li>
            <strong>Legal Authorities:</strong> Information when disclosure
            is required by applicable law or a valid legal request.
          </li>
        </ul>
        <p>
          We aim to ensure that information shared with service providers
          is limited to what is reasonably necessary.
        </p>
      </>
    ),
  },
  {
    id: "solar-services",
    title: "Solar Installation & Service Information",
    content: (
      <>
        <p>
          Solar installation and maintenance services may require
          additional property-related information to understand your
          energy requirements.
        </p>
        <ul>
          <li>Rooftop measurements and property specifications.</li>
          <li>Existing solar panel and inverter details.</li>
          <li>Installation location and accessibility information.</li>
          <li>Maintenance history and service-related observations.</li>
          <li>Photographs or documents provided for inspection purposes.</li>
        </ul>
        <p>
          This information is used to evaluate your requirements,
          coordinate services, and assist with the solar solutions
          you request.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Data Security",
    content: (
      <>
        <p>
          Protecting your personal information is important to Solarex.
          We aim to use reasonable technical and organizational measures
          to protect information against unauthorized access, misuse,
          alteration, or disclosure.
        </p>
        <ul>
          <li>Appropriate access controls for information handling.</li>
          <li>Reasonable safeguards for website and business records.</li>
          <li>Limited access to information where operationally necessary.</li>
        </ul>
        <p>
          However, no internet transmission or electronic storage system
          can be guaranteed to be completely secure.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies & Website Tracking",
    content: (
      <>
        <p>
          Our website may use cookies and similar technologies to improve
          functionality and understand how visitors interact with our
          website.
        </p>
        <ul>
          <li>Remembering website preferences.</li>
          <li>Understanding website traffic and visitor activity.</li>
          <li>Improving website performance and functionality.</li>
          <li>Helping us understand which services visitors explore.</li>
        </ul>
        <p>
          You can manage or disable cookies through your browser settings.
          Certain website features may not work as intended if cookies
          are disabled.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "Data Retention",
    content: (
      <>
        <p>
          We retain personal information only for as long as reasonably
          necessary for the purposes described in this Privacy Policy,
          including service coordination, customer support, business
          records, and legal requirements.
        </p>
        <p>
          When information is no longer required, we aim to securely
          delete it or anonymize it, subject to applicable legal and
          operational requirements.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your Privacy Rights",
    content: (
      <>
        <p>
          Subject to applicable laws, you may have the right to:
        </p>
        <ul>
          <li>Request access to your personal information.</li>
          <li>Request correction of inaccurate or incomplete information.</li>
          <li>Request deletion of eligible personal information.</li>
          <li>Withdraw consent where processing is based on your consent.</li>
          <li>Opt out of promotional communications.</li>
          <li>Ask questions about how your information is handled.</li>
        </ul>
        <p>
          To exercise these rights, please contact our team using the
          contact information provided on our website.
        </p>
      </>
    ),
  },
  {
    id: "third-party",
    title: "Third-Party Websites & Services",
    content: (
      <>
        <p>
          Our website may contain links to external websites, payment
          services, or third-party platforms for your convenience.
        </p>
        <p>
          These external platforms may follow their own privacy policies
          and data-handling practices. Solarex does not control the privacy
          practices of independent third-party websites.
        </p>
        <p>
          We encourage you to review the relevant privacy policies before
          sharing personal information with external services.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children's Privacy",
    content: (
      <p>
        Our website and solar services are intended for individuals
        seeking residential, commercial, or related solar solutions.
        We do not knowingly request personal information from children
        without appropriate authorization. If you believe a child has
        provided personal information to us, please contact our team.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to This Privacy Policy",
    content: (
      <>
        <p>
          Solarex may update this Privacy Policy from time to time to
          reflect changes in our services, website functionality,
          business practices, or applicable legal requirements.
        </p>
        <p>
          Any revised policy will be published on this page. We encourage
          visitors to review this page periodically to stay informed
          about how their information is handled.
        </p>
      </>
    ),
  },
  {
    id: "contact-us",
    title: "Contact Us",
    content: (
      <>
        <p>
          If you have questions, concerns, or requests regarding this
          Privacy Policy or the handling of your personal information,
          please get in touch with the Solarex team.
        </p>
        <p>
          We will make reasonable efforts to review and respond to
          privacy-related enquiries through our available support channels.
        </p>
      </>
    ),
  },
];

const Privicypolicy = () => {
  const [activeSection, setActiveSection] = useState("introduction");
  const [showAllSections, setShowAllSections] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const sectionRefs = useRef({});
  const clickLock = useRef(false);
  const lockTimer = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (clickLock.current) return;

        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -68% 0px",
        threshold: 0,
      }
    );

    privacySections.forEach((section) => {
      const element = sectionRefs.current[section.id];
      if (element) observer.observe(element);
    });

    return () => {
      observer.disconnect();
      clearTimeout(lockTimer.current);
    };
  }, []);

  const navigateToSection = (id) => {
    const element = sectionRefs.current[id];

    if (!element) return;

    clickLock.current = true;
    setActiveSection(id);
    setMobileNavOpen(false);

    element.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    clearTimeout(lockTimer.current);

    lockTimer.current = setTimeout(() => {
      clickLock.current = false;
      setActiveSection(id);
    }, 1000);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/";
    }
  };

  const handleShowAll = () => {
    setShowAllSections((previous) => !previous);
  };

  return (
    <section className="solar-privacy">

      {/* TOP HEADER */}
      <div className="sp-topbar">
        <div className="sp-topbar-brand">
          <span className="sp-brand-icon">
            <FaSolarPanel />
          </span>
          <span>Protecting Your Information with Solarex</span>
        </div>

        <span className="sp-topbar-tag">
          PRIVACY & SECURITY
        </span>
      </div>

      <div className="sp-top-space" />

      <div className="sp-layout">

        {/* MOBILE NAVIGATION TOGGLE */}
        <button
          type="button"
          className="sp-mobile-toggle"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          aria-expanded={mobileNavOpen}
        >
          <span>
            {mobileNavOpen ? <FaTimes /> : <FaBars />}
            Quick Navigation
          </span>

          <FaChevronDown
            className={mobileNavOpen ? "sp-chevron-up" : ""}
          />
        </button>

        {/* SIDEBAR */}
        <aside
          className={`sp-sidebar ${
            mobileNavOpen ? "sp-sidebar-open" : ""
          }`}
        >
          <div className="sp-sidebar-inner">

            <div className="sp-sidebar-heading">
              <span className="sp-eyebrow">
                YOUR PRIVACY MATTERS
              </span>
              <h2>On This Page</h2>
              <span className="sp-heading-line" />
            </div>

            <div className="sp-sidebar-service">
              <div className="sp-service-icon">
                <FaShieldAlt />
              </div>
              <div>
                <h3>Privacy Policy</h3>
                <p>Solarex Data Protection</p>
              </div>
            </div>

            <span className="sp-nav-label">
              QUICK NAVIGATION
            </span>

            <nav className="sp-navigation-list">
              {privacySections
                .slice(
                  0,
                  showAllSections ? privacySections.length : 10
                )
                .map((section, index) => (
                  <button
                    key={section.id}
                    type="button"
                    className={`sp-nav-item ${
                      activeSection === section.id ? "active" : ""
                    }`}
                    onClick={() => navigateToSection(section.id)}
                    aria-current={
                      activeSection === section.id ? "location" : undefined
                    }
                  >
                    <span className="sp-nav-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="sp-nav-title">
                      {section.title}
                    </span>

                    <FaArrowRight className="sp-nav-arrow" />
                  </button>
                ))}
            </nav>

            <button
              type="button"
              className="sp-view-all"
              onClick={handleShowAll}
            >
              {showAllSections ? "Show Less" : "View All Sections"}

              <FaChevronDown
                className={showAllSections ? "sp-chevron-up" : ""}
              />
            </button>

            <div className="sp-sidebar-note">
              <FaLock />
              <div>
                <strong>Your Data. Your Trust.</strong>
                <p>We value your privacy at every step.</p>
              </div>
            </div>

          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="sp-content">

          {/* BACK BUTTON */}
          <div className="sp-back-row">
            <button
              type="button"
              className="sp-back-button"
              onClick={handleBack}
            >
              <FaArrowLeft />
              <span>Back</span>
            </button>

            <span className="sp-breadcrumb">
              Home <span>/</span> Privacy Policy
            </span>
          </div>

          {/* HERO */}
          <div className="sp-hero">

            <div className="sp-hero-decoration sp-decoration-one" />
            <div className="sp-hero-decoration sp-decoration-two" />

            <div className="sp-hero-content">

              <div className="sp-hero-icon">
                <FaShieldAlt />
                <span>
                  <FaLock />
                </span>
              </div>

              <div className="sp-hero-text">
                <span className="sp-eyebrow">
                  <span className="sp-eyebrow-dot" />
                  Solarex PRIVACY & PROTECTION
                </span>

                <h1>
                  Your Privacy.
                  <br />
                  <span>Our Responsibility.</span>
                </h1>

                <p>
                  Your trust powers our commitment to a brighter future.
                  Discover how Solarex collects, uses, and protects your
                  personal information.
                </p>

                <div className="sp-hero-features">
                  <span>
                    <FaCheckCircle />
                    Data Protection
                  </span>
                  <span>
                    <FaCheckCircle />
                    Secure Information
                  </span>
                </div>
              </div>

            </div>

            <div className="sp-hero-bottom">
              <span className="sp-hero-line" />
              <span>TRANSPARENCY BUILDS TRUST</span>
            </div>

          </div>

          {/* INTRODUCTION STRIP */}
          <div className="sp-intro-strip">
            <div className="sp-intro-icon">
              <FaUserShield />
            </div>

            <div>
              <span className="sp-eyebrow">
                YOUR INFORMATION IS IMPORTANT
              </span>
              <h2>A Commitment to Your Privacy</h2>
              <p>
                Learn how we handle your information throughout your
                solar journey, from the first enquiry to ongoing service.
              </p>
            </div>
          </div>

          {/* PRIVACY CONTENT */}
          <div className="sp-sections-card">

            <div className="sp-card-heading">
              <div>
                <span className="sp-eyebrow">
                  TRANSPARENCY & TRUST
                </span>
                <h2>Privacy Policy Details</h2>
              </div>

              <div className="sp-card-heading-icon">
                <FaLock />
              </div>
            </div>

            <div className="sp-sections">

              {privacySections.map((section, index) => (
                <article
                  key={section.id}
                  id={section.id}
                  ref={(element) => {
                    sectionRefs.current[section.id] = element;
                  }}
                  className={`sp-section ${
                    activeSection === section.id
                      ? "sp-section-active"
                      : ""
                  }`}
                >
                  <div className="sp-section-heading">
                    <span className="sp-section-marker" />

                    <span className="sp-section-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <h2>{section.title}</h2>
                  </div>

                  <div className="sp-section-content">
                    {section.content}
                  </div>
                </article>
              ))}

            </div>

            {/* CONTACT BANNER */}
            <div className="sp-contact-banner">

              <div className="sp-contact-icon">
                <FaHeadset />
              </div>

              <div className="sp-contact-divider" />

              <div className="sp-contact-text">
                <span>WE ARE HERE TO HELP</span>
                <h3>Have Questions About Your Privacy?</h3>
                <p>
                  Our team is ready to assist you with privacy-related
                  questions and concerns.
                </p>
              </div>

              <a
                href="/contact"
                className="sp-contact-button"
              >
                Contact Us
                <FaArrowRight />
              </a>

            </div>

            {/* BOTTOM BACK BUTTON */}
            <div className="sp-bottom-back">
              <button
                type="button"
                onClick={handleBack}
              >
                <FaArrowLeft />
                Back to Previous Page
              </button>

              <span>Thank you for trusting Solarex.</span>
            </div>

          </div>

        </main>
      </div>
    </section>
  );
};

export default Privicypolicy;
