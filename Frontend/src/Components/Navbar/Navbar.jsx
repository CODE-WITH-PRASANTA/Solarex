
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
  FaShoppingCart,
} from "react-icons/fa";

import Solarex from "../../assets/Solarex.png";
import "./Navbar.css";

const NAVBAR_MOBILE_BREAKPOINT = 1100;
const CART_STORAGE_KEY = "solarex_cart";

const NAVBAR_BRAND_FIRST = "";
const NAVBAR_BRAND_SECOND = "";

const NavbarDropdowns = [
  {
    id: "services",
    title: "Services",
    activePath: "/services",
    items: [
      {
        title: "EV Charging Station",
        path: "/services/ev-charging",
      },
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
  { title: "Products", path: "/product" },
];

const NavbarLinksAfter = [
  { title: "Gallery", path: "/gallery" },
  { title: "Our Team", path: "/our-team" },
  { title: "FAQ", path: "/faq" },
  { title: "Contact", path: "/contact" },
];

/* =========================================================
   CART HELPERS
========================================================= */

const getCartItemCount = () => {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!storedCart) return 0;

    const parsedCart = JSON.parse(storedCart);

    const items = Array.isArray(parsedCart)
      ? parsedCart
      : Array.isArray(parsedCart?.items)
      ? parsedCart.items
      : [];

    return items.reduce((total, item) => {
      return total + Math.max(
        0,
        Number(item.quantity ?? item.qty ?? 1) || 0
      );
    }, 0);
  } catch (error) {
    console.error("Unable to read Solarex cart:", error);
    return 0;
  }
};

const Navbar = () => {
  const [NavbarMenuOpen, setNavbarMenuOpen] = useState(false);

  const [NavbarActiveDropdown, setNavbarActiveDropdown] =
    useState(null);

  const [NavbarScrolled, setNavbarScrolled] = useState(false);

  const [NavbarCartCount, setNavbarCartCount] = useState(0);

  const NavbarRootRef = useRef(null);

  const NavbarLocation = useLocation();

  const NavbarIsDesktop = () =>
    typeof window !== "undefined" &&
    window.innerWidth > NAVBAR_MOBILE_BREAKPOINT;

  const NavbarCloseMenu = useCallback(() => {
    setNavbarMenuOpen(false);
    setNavbarActiveDropdown(null);
  }, []);

  /* =========================================================
     CART COUNT SYNC
  ========================================================= */

  const updateNavbarCart = useCallback(() => {
    setNavbarCartCount(getCartItemCount());
  }, []);

  useEffect(() => {
    updateNavbarCart();

    const handleCartUpdate = () => {
      updateNavbarCart();
    };

    window.addEventListener(
      "solarex-cart-updated",
      handleCartUpdate
    );

    window.addEventListener("storage", handleCartUpdate);

    return () => {
      window.removeEventListener(
        "solarex-cart-updated",
        handleCartUpdate
      );

      window.removeEventListener("storage", handleCartUpdate);
    };
  }, [updateNavbarCart]);

  /* =========================================================
     CART BUTTON
  ========================================================= */

  const handleNavbarCartClick = () => {
    NavbarCloseMenu();

    window.dispatchEvent(
      new CustomEvent("solarex:open-cart")
    );
  };

  /* =========================================================
     ROUTE CHANGE
  ========================================================= */

  useEffect(() => {
    NavbarCloseMenu();
  }, [NavbarLocation.pathname, NavbarCloseMenu]);

  /* =========================================================
     SCROLL
  ========================================================= */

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

  /* =========================================================
     OUTSIDE CLICK
  ========================================================= */

  useEffect(() => {
    const handleNavbarOutsideClick = (event) => {
      if (
        NavbarRootRef.current &&
        !NavbarRootRef.current.contains(event.target)
      ) {
        setNavbarActiveDropdown(null);
      }
    };

    document.addEventListener(
      "mousedown",
      handleNavbarOutsideClick
    );

    document.addEventListener(
      "touchstart",
      handleNavbarOutsideClick
    );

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

  /* =========================================================
     ESCAPE KEY
  ========================================================= */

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

  /* =========================================================
     BODY SCROLL
  ========================================================= */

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

  /* =========================================================
     RESIZE
  ========================================================= */

  useEffect(() => {
    const handleNavbarResize = () => {
      if (NavbarIsDesktop()) {
        NavbarCloseMenu();
      }
    };

    window.addEventListener("resize", handleNavbarResize);

    return () => {
      window.removeEventListener(
        "resize",
        handleNavbarResize
      );
    };
  }, [NavbarCloseMenu]);

  /* =========================================================
     DROPDOWN HANDLERS
  ========================================================= */

  const handleNavbarDropdownClick = (id) => {
    setNavbarActiveDropdown((previous) =>
      previous === id ? null : id
    );
  };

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

  const NavbarLinkClass = ({ isActive }) =>
    `Navbar__link ${
      isActive ? "Navbar__link--active" : ""
    }`;

  const NavbarIsDropdownActive = (dropdown) =>
    NavbarLocation.pathname.startsWith(dropdown.activePath);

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

  /* =========================================================
     JSX
  ========================================================= */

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
          aria-label="Solarex home"
          onClick={NavbarCloseMenu}
        >
          <img
            src={Solarex}
            alt="Solarex logo"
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
            NavbarMenuOpen
              ? "Navbar__overlay--visible"
              : ""
          }`}
          onClick={NavbarCloseMenu}
          aria-hidden="true"
        />

        {/* NAVIGATION MENU */}

        <div
          id="Navbar-menu"
          className={`Navbar__menu ${
            NavbarMenuOpen
              ? "Navbar__menu--open"
              : ""
          }`}
        >
          <div className="Navbar__mobile-header">
            <span className="Navbar__mobile-brand">
              <img
                src={Solarex}
                alt="Solarex logo"
                className="Navbar__mobile-logo"
              />

              <span className="Navbar__brand-name">
                {NAVBAR_BRAND_FIRST}

                <span className="Navbar__brand-dash">
                  -
                </span>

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

            {NavbarDropdowns.map((dropdown) =>
              NavbarRenderDropdown(dropdown)
            )}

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

          {/* SHOPPING CART */}

          <button
            type="button"
            className="Navbar__cart"
            onClick={handleNavbarCartClick}
            aria-label={`Shopping cart, ${NavbarCartCount} items`}
            title="Shopping Cart"
          >
            <FaShoppingCart className="Navbar__cart-icon" />

            <span className="Navbar__cart-text">
              Cart
            </span>

            <span
              className={`Navbar__cart-count ${
                NavbarCartCount > 0
                  ? "Navbar__cart-count--active"
                  : ""
              }`}
              aria-live="polite"
            >
              {NavbarCartCount > 99
                ? "99+"
                : NavbarCartCount}
            </span>
          </button>

          {/* HAMBURGER */}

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
