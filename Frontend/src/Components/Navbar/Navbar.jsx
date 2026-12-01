import React, { useState, useEffect, useRef, useCallback } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaChevronDown,
  FaPaperPlane,
} from "react-icons/fa";

import NavbarLogo from "../../assets/navbarlogo.webp";
import "./Navbar.css";

/* Breakpoint where the desktop menu becomes the mobile drawer.
   Keep this in sync with the 900px media query in Navbar.css */
const NAVBAR_MOBILE_BREAKPOINT = 900;

/* Brand name shown beside the logo image */
const NAVBAR_BRAND_FIRST = "Famous";
const NAVBAR_BRAND_SECOND = "Power";

/* Quote button */
const NAVBAR_QUOTE_PATH = "/contact";

const NavbarServices = [
  { title: "Solar Panel Installation", path: "/services/solar-panel-installation" },
  { title: "Solar Maintenance", path: "/services/solar-maintenance" },
  { title: "EV Charging Solutions", path: "/services/ev-charging" },
  { title: "Solar Energy Systems", path: "/services/solar-energy" },
];

const NavbarLinksBefore = [
  { title: "Home", path: "/" },
  { title: "About Us", path: "/about" },
];

const NavbarLinksAfter = [
  { title: "Packages", path: "/packages" },
  { title: "EV Charges", path: "/ev-charges" },
  { title: "FAQ", path: "/faq" },
  { title: "Contact", path: "/contact" },
];

