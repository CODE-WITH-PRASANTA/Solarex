
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import { NavLink, useLocation } from "react-router-dom";

import {
  FaBars,
  FaTimes,
  FaChevronDown,
  FaPaperPlane,
} from "react-icons/fa";

import Solarx from "../../assets/Solarx.png";
import "./Navbar.css";

const NAVBAR_MOBILE_BREAKPOINT = 900;

const NAVBAR_BRAND_FIRST = "";
const NAVBAR_BRAND_SECOND = "";

// WHATSAPP CONFIGURATION
const NAVBAR_WHATSAPP_NUMBER = "919876543210";

const NAVBAR_WHATSAPP_MESSAGE =
  "Hello Solarx Team, I am interested in getting a free solar quote. Please share more details.";

const NavbarDropdowns = [
  {
    id: "services",
    title: "Services",
    activePath: "/services",
    items: [
      {
        title: "Solar Panel Installation",
        path: "/services/solar-panel-installation",
      },
      {
        title: "Solar Maintenance",
        path: "/services/solar-maintenance",
      },
    ],
  },
  {
    id: "packages",
    title: "Packages",
    activePath: "/packages",
    items: [
      {
        title: "Residential",
        path: "/packages/residential",
      },
      {
        title: "Commercial",
        path: "/packages/commercial",
      },
    ],
  },
  {
    id: "blog",
    title: "Blog",
    activePath: "/blog",
    items: [
      {
        title: "Blog",
        path: "/blog",
      },
      {
        title: "Blog Details",
        path: "/blog-details",
      },
    ],
  },
];

const NavbarLinksBefore = [
  { title: "Home", path: "/" },
  { title: "About Us", path: "/about" },
];

const NavbarLinksAfter = [
  { title: "Gallery", path: "/gallery" },
  { title: "Our Team", path: "/our-team" },
  { title: "FAQ", path: "/faq" },
  { title: "Contact", path: "/contact" },
];

