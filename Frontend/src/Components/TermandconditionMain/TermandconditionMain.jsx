
import React, { useEffect, useRef, useState } from "react";
import "./TermandconditionMain.css";

const termsSections = [
  {
    id: "introduction",
    title: "Introduction",
    content: (
      <>
        <p>
          Welcome to Solarex. These Terms and Conditions govern your access
          to and use of our website, solar products, installation services,
          maintenance solutions and related services.
        </p>
        <p>
          By accessing our website, requesting a quotation, booking a
          service or purchasing any Solarex product, you agree to these
          Terms and Conditions.
        </p>
        <p>
          Please read these terms carefully before using our services.
        </p>
      </>
    ),
  },
  {
    id: "definitions",
    title: "Definitions",
    content: (
      <ul>
        <li><strong>"Solarex", "We", "Us"</strong> refers to the business providing solar energy products and services.</li>
        <li><strong>"Customer", "You"</strong> refers to any individual or organization using our services.</li>
        <li><strong>"Services"</strong> includes solar panel installation, inspection, maintenance, cleaning and repair.</li>
        <li><strong>"Products"</strong> refers to solar panels, inverters, batteries, mounting structures and related equipment.</li>
        <li><strong>"Installation Site"</strong> refers to the property where solar equipment is installed.</li>
      </ul>
    ),
  },
  {
    id: "eligibility",
    title: "Customer Eligibility & Registration",
    content: (
      <ul>
        <li>Customers must provide accurate contact, property and installation information.</li>
        <li>You must have the necessary authority or permission to request installation work at the selected property.</li>
        <li>Customers are responsible for providing correct site measurements and relevant property information where required.</li>
        <li>Solarex reserves the right to decline service requests containing misleading or incomplete information.</li>
      </ul>
    ),
  },
  {
    id: "services",
    title: "Solarex Services",
    content: (
      <>
        <p>Solarex provides solar energy solutions designed to improve energy efficiency and support sustainable power generation.</p>
        <ul>
          <li>Residential and commercial solar panel installation.</li>
          <li>Solar system inspection and performance assessment.</li>
          <li>Solar panel cleaning and preventive maintenance.</li>
          <li>Inverter, battery and system troubleshooting.</li>
          <li>Solar equipment upgrades and replacement services.</li>
          <li>Technical consultation and customer support.</li>
        </ul>
        <p>Service availability depends on location, technical requirements and resource availability.</p>
      </>
    ),
  },
  {
    id: "quotation",
    title: "Quotations & Project Estimates",
    content: (
      <ul>
        <li>Project quotations are prepared based on the information and requirements provided by the customer.</li>
        <li>Final pricing may change following a physical site inspection or technical assessment.</li>
        <li>Equipment specifications, installation requirements and project timelines will be communicated before work begins.</li>
        <li>Any additional work outside the approved quotation may involve additional charges.</li>
        <li>Quotations remain subject to their stated validity period.</li>
      </ul>
    ),
  },
  {
    id: "installation",
    title: "Installation Terms & Conditions",
    content: (
      <ul>
        <li>Installation will be scheduled after confirmation of the project and applicable payment requirements.</li>
        <li>Customers must provide safe and reasonable access to the installation site.</li>
        <li>The installation area should be suitable for the proposed solar equipment.</li>
        <li>Any structural modifications or additional electrical work must be discussed before execution.</li>
        <li>Installation timelines may vary depending on weather, site conditions and equipment availability.</li>
        <li>Customers should follow the operating instructions provided after installation.</li>
      </ul>
    ),
  },
  {
    id: "payment",
    title: "Pricing & Payment Policy",
    content: (
      <ul>
        <li>All service and product prices will be communicated through the applicable quotation or invoice.</li>
        <li>Applicable taxes, transportation and additional installation charges may apply.</li>
        <li>Payment schedules and advance payment requirements will be communicated before project confirmation.</li>
        <li>Payments must be made through the payment methods officially accepted by Solarex.</li>
        <li>Customers should retain payment receipts and transaction confirmations.</li>
        <li>Any billing discrepancies should be reported to our support team.</li>
      </ul>
    ),
  },
  {
    id: "maintenance",
    title: "Solar Maintenance & Inspection",
    content: (
      <>
        <p>Regular maintenance helps maintain solar system performance and identify potential issues early.</p>
        <ul>
          <li>Maintenance visits must be scheduled through the available booking channels.</li>
          <li>Customers should provide access to the solar installation during the scheduled visit.</li>
          <li>Inspection frequency depends on system specifications, environmental conditions and maintenance requirements.</li>
          <li>Additional repairs or replacement components may involve separate charges.</li>
          <li>Solarex may recommend corrective maintenance if an inspection identifies performance or safety concerns.</li>
        </ul>
      </>
    ),
  },
  {
    id: "warranty",
    title: "Product Warranty & Service Guarantee",
    content: (
      <ul>
        <li>Product warranties are governed by the applicable manufacturer's warranty documentation.</li>
        <li>Warranty duration and coverage may differ depending on the equipment and manufacturer.</li>
        <li>Customers should retain invoices, warranty certificates and installation documentation.</li>
        <li>Damage caused by unauthorized modifications, misuse or improper handling may not qualify for warranty coverage.</li>
        <li>Solarex will assist customers with applicable warranty-related service requests.</li>
        <li>Service guarantees, where offered, will be subject to their individual written terms.</li>
      </ul>
    ),
  },
  {
    id: "safety",
    title: "Safety & Customer Responsibilities",
    content: (
      <ul>
        <li>Customers must not attempt unauthorized electrical repairs or modifications.</li>
        <li>Solar equipment should only be inspected or serviced by appropriately qualified personnel.</li>
        <li>Customers must inform technicians about known site hazards before work begins.</li>
        <li>Children and unauthorized individuals should remain away from installation and maintenance areas.</li>
        <li>Solarex may suspend work if site conditions create an unsafe working environment.</li>
      </ul>
    ),
  },
  {
    id: "scheduling",
    title: "Service Booking & Scheduling",
    content: (
      <ul>
        <li>Service appointments are subject to technician and resource availability.</li>
        <li>Customers should provide accurate addresses and contact details when booking.</li>
        <li>Any request to reschedule should be communicated as early as reasonably possible.</li>
        <li>Delays may occur due to weather, transportation, equipment availability or unforeseen circumstances.</li>
        <li>Solarex will communicate relevant scheduling updates through the available contact channels.</li>
      </ul>
    ),
  },
  {
    id: "cancellation",
    title: "Cancellation & Rescheduling Policy",
    content: (
      <ul>
        <li>Customers may request cancellation or rescheduling through official Solarex support channels.</li>
        <li>Cancellation requests are subject to the stage of the project or service.</li>
        <li>Special-order equipment, completed work and non-refundable expenses may affect cancellation eligibility.</li>
        <li>Any applicable cancellation charges will be communicated according to the agreed project terms.</li>
        <li>Solarex may reschedule or cancel services when circumstances make the scheduled work impractical or unsafe.</li>
      </ul>
    ),
  },
  {
    id: "refund",
    title: "Refund & Replacement Policy",
    content: (
      <ul>
        <li>Refund requests must be submitted with the relevant invoice or transaction details.</li>
        <li>Refund eligibility depends on the nature of the purchase, service status and agreed project conditions.</li>
        <li>Approved refunds will be processed through the applicable payment method.</li>
        <li>Replacement requests will be assessed according to the relevant product warranty and supplier policies.</li>
        <li>Processing times may vary depending on payment providers and manufacturers.</li>
      </ul>
    ),
  },
  {
    id: "privacy",
    title: "Privacy & Data Protection",
    content: (
      <ul>
        <li>Solarex may collect customer information required to provide quotations, installations and maintenance services.</li>
        <li>Information may include contact details, property information and service history.</li>
        <li>Customer information will be handled according to our Privacy Policy and applicable laws.</li>
        <li>We take reasonable measures to protect customer information against unauthorized access and misuse.</li>
        <li>Customers may contact our support team regarding privacy-related questions.</li>
      </ul>
    ),
  },
  {
    id: "liability",
    title: "Limitation of Liability",
    content: (
      <p>
        To the extent permitted by applicable law, Solarex shall not be
        responsible for indirect or consequential losses resulting from
        circumstances beyond its reasonable control, third-party equipment
        failures, improper use, unauthorized modifications or interruptions
        caused by external factors. Nothing in these terms excludes
        liability that cannot legally be excluded.
      </p>
    ),
  },
  {
    id: "force",
    title: "Unforeseen Circumstances",
    content: (
      <p>
        Solarex shall not be held responsible for delays or interruptions
        caused by circumstances beyond reasonable control, including
        severe weather, natural disasters, transportation disruptions,
        government restrictions, supply shortages or other unforeseen
        events. We will make reasonable efforts to communicate any
        significant service impact.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to These Terms",
    content: (
      <p>
        Solarex reserves the right to revise these Terms and Conditions
        when necessary. Updated terms will be published on this page
        with the revised effective date. Continued use of our services
        after publication of changes constitutes acceptance of the
        updated terms, where applicable.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact Information",
    content: (
      <p>
        If you have questions about our products, installations,
        maintenance services or these Terms and Conditions, please
        contact the Solarex support team through the official contact
        details and communication channels provided on our website.
      </p>
    ),
  },
];

const TermandconditionMain = () => {
  const [activeSection, setActiveSection] = useState("introduction");
  const [showAll, setShowAll] = useState(false);

  const sectionRefs = useRef({});
  const clickLock = useRef(false);
  const lockTimer = useRef(null);

  const visibleSections = showAll
    ? termsSections
    : termsSections.slice(0, 10);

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

        if (visible.length) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        root: null,
        rootMargin: "-18% 0px -68% 0px",
        threshold: 0,
      }
    );

    termsSections.forEach((section) => {
      const element = sectionRefs.current[section.id];
      if (element) observer.observe(element);
    });

    return () => {
      observer.disconnect();
      clearTimeout(lockTimer.current);
    };
  }, []);

  const handleNavigation = (id) => {
    const element = sectionRefs.current[id];
    if (!element) return;

    clickLock.current = true;
    setActiveSection(id);

    element.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    clearTimeout(lockTimer.current);

    lockTimer.current = setTimeout(() => {
      clickLock.current = false;
      setActiveSection(id);
    }, 1100);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.assign("/");
    }
  };

  const handleSectionHover = (id) => {
    if (!clickLock.current) {
      setActiveSection(id);
    }
  };

  return (
    <div className="tc-page">
      <div className="tc-top-space" />

      <div className="tc-layout">

        {/* SIDEBAR */}
        <aside className="tc-sidebar">
          <div className="tc-sidebar-inner">

            <div className="tc-sidebar-heading">
              <span className="tc-eyebrow">
                Solarex INFORMATION
              </span>
              <h2>On This Page</h2>
              <span className="tc-heading-line" />
            </div>

            <div className="tc-current-service">
              <span className="tc-service-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                </svg>
              </span>
              <div>
                <strong>Solarex Services</strong>
                <span>Terms & Conditions</span>
              </div>
            </div>

            <span className="tc-navigation-label">
              QUICK NAVIGATION
            </span>

            <nav className="tc-navigation">
              {visibleSections.map((section, index) => (
                <button
                  key={section.id}
                  type="button"
                  className={`tc-nav-item ${
                    activeSection === section.id ? "active" : ""
                  }`}
                  onClick={() => handleNavigation(section.id)}
                  onMouseEnter={() =>
                    handleSectionHover(section.id)
                  }
                  aria-current={
                    activeSection === section.id
                      ? "location"
                      : undefined
                  }
                >
                  <span className="tc-nav-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="tc-nav-label">
                    {section.title}
                  </span>

                  <span className="tc-nav-arrow">›</span>
                </button>
              ))}
            </nav>

            <button
              type="button"
              className="tc-view-all"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? "Show Less" : "View All Sections"}
              <span className={showAll ? "tc-chevron rotated" : "tc-chevron"}>
                ⌄
              </span>
            </button>

          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="tc-main">

          {/* BACK BUTTON */}
          <div className="tc-back-row">
            <button
              type="button"
              className="tc-back-button"
              onClick={handleBack}
              aria-label="Go back to previous page"
            >
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M19 12H5m0 0 7-7m-7 7 7 7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Back</span>
            </button>

            <span className="tc-breadcrumb">
              Home <span>/</span> Legal <span>/</span>
              <strong>Terms & Conditions</strong>
            </span>
          </div>

          {/* HERO CARD */}
          <section className="tc-welcome-card">

            <div className="tc-welcome-content">
              <span className="tc-eyebrow">
                <span className="tc-eyebrow-dot" />
                Solarex • LEGAL INFORMATION
              </span>

              <h1>
                Clear Terms.
                <br />
                <span>Better Solar Experience.</span>
              </h1>

              <p>
                Everything you need to know about our solar
                products, installation services, maintenance
                policies and customer responsibilities.
              </p>

              <div className="tc-hero-features">
                <span>
                  <i>✓</i> Transparent Services
                </span>
                <span>
                  <i>✓</i> Customer Protection
                </span>
              </div>

              <button
                type="button"
                className="tc-explore-button"
                onClick={() => handleNavigation("introduction")}
              >
                Explore Terms
                <span>→</span>
              </button>
            </div>

            <div className="tc-welcome-art" aria-hidden="true">
              <div className="tc-art-circle tc-art-circle-one" />
              <div className="tc-art-circle tc-art-circle-two" />
              <div className="tc-art-sun">
                <svg viewBox="0 0 120 120" fill="none">
                  <circle
                    cx="60"
                    cy="60"
                    r="24"
                    fill="#F58220"
                  />
                  <g
                    stroke="#F58220"
                    strokeWidth="5"
                    strokeLinecap="round"
                  >
                    <path d="M60 5v15M60 100v15M5 60h15M100 60h15" />
                    <path d="m21 21 11 11m56 56 11 11m0-78L88 32M32 88l-11 11" />
                  </g>
                </svg>
              </div>
              <div className="tc-art-panel">
                <svg viewBox="0 0 220 130" fill="none">
                  <path
                    d="M110 12 205 46 110 80 15 46 110 12Z"
                    fill="#F58220"
                  />
                  <path
                    d="m15 46 95 34 95-34v45l-95 34-95-34V46Z"
                    fill="#10294F"
                  />
                  <path
                    d="m62 63 95-34M109 80V12M15 68l95 34 95-34"
                    stroke="#fff"
                    strokeWidth="2"
                    opacity=".7"
                  />
                  <path
                    d="M110 12v68"
                    stroke="#fff"
                    strokeWidth="2"
                    opacity=".7"
                  />
                </svg>
              </div>
              <div className="tc-art-caption">
                <span>☀</span>
                <div>
                  <strong>Powering Tomorrow</strong>
                  <small>One solar solution at a time</small>
                </div>
              </div>
            </div>

          </section>

          {/* CONTENT CARD */}
          <section className="tc-content-card">

            <div className="tc-content-topline">
              <span />
              <p>Solarex TERMS OF SERVICE</p>
            </div>

            <div className="tc-content-intro">
              <span className="tc-intro-tag">
                IMPORTANT INFORMATION
              </span>
              <h2>Our Terms & Conditions</h2>
              <p>
                Please review the following policies to understand
                how Solarex works and what to expect when using
                our products and services.
              </p>
            </div>

            <div className="tc-sections">
              {termsSections.map((section, index) => (
                <section
                  key={section.id}
                  id={section.id}
                  ref={(element) => {
                    sectionRefs.current[section.id] = element;
                  }}
                  className={`tc-section ${
                    activeSection === section.id
                      ? "tc-section-active"
                      : ""
                  }`}
                  onMouseEnter={() =>
                    handleSectionHover(section.id)
                  }
                >
                  <div className="tc-section-heading">
                    <span className="tc-section-marker" />
                    <span className="tc-section-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h2>{section.title}</h2>
                  </div>

                  <div className="tc-section-body">
                    {section.content}
                  </div>
                </section>
              ))}
            </div>

            {/* SUPPORT FOOTER */}
            <div className="tc-support-card">
              <div className="tc-support-avatar">
                <svg viewBox="0 0 48 48" fill="none">
                  <circle cx="24" cy="24" r="23" fill="#F58220" />
                  <circle cx="24" cy="24" r="17" fill="#fff" />
                  <path
                    d="M14 24a10 10 0 0 1 20 0v6h-5v-7h5M14 23h5v8h-5v-7"
                    stroke="#10294F"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="24" cy="19" r="5" fill="#10294F" />
                  <path
                    d="M15 35c1-5 5-8 9-8s8 3 9 8"
                    fill="#10294F"
                  />
                </svg>
              </div>

              <div className="tc-support-divider" />

              <div className="tc-support-text">
                <span>WE ARE HERE TO HELP</span>
                <h3>Need Any Assistance?</h3>
                <p>
                  Have questions about our solar services or
                  policies? Our support team is ready to help.
                </p>
              </div>

              <div className="tc-support-decoration">
                <span />
                <span />
                <span />
              </div>

              <a href="/contact" className="tc-contact-button">
                Contact Us <span>→</span>
              </a>
            </div>

          </section>

          <div className="tc-bottom-note">
            <span>☀</span>
            <p>Solarex — Powering a brighter, cleaner tomorrow.</p>
          </div>

        </main>
      </div>
    </div>
  );
};

export default TermandconditionMain;