const Navbar = () => {
  const [NavbarMenuOpen, setNavbarMenuOpen] = useState(false);
  const [NavbarServicesOpen, setNavbarServicesOpen] = useState(false);
  const [NavbarScrolled, setNavbarScrolled] = useState(false);

  const NavbarDropdownRef = useRef(null);
  const NavbarLocation = useLocation();

  const NavbarIsDesktop = () =>
    typeof window !== "undefined" &&
    window.innerWidth > NAVBAR_MOBILE_BREAKPOINT;

  const NavbarCloseMenu = useCallback(() => {
    setNavbarMenuOpen(false);
    setNavbarServicesOpen(false);
  }, []);

  /* Close menus after route change */
  useEffect(() => {
    NavbarCloseMenu();
  }, [NavbarLocation.pathname, NavbarCloseMenu]);

  /* Sticky shadow / shrink on scroll */
  useEffect(() => {
    const handleNavbarScroll = () => setNavbarScrolled(window.scrollY > 20);

    handleNavbarScroll();
    window.addEventListener("scroll", handleNavbarScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleNavbarScroll);
  }, []);

  /* Close dropdown when clicking / tapping outside */
  useEffect(() => {
    const handleNavbarOutsideClick = (event) => {
      if (
        NavbarDropdownRef.current &&
        !NavbarDropdownRef.current.contains(event.target)
      ) {
        setNavbarServicesOpen(false);
      }
    };

    document.addEventListener("mousedown", handleNavbarOutsideClick);
    document.addEventListener("touchstart", handleNavbarOutsideClick, {
      passive: true,
    });

    return () => {
      document.removeEventListener("mousedown", handleNavbarOutsideClick);
      document.removeEventListener("touchstart", handleNavbarOutsideClick);
    };
  }, []);

  /* Escape key closes everything */
  useEffect(() => {
    const handleNavbarEscape = (event) => {
      if (event.key === "Escape") NavbarCloseMenu();
    };

    document.addEventListener("keydown", handleNavbarEscape);
    return () => document.removeEventListener("keydown", handleNavbarEscape);
  }, [NavbarCloseMenu]);

  /* Lock page scroll while mobile drawer is open */
  useEffect(() => {
    document.body.style.overflow = NavbarMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [NavbarMenuOpen]);

  /* Reset menu state when resizing up to desktop */
  useEffect(() => {
    const handleNavbarResize = () => {
      if (NavbarIsDesktop()) setNavbarMenuOpen(false);
    };

    window.addEventListener("resize", handleNavbarResize);
    return () => window.removeEventListener("resize", handleNavbarResize);
  }, []);

  /* Hover to open on desktop only (click / tap still works everywhere) */
  const handleNavbarDropdownEnter = () => {
    if (NavbarIsDesktop()) setNavbarServicesOpen(true);
  };

  const handleNavbarDropdownLeave = () => {
    if (NavbarIsDesktop()) setNavbarServicesOpen(false);
  };

  const NavbarLinkClass = ({ isActive }) =>
    `Navbar__link ${isActive ? "Navbar__link--active" : ""}`;

  const NavbarServicesActive = NavbarLocation.pathname.startsWith("/services");

  return (
    <header className={`Navbar ${NavbarScrolled ? "Navbar--scrolled" : ""}`}>
      <nav className="Navbar__container" aria-label="Main navigation">
        {/* Brand: logo image + name */}
        <NavLink
          to="/"
          className="Navbar__brand"
          aria-label="Famous-Power home"
          onClick={NavbarCloseMenu}
        >
          <img
            src={NavbarLogo}
            alt="Famous-Power logo"
            className="Navbar__logo"
            decoding="async"
            fetchpriority="high"
          />

          <span className="Navbar__brand-text">
            <span className="Navbar__brand-name">
              {NAVBAR_BRAND_FIRST}
              <span className="Navbar__brand-dash">-</span>
              <span className="Navbar__brand-accent">{NAVBAR_BRAND_SECOND}</span>
            </span>
            <span className="Navbar__brand-tag">Solar &amp; EV Solutions</span>
          </span>
        </NavLink>

        {/* Mobile overlay */}
        <div
          className={`Navbar__overlay ${
            NavbarMenuOpen ? "Navbar__overlay--visible" : ""
          }`}
          onClick={NavbarCloseMenu}
          aria-hidden="true"
        />

        {/* Menu / drawer */}
        <div
          id="Navbar-menu"
          className={`Navbar__menu ${NavbarMenuOpen ? "Navbar__menu--open" : ""}`}
        >
          {/* Drawer header (mobile only) */}
          <div className="Navbar__mobile-header">
            <span className="Navbar__mobile-brand">
              <img
                src={NavbarLogo}
                alt="Famous-Power logo"
                className="Navbar__mobile-logo"
                decoding="async"
              />
              <span className="Navbar__brand-name">
                {NAVBAR_BRAND_FIRST}
                <span className="Navbar__brand-dash">-</span>
                <span className="Navbar__brand-accent">{NAVBAR_BRAND_SECOND}</span>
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

            {/* Services dropdown */}
            <div
              className={`Navbar__dropdown ${
                NavbarServicesOpen ? "Navbar__dropdown--open" : ""
              }`}
              ref={NavbarDropdownRef}
              onMouseEnter={handleNavbarDropdownEnter}
              onMouseLeave={handleNavbarDropdownLeave}
            >
              <button
                type="button"
                className={`Navbar__link Navbar__dropdown-toggle ${
                  NavbarServicesActive ? "Navbar__link--active" : ""
                }`}
                onClick={() => setNavbarServicesOpen((previous) => !previous)}
                aria-expanded={NavbarServicesOpen}
                aria-haspopup="true"
                aria-controls="Navbar-services-menu"
              >
                <span>Services</span>
                <FaChevronDown
                  className="Navbar__dropdown-icon"
                  aria-hidden="true"
                />
              </button>

              <div
                id="Navbar-services-menu"
                className="Navbar__dropdown-menu"
              >
                <ul className="Navbar__dropdown-list">
                  {NavbarServices.map((service) => (
                    <li key={service.path} className="Navbar__dropdown-item">
                      <NavLink
                        to={service.path}
                        className={({ isActive }) =>
                          `Navbar__service-item ${
                            isActive ? "Navbar__service-item--active" : ""
                          }`
                        }
                        onClick={NavbarCloseMenu}
                      >
                        <span
                          className="Navbar__service-dot"
                          aria-hidden="true"
                        />
                        <span className="Navbar__service-title">
                          {service.title}
                        </span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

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

        {/* Right corner: Get a Quote + hamburger */}
        <div className="Navbar__right">
          <NavLink
            to={NAVBAR_QUOTE_PATH}
            className="Navbar__quote"
            aria-label="Get a free quote"
            onClick={NavbarCloseMenu}
          >
            <span className="Navbar__quote-icon" aria-hidden="true">
              <FaPaperPlane />
            </span>
            <span className="Navbar__quote-text">Get a Quote</span>
          </NavLink>

          <button
            type="button"
            className="Navbar__hamburger"
            onClick={() => setNavbarMenuOpen((previous) => !previous)}
            aria-label={
              NavbarMenuOpen ? "Close navigation menu" : "Open navigation menu"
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