const Navbar = () => {
  const [NavbarMenuOpen, setNavbarMenuOpen] = useState(false);
  const [NavbarActiveDropdown, setNavbarActiveDropdown] = useState(null);
  const [NavbarScrolled, setNavbarScrolled] = useState(false);

  const NavbarRootRef = useRef(null);

  const NavbarLocation = useLocation();

  const NavbarIsDesktop = () =>
    typeof window !== "undefined" &&
    window.innerWidth > NAVBAR_MOBILE_BREAKPOINT;

  // WHATSAPP QUOTE HANDLER
  const handleWhatsAppQuote = () => {
    const whatsappURL = `https://wa.me/${NAVBAR_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      NAVBAR_WHATSAPP_MESSAGE
    )}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");

    NavbarCloseMenu();
  };

  // Close everything
  const NavbarCloseMenu = useCallback(() => {
    setNavbarMenuOpen(false);
    setNavbarActiveDropdown(null);
  }, []);

  // Route change
  useEffect(() => {
    NavbarCloseMenu();
  }, [NavbarLocation.pathname, NavbarCloseMenu]);

  // Sticky navbar
  useEffect(() => {
    const handleNavbarScroll = () => {
      setNavbarScrolled(window.scrollY > 20);
    };

    handleNavbarScroll();

    window.addEventListener("scroll", handleNavbarScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleNavbarScroll);
    };
  }, []);

  // Outside click
  useEffect(() => {
    const handleNavbarOutsideClick = (event) => {
      if (
        NavbarRootRef.current &&
        !NavbarRootRef.current.contains(event.target)
      ) {
        setNavbarActiveDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleNavbarOutsideClick);
    document.addEventListener("touchstart", handleNavbarOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleNavbarOutsideClick
      );

      document.removeEventListener(
        "touchstart",
        handleNavbarOutsideClick
      );
    };
  }, []);

  // Escape key
  useEffect(() => {
    const handleNavbarEscape = (event) => {
      if (event.key === "Escape") {
        NavbarCloseMenu();
      }
    };

    document.addEventListener("keydown", handleNavbarEscape);

    return () => {
      document.removeEventListener(
        "keydown",
        handleNavbarEscape
      );
    };
  }, [NavbarCloseMenu]);

  // Mobile body scroll lock
  useEffect(() => {
    if (NavbarMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [NavbarMenuOpen]);

  // Resize handling
  useEffect(() => {
    const handleNavbarResize = () => {
      if (NavbarIsDesktop()) {
        NavbarCloseMenu();
      }
    };

    window.addEventListener("resize", handleNavbarResize);

    return () => {
      window.removeEventListener("resize", handleNavbarResize);
    };
  }, [NavbarCloseMenu]);

  // Dropdown click
  const handleNavbarDropdownClick = (id) => {
    setNavbarActiveDropdown((previous) =>
      previous === id ? null : id
    );
  };

  // Desktop hover
  const handleNavbarMouseEnter = (id) => {
    if (NavbarIsDesktop()) {
      setNavbarActiveDropdown(id);
    }
  };

  const handleNavbarMouseLeave = () => {
    if (NavbarIsDesktop()) {
      setNavbarActiveDropdown(null);
    }
  };

  // Active navigation class
  const NavbarLinkClass = ({ isActive }) =>
    `Navbar__link ${isActive ? "Navbar__link--active" : ""}`;

  const NavbarIsDropdownActive = (dropdown) => {
    return NavbarLocation.pathname.startsWith(
      dropdown.activePath
    );
  };

  // Dropdown component
  const NavbarRenderDropdown = (dropdown) => {
    const isOpen = NavbarActiveDropdown === dropdown.id;
    const isActive = NavbarIsDropdownActive(dropdown);

    return (
      <div
        key={dropdown.id}
        className={`Navbar__dropdown ${
          isOpen ? "Navbar__dropdown--open" : ""
        }`}
        onMouseEnter={() =>
          handleNavbarMouseEnter(dropdown.id)
        }
        onMouseLeave={handleNavbarMouseLeave}
      >
        <button
          type="button"
          className={`Navbar__link Navbar__dropdown-toggle ${
            isActive ? "Navbar__link--active" : ""
          }`}
          onClick={() =>
            handleNavbarDropdownClick(dropdown.id)
          }
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-controls={`Navbar-${dropdown.id}-menu`}
        >
          <span>{dropdown.title}</span>

          <FaChevronDown className="Navbar__dropdown-icon" />
        </button>

        <div
          id={`Navbar-${dropdown.id}-menu`}
          className="Navbar__dropdown-menu"
          aria-hidden={!isOpen}
        >
          <ul className="Navbar__dropdown-list">
            {dropdown.items.map((item) => (
              <li
                key={item.path}
                className="Navbar__dropdown-item"
              >
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `Navbar__service-item ${
                      isActive
                        ? "Navbar__service-item--active"
                        : ""
                    }`
                  }
                  onClick={NavbarCloseMenu}
                >
                  <span className="Navbar__service-dot" />

                  <span className="Navbar__service-title">
                    {item.title}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  return (
    <header
      ref={NavbarRootRef}
      className={`Navbar ${
        NavbarScrolled ? "Navbar--scrolled" : ""
      }`}
    >
      <nav
        className="Navbar__container"
        aria-label="Main navigation"
      >
        {/* BRAND */}

        <NavLink
          to="/"
          className="Navbar__brand"
          aria-label="Solarx home"
          onClick={NavbarCloseMenu}
        >
          <img
            src={Solarx}
            alt="Solarx logo"
            className="Navbar__logo"
            decoding="async"
            fetchPriority="high"
          />

          <span className="Navbar__brand-text">
            <span className="Navbar__brand-name">
              {NAVBAR_BRAND_FIRST}

              <span className="Navbar__brand-accent">
                {NAVBAR_BRAND_SECOND}
              </span>
            </span>
          </span>
        </NavLink>

        {/* MOBILE OVERLAY */}

        <div
          className={`Navbar__overlay ${
            NavbarMenuOpen ? "Navbar__overlay--visible" : ""
          }`}
          onClick={NavbarCloseMenu}
          aria-hidden="true"
        />

        {/* NAVIGATION MENU */}

        <div
          id="Navbar-menu"
          className={`Navbar__menu ${
            NavbarMenuOpen ? "Navbar__menu--open" : ""
          }`}
        >
          {/* MOBILE HEADER */}

          <div className="Navbar__mobile-header">
            <span className="Navbar__mobile-brand">
              <img
                src={Solarx}
                alt="Solarx logo"
                className="Navbar__mobile-logo"
              />

              <span className="Navbar__brand-name">
                {NAVBAR_BRAND_FIRST}

                <span className="Navbar__brand-dash">-</span>

                <span className="Navbar__brand-accent">
                  {NAVBAR_BRAND_SECOND}
                </span>
              </span>
            </span>

            <button
              type="button"
              className="Navbar__mobile-close"
              onClick={NavbarCloseMenu}
              aria-label="Close navigation menu"
            >
              <FaTimes />
            </button>
          </div>

          <div className="Navbar__links">
            {/* BEFORE DROPDOWNS */}

            {NavbarLinksBefore.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={NavbarLinkClass}
                onClick={NavbarCloseMenu}
              >
                {link.title}
              </NavLink>
            ))}

            {/* SERVICES, PACKAGES AND BLOG */}

            {NavbarDropdowns.map((dropdown) =>
              NavbarRenderDropdown(dropdown)
            )}

            {/* GALLERY, TEAM, FAQ, CONTACT */}

            {NavbarLinksAfter.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={NavbarLinkClass}
                onClick={NavbarCloseMenu}
              >
                {link.title}
              </NavLink>
            ))}
          </div>
        </div>

        {/* RIGHT SIDE */}

        <div className="Navbar__right">
          <button
            type="button"
            className="Navbar__quote"
            aria-label="Get a free quote on WhatsApp"
            onClick={handleWhatsAppQuote}
          >
            <span className="Navbar__quote-icon">
              <FaPaperPlane />
            </span>

            <span className="Navbar__quote-text">
              Get a Quote
            </span>
          </button>

          <button
            type="button"
            className="Navbar__hamburger"
            onClick={() =>
              setNavbarMenuOpen((previous) => !previous)
            }
            aria-label={
              NavbarMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={NavbarMenuOpen}
            aria-controls="Navbar-menu"
          >
            {NavbarMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
