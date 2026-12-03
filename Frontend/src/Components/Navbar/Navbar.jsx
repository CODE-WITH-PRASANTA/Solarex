import React, { useState, useEffect, useRef, useCallback } from "react";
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

const NAVBAR_BRAND_FIRST = "Solarx";
const NAVBAR_BRAND_SECOND = "Power";

const NAVBAR_QUOTE_PATH = "/contact";

const NavbarServices = [
  {
    title: "Solar Panel Installation",
    path: "/services/solar-panel-installation",
  },
  {
    title: "Solar Maintenance",
    path: "/services/solar-maintenance",
  },
];

const NavbarPackages = [
  {
    title: "Residential",
    path: "/packages/residential",
  },
  {
    title: "Commercial",
    path: "/packages/commercial",
  },
];

const NavbarLinksBefore = [
  { title: "Home", path: "/" },
  { title: "About Us", path: "/about" },
];

const NavbarLinksAfter = [
  { title: "Our Team", path: "/our-team" },
  { title: "FAQ", path: "/faq" },
  { title: "Contact", path: "/contact" },
];

const Navbar = () => {
  const [NavbarMenuOpen, setNavbarMenuOpen] = useState(false);
  const [NavbarServicesOpen, setNavbarServicesOpen] = useState(false);
  const [NavbarPackagesOpen, setNavbarPackagesOpen] = useState(false);
  const [NavbarScrolled, setNavbarScrolled] = useState(false);

  const NavbarDropdownRef = useRef(null);
  const NavbarPackagesRef = useRef(null);

  const NavbarLocation = useLocation();

  const NavbarIsDesktop = () =>
    typeof window !== "undefined" &&
    window.innerWidth > NAVBAR_MOBILE_BREAKPOINT;

  const NavbarCloseMenu = useCallback(() => {
    setNavbarMenuOpen(false);
    setNavbarServicesOpen(false);
    setNavbarPackagesOpen(false);
  }, []);

  // Close menus after route change
  useEffect(() => {
    NavbarCloseMenu();
  }, [NavbarLocation.pathname, NavbarCloseMenu]);

  // Sticky shadow on scroll
  useEffect(() => {
    const handleNavbarScroll = () =>
      setNavbarScrolled(window.scrollY > 20);

    handleNavbarScroll();

    window.addEventListener("scroll", handleNavbarScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener("scroll", handleNavbarScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleNavbarOutsideClick = (event) => {
      if (
        NavbarDropdownRef.current &&
        !NavbarDropdownRef.current.contains(event.target)
      ) {
        setNavbarServicesOpen(false);
      }

      if (
        NavbarPackagesRef.current &&
        !NavbarPackagesRef.current.contains(event.target)
      ) {
        setNavbarPackagesOpen(false);
      }
    };

    document.addEventListener("mousedown", handleNavbarOutsideClick);
    document.addEventListener("touchstart", handleNavbarOutsideClick, {
      passive: true,
    });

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
      if (event.key === "Escape") NavbarCloseMenu();
    };

    document.addEventListener("keydown", handleNavbarEscape);

    return () =>
      document.removeEventListener("keydown", handleNavbarEscape);
  }, [NavbarCloseMenu]);

  // Lock body scroll on mobile
  useEffect(() => {
    document.body.style.overflow = NavbarMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [NavbarMenuOpen]);

  // Reset drawer on desktop resize
  useEffect(() => {
    const handleNavbarResize = () => {
      if (NavbarIsDesktop()) NavbarCloseMenu();
    };

    window.addEventListener("resize", handleNavbarResize);

    return () =>
      window.removeEventListener("resize", handleNavbarResize);
  }, [NavbarCloseMenu]);

  // Services dropdown
  const handleNavbarDropdownEnter = () => {
    if (NavbarIsDesktop()) {
      setNavbarServicesOpen(true);
    }
  };

  const handleNavbarDropdownLeave = () => {
    if (NavbarIsDesktop()) {
      setNavbarServicesOpen(false);
    }
  };

  // Packages dropdown
  const handleNavbarPackagesEnter = () => {
    if (NavbarIsDesktop()) {
      setNavbarPackagesOpen(true);
    }
  };

  const handleNavbarPackagesLeave = () => {
    if (NavbarIsDesktop()) {
      setNavbarPackagesOpen(false);
    }
  };

  const NavbarLinkClass = ({ isActive }) =>
    `Navbar__link ${isActive ? "Navbar__link--active" : ""}`;

  const NavbarServicesActive =
    NavbarLocation.pathname.startsWith("/services");

  const NavbarPackagesActive =
    NavbarLocation.pathname.startsWith("/packages");

  return (
    <header
      className={`Navbar ${
        NavbarScrolled ? "Navbar--scrolled" : ""
      }`}
    >
      <nav className="Navbar__container" aria-label="Main navigation">

        {/* Brand */}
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
              <span className="Navbar__brand-dash">-</span>
              <span className="Navbar__brand-accent">
                {NAVBAR_BRAND_SECOND}
              </span>
            </span>
          </span>
        </NavLink>

        {/* Mobile Overlay */}
        <div
          className={`Navbar__overlay ${
            NavbarMenuOpen ? "Navbar__overlay--visible" : ""
          }`}
          onClick={NavbarCloseMenu}
          aria-hidden="true"
        />

        {/* Navigation Menu */}
        <div
          id="Navbar-menu"
          className={`Navbar__menu ${
            NavbarMenuOpen ? "Navbar__menu--open" : ""
          }`}
        >

          {/* Mobile Header */}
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

            {/* Before Links */}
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

            {/* Services Dropdown */}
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
                onClick={() =>
                  setNavbarServicesOpen((previous) => !previous)
                }
                aria-expanded={NavbarServicesOpen}
                aria-haspopup="true"
                aria-controls="Navbar-services-menu"
              >
                <span>Services</span>
                <FaChevronDown className="Navbar__dropdown-icon" />
              </button>

              <div
                id="Navbar-services-menu"
                className="Navbar__dropdown-menu"
              >
                <ul className="Navbar__dropdown-list">
                  {NavbarServices.map((service) => (
                    <li
                      key={service.path}
                      className="Navbar__dropdown-item"
                    >
                      <NavLink
                        to={service.path}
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
                          {service.title}
                        </span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Packages Dropdown */}
            <div
              className={`Navbar__dropdown Navbar__packages-dropdown ${
                NavbarPackagesOpen ? "Navbar__dropdown--open" : ""
              }`}
              ref={NavbarPackagesRef}
              onMouseEnter={handleNavbarPackagesEnter}
              onMouseLeave={handleNavbarPackagesLeave}
            >
              <button
                type="button"
                className={`Navbar__link Navbar__dropdown-toggle ${
                  NavbarPackagesActive ? "Navbar__link--active" : ""
                }`}
                onClick={() =>
                  setNavbarPackagesOpen((previous) => !previous)
                }
                aria-expanded={NavbarPackagesOpen}
                aria-haspopup="true"
                aria-controls="Navbar-packages-menu"
              >
                <span>Packages</span>
                <FaChevronDown className="Navbar__dropdown-icon" />
              </button>

              <div
                id="Navbar-packages-menu"
                className="Navbar__dropdown-menu"
              >
                <ul className="Navbar__dropdown-list">
                  {NavbarPackages.map((packageItem) => (
                    <li
                      key={packageItem.path}
                      className="Navbar__dropdown-item"
                    >
                      <NavLink
                        to={packageItem.path}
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
                          {packageItem.title}
                        </span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* After Links */}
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

        {/* Right Side */}
        <div className="Navbar__right">

          <NavLink
            to={NAVBAR_QUOTE_PATH}
            className="Navbar__quote"
            aria-label="Get a free quote"
            onClick={NavbarCloseMenu}
          >
            <span className="Navbar__quote-icon">
              <FaPaperPlane />
            </span>

            <span className="Navbar__quote-text">
              Get a Quote
            </span>
          </NavLink>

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
