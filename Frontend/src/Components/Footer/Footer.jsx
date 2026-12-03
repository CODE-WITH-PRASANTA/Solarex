
import React, { useEffect, useRef, useState } from "react";
import "./Footer.css";
import navbarLogo from "../../assets/Solarx.png";

/* ---------- Reusable SVG Icon ---------- */

const Icon = ({ children, size = 20, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    {children}
  </svg>
);

const icons = {
  home: (
    <Icon size={18}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h5v-6h4v6h5V9.5" />
    </Icon>
  ),

  about: (
    <Icon size={18}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M16 5.2a3 3 0 0 1 0 5.6" />
      <path d="M18 14.3c1.8.7 3 2.4 3 4.7" />
    </Icon>
  ),

  services: (
    <Icon size={18}>
      <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="m3 12 9 4.5 9-4.5" />
      <path d="m3 16.5 9 4.5 9-4.5" />
    </Icon>
  ),

  packages: (
    <Icon size={18}>
      <path d="m12 3 8 4v10l-8 4-8-4V7l8-4Z" />
      <path d="m4 7 8 4 8-4M12 11v10" />
    </Icon>
  ),

  ev: (
    <Icon size={18}>
      <rect x="4" y="3" width="10" height="18" rx="1.5" />
      <path d="M2.5 21h13m-5-13-2.5 4H11l-2.5 4" />
      <path d="M14 8h2.5a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 0 3 0V9l-2-2" />
    </Icon>
  ),

  faq: (
    <Icon size={18}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8" />
      <circle cx="12" cy="16.8" r=".6" fill="currentColor" />
    </Icon>
  ),

  contact: (
    <Icon size={18}>
      <path d="M21 12a8 8 0 0 1-11.7 7L4 20l1.1-4.6A8 8 0 1 1 21 12Z" />
      <path d="M8.5 11h7M8.5 14h4" />
    </Icon>
  ),

  panel: (
    <Icon size={18}>
      <path d="M5 4h14l2 10H3L5 4Z" />
      <path d="M12 4v10M4 9h16M8.5 4 7 14M15.5 4 17 14" />
      <path d="M12 14v5M8 21h8" />
    </Icon>
  ),

  battery: (
    <Icon size={18}>
      <rect x="2.5" y="7" width="17" height="10" rx="2" />
      <path d="M22 11v2m-10.5-4-2 3h3l-2 3" />
    </Icon>
  ),

  maintenance: (
    <Icon size={18}>
      <path d="M14.5 6.5a4 4 0 0 0 5 5L21 13l-8 8a2.1 2.1 0 0 1-3-3l8-8-1.5-1.5Z" />
      <path d="m3 3 5 5M8 3 3 8m2.5-2.5 8 8" />
    </Icon>
  ),

  phone: (
    <Icon size={20}>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </Icon>
  ),

  mail: (
    <Icon size={20}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </Icon>
  ),

  pin: (
    <Icon size={20}>
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </Icon>
  ),

  chevron: (
    <Icon size={14} strokeWidth="2.6">
      <path d="m9 6 6 6-6 6" />
    </Icon>
  ),

  check: (
    <Icon size={14} strokeWidth="3">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  ),
};

/* ---------- Social Media ---------- */

const socials = [
  {
    name: "Facebook",
    href: "https://facebook.com",
    cls: "footer-social-facebook",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3Z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    cls: "footer-social-instagram",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    cls: "footer-social-linkedin",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M4.5 9h3v10.5h-3V9Zm1.5-4.8a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM10 9h2.9v1.4c.5-.9 1.6-1.7 3.2-1.7 3.1 0 3.9 2 3.9 4.7v6.1h-3v-5.4c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8v5.5h-3V9Z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
    cls: "footer-social-youtube",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com",
    cls: "footer-social-x",
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />
      </svg>
    ),
  },
];

/* ---------- Footer Content ---------- */

const exploreLinks = [
  { label: "Home", href: "/", icon: icons.home },
  { label: "About Us", href: "/about", icon: icons.about },
  { label: "Services", href: "/services", icon: icons.services },
  { label: "Packages", href: "/packages", icon: icons.packages },
  { label: "EV Charges", href: "/ev-charges", icon: icons.ev },
  { label: "FAQ", href: "/faq", icon: icons.faq },
  { label: "Contact", href: "/contact", icon: icons.contact },
];

