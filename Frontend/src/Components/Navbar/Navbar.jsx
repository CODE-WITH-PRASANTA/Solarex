import React, { useState, useEffect, useRef, useCallback } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaChevronDown,
  FaUser,
} from "react-icons/fa";
import "./Navbar.css";

const BREAKPOINT = 1100;

const dropdowns = [
  {
    id: "services",
    title: "Services",
    activePath: "/services",
    items: [
      { title: "EV Charging Station", path: "/services/ev-charging" },
      {
        title: "Solar Panel Installation",
        path: "/services/solar-panel-installation",
      },
      { title: "Solar Maintenance", path: "/services/solar-maintenance" },
    ],
  },
  {
    id: "packages",
    title: "Packages",
    activePath: "/packages",
    items: [
      { title: "Residential", path: "/packages/residential" },
      { title: "Commercial", path: "/packages/commercial" },
    ],
  },
];

const linksBefore = [
  { title: "Home", path: "/" },
  { title: "About Us", path: "/about" },
  { title: "Products", path: "/product" },
];

const linksAfter = [
  { title: "Blog", path: "/blog" },
  { title: "Gallery", path: "/gallery" },
  { title: "Our Team", path: "/our-team" },
  { title: "FAQ", path: "/faq" },
  { title: "Contact", path: "/contact" },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const rootRef = useRef(null);
  const location = useLocation();

  const isDesktop = () => window.innerWidth > BREAKPOINT;

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setActive(null);
  }, []);

  // Close the menu whenever the route changes.
  useEffect(() => {
    closeMenu();
  }, [location.pathname, closeMenu]);

  // Scroll, outside-click, Escape and resize handlers.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    const onOutside = (event) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target)
      ) {
        setActive(null);
      }
    };

    const onEscape = (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    const onResize = () => {
      if (isDesktop()) {
        closeMenu();
      }
    };

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("touchstart", onOutside);
    document.addEventListener("keydown", onEscape);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("touchstart", onOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [closeMenu]);

  // Prevent background scrolling while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const linkClass = ({ isActive }) =>
    `Navbar__link ${isActive ? "Navbar__link--active" : ""}`;

  const renderLink = (link) => (
    <NavLink
      key={link.path}
      to={link.path}
      end={link.path === "/"}
      className={linkClass}
      onClick={closeMenu}
    >
      {link.title}
    </NavLink>
  );

  return (
    <header
      ref={rootRef}
      className={`Navbar ${scrolled ? "Navbar--scrolled" : ""}`}
    >
      <nav className="Navbar__container" aria-label="Main navigation">
        <NavLink
          to="/"
          className="Navbar__brand"
          aria-label="Solarex home"
          onClick={closeMenu}
        >
          <img
            src='https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/Solarex.webp'
            alt="Solarex logo"
            className="Navbar__logo"
            decoding="async"
          />
        </NavLink>

        <div
          className={`Navbar__overlay ${
            menuOpen ? "Navbar__overlay--visible" : ""
          }`}
          onClick={closeMenu}
          aria-hidden="true"
        />

        <div
          id="Navbar-menu"
          className={`Navbar__menu ${
            menuOpen ? "Navbar__menu--open" : ""
          }`}
        >
          <div className="Navbar__mobile-header">
            <span className="Navbar__mobile-brand">
              <img
                src="https://pub-94685c91e9234194a6c0bd1ea570dac3.r2.dev/assets/Solarex.webp"
                alt="Solarex logo"
                className="Navbar__mobile-logo"
              />
            </span>

            <button
              type="button"
              className="Navbar__mobile-close"
              onClick={closeMenu}
              aria-label="Close navigation menu"
            >
              <FaTimes />
            </button>
          </div>

          <div className="Navbar__links">
            {linksBefore.map(renderLink)}

            {dropdowns.map((dropdown) => (
              <div
                key={dropdown.id}
                className={`Navbar__dropdown ${
                  active === dropdown.id
                    ? "Navbar__dropdown--open"
                    : ""
                }`}
                onMouseEnter={() =>
                  isDesktop() && setActive(dropdown.id)
                }
                onMouseLeave={() =>
                  isDesktop() && setActive(null)
                }
              >
                <button
                  type="button"
                  className={`Navbar__link Navbar__dropdown-toggle ${
                    location.pathname.startsWith(dropdown.activePath)
                      ? "Navbar__link--active"
                      : ""
                  }`}
                  onClick={() =>
                    setActive((previous) =>
                      previous === dropdown.id ? null : dropdown.id
                    )
                  }
                  aria-expanded={active === dropdown.id}
                >
                  <span>{dropdown.title}</span>
                  <FaChevronDown className="Navbar__dropdown-icon" />
                </button>

                <div
                  className="Navbar__dropdown-menu"
                  aria-hidden={active !== dropdown.id}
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
                          onClick={closeMenu}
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
            ))}

            {linksAfter.map(renderLink)}
          </div>
        </div>

        <div className="Navbar__right">
          <NavLink
            to="/login"
            className="Navbar__login"
            aria-label="Login"
            onClick={closeMenu}
          >
            <FaUser />
            <span className="Navbar__login-text">Login</span>
          </NavLink>

          <button
            type="button"
            className="Navbar__hamburger"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={
              menuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="Navbar-menu"
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;