const solutionLinks = [
  { label: "Solar Panels", href: "/solar-panels", icon: icons.panel },
  { label: "Battery Storage", href: "/battery-storage", icon: icons.battery },
  { label: "Maintenance", href: "/maintenance", icon: icons.maintenance },
];

const certifications = ["MNRE", "BIS Certified", "ISO 9001"];

/* ---------- Footer Component ---------- */

const Footer = () => {
  const footerRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = footerRef.current;

    if (!node) return undefined;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const year = new Date().getFullYear();

  return (
    <footer
      ref={footerRef}
      className={`footer ${visible ? "footer-visible" : ""}`}
    >
      <div className="footer-glow footer-glow-left" aria-hidden="true" />
      <div className="footer-glow footer-glow-right" aria-hidden="true" />

      <div className="footer-container">
        <div className="footer-grid">

          {/* Brand */}

          <div className="footer-brand">
            <a href="/" className="footer-logo-link" aria-label="Famous Power home">
              <img
                src={navbarLogo}
                alt="Famous Power logo"
                className="footer-logo"
                loading="lazy"
              />

              <span className="footer-logo-text">
                

                
              </span>
            </a>

            <p className="footer-description">
              Famous Power is India’s trusted solar specialist, helping homes
              and businesses cut electricity bills, reduce carbon emissions,
              and build a cleaner, greener tomorrow.
            </p>

            <ul className="footer-socials" aria-label="Social media">
              {socials.map((s) => (
                <li key={s.name} className="footer-socials-item">
                  <a
                    href={s.href}
                    className={`footer-social-link ${s.cls}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    title={s.name}
                  >
                    {s.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore */}

          <nav className="footer-column footer-explore" aria-label="Explore">
            <h3 className="footer-title">Explore</h3>

            <ul className="footer-list footer-list-two">
              {exploreLinks.map((item) => (
                <li key={item.label} className="footer-list-item">
                  <a href={item.href} className="footer-link">
                    <span className="footer-link-icon">{item.icon}</span>
                    <span className="footer-link-text">{item.label}</span>
                    <span className="footer-link-arrow">{icons.chevron}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Solar Solutions */}

          <nav className="footer-column footer-solutions" aria-label="Solar solutions">
            <h3 className="footer-title">Solar Solutions</h3>

            <ul className="footer-list">
              {solutionLinks.map((item) => (
                <li key={item.label} className="footer-list-item">
                  <a href={item.href} className="footer-link">
                    <span className="footer-link-icon">{item.icon}</span>
                    <span className="footer-link-text">{item.label}</span>
                    <span className="footer-link-arrow">{icons.chevron}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}

          <div className="footer-column footer-contact">
            <h3 className="footer-title">Get in Touch</h3>

            <ul className="footer-contact-list">
              <li className="footer-contact-item">
                <span className="footer-contact-icon">{icons.phone}</span>
                <a href="tel:+910000000000" className="footer-contact-text">
                  +91 00000 00000
                </a>
              </li>

              <li className="footer-contact-item">
                <span className="footer-contact-icon">{icons.mail}</span>
                <a
                  href="mailto:hello@famouspower.in"
                  className="footer-contact-text"
                >
                  hello@famouspower.in
                </a>
              </li>

              <li className="footer-contact-item">
                <span className="footer-contact-icon">{icons.pin}</span>
                <span className="footer-contact-text">
                  Bhubaneswar, Odisha, India
                </span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {year} Famous Power. All rights reserved.
          </p>

          <div className="footer-badges" aria-label="Accreditations">
            <span className="footer-badges-check">{icons.check}</span>

            {certifications.map((c, i) => (
              <React.Fragment key={c}>
                {i > 0 && (
                  <span
                    className="footer-badges-dot"
                    aria-hidden="true"
                  />
                )}

                <span className="footer-badges-text">{c}</span>
              </React.Fragment>
            ))}
          </div>

          <div className="footer-legal">
            <a href="/privacy-policy" className="footer-legal-link">
              Privacy Policy
            </a>

            <a href="/terms" className="footer-legal-link">
              Terms & Conditions
            </a>
          </div>
        </div>
      </div>

      {/* ---------- Premium Brand-Colored Landscape ---------- */}

      <div className="footer-scene" aria-hidden="true">
        <svg
          className="footer-scene-svg"
          viewBox="0 0 1440 110"
          preserveAspectRatio="xMidYMax slice"
        >
          <defs>

            {/* Background hill - cream and gold */}

            <linearGradient
              id="footerHillBack"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0" stopColor="#FFF2E2" />
              <stop offset="1" stopColor="#F5D8B4" />
            </linearGradient>

            {/* Middle hill - soft orange */}

            <linearGradient
              id="footerHillMid"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0" stopColor="#E79E21" />
              <stop offset="1" stopColor="#E08005" />
            </linearGradient>

            {/* Front hill - deep Famous Power orange */}

            <linearGradient
              id="footerHillFront"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0" stopColor="#B34F05" />
              <stop offset="1" stopColor="#7D1204" />
            </linearGradient>

            {/* Solar panel - premium brown */}

            <linearGradient
              id="footerPanelFill"
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop offset="0" stopColor="#7D1204" />
              <stop offset="1" stopColor="#321B16" />
            </linearGradient>

            {/* Solar highlight */}

            <linearGradient
              id="footerPanelShine"
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop offset="0" stopColor="#E79E21" stopOpacity=".45" />
              <stop offset="1" stopColor="#FFF2E2" stopOpacity=".05" />
            </linearGradient>

          </defs>

          {/* Background hills */}

          <path
            d="M0 70 C180 35 340 55 520 72 C700 90 860 45 1040 58 C1200 68 1330 55 1440 62 L1440 110 L0 110 Z"
            fill="url(#footerHillBack)"
          />

          {/* Wind turbines */}

          <g
            stroke="#E79E21"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity=".55"
            fill="none"
          >
            <path d="M1040 78 L1044 38" />

            <g
              className="footer-turbine-blades footer-turbine-blades-slow"
              style={{ transformOrigin: "1044px 38px" }}
              strokeWidth="2.8"
            >
              <path d="M1044 38 L1044 14" />
              <path d="M1044 38 L1065 50" />
              <path d="M1044 38 L1023 50" />
            </g>

            <path d="M1250 74 L1255 26" strokeWidth="3" />

            <g
              className="footer-turbine-blades"
              style={{ transformOrigin: "1255px 26px" }}
              strokeWidth="3"
            >
              <path d="M1255 26 L1255 0" />
              <path d="M1255 26 L1278 39" />
              <path d="M1255 26 L1232 39" />
            </g>
          </g>

          {/* Middle hills */}

          <path
            d="M0 88 C220 68 420 78 640 88 C860 98 1060 68 1250 76 C1340 80 1400 78 1440 76 L1440 110 L0 110 Z"
            fill="url(#footerHillMid)"
          />

          {/* Solar panel array */}

          <g transform="translate(70 22) rotate(-6)">

            <polygon
              points="30,40 170,26 205,64 52,82"
              fill="url(#footerPanelFill)"
              stroke="#E79E21"
              strokeWidth="1.6"
            />

            {/* Solar panel grid */}

            <g
              stroke="#FFF2E2"
              strokeWidth="1"
              opacity=".85"
            >
              <line x1="78" y1="34" x2="98" y2="73" />
              <line x1="124" y1="30" x2="140" y2="69" />
              <line x1="41" y1="52" x2="188" y2="42" />
              <line x1="46" y1="67" x2="198" y2="53" />
            </g>

            {/* Panel shine */}

            <polygon
              points="30,40 170,26 176,32 38,47"
              fill="url(#footerPanelShine)"
            />

            {/* Panel support */}

            <path
              d="M52 82 L50 100 M205 64 L207 100"
              stroke="#7D1204"
              strokeWidth="2.4"
            />
          </g>

          {/* Front hill */}

          <path
            d="M0 98 C180 90 330 96 520 101 C760 108 940 90 1160 89 C1290 88 1380 82 1440 76 L1440 110 L0 110 Z"
            fill="url(#footerHillFront)"
          />

          {/* Left decorative leaves */}

          <g>
            <path
              d="M8 86 C16 66 34 58 52 60 C44 74 30 83 8 86Z"
              fill="#E79E21"
            />

            <path
              d="M0 98 C10 82 24 76 40 78 C32 91 20 97 0 98Z"
              fill="#E08005"
            />

            <circle cx="330" cy="102" r="7" fill="#E79E21" />
            <circle cx="346" cy="104" r="5" fill="#FFF2E2" />
          </g>

          {/* Right decorative elements */}

          <g fill="#E79E21">
            <circle cx="1320" cy="90" r="7" />
            <circle cx="1340" cy="92" r="9" fill="#FFF2E2" />
            <circle cx="1365" cy="90" r="6" />
            <circle cx="1405" cy="84" r="8" fill="#E08005" />
          </g>

        </svg>
      </div>
    </footer>
  );
};

export default Footer;
