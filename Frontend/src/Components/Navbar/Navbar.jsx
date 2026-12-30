import React, { useState, useEffect, useRef, useCallback } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaChevronDown,
  FaUser,
  FaHeart,
  FaShoppingCart,
  FaSignOutAlt,
  FaMapMarkerAlt,
  FaBoxOpen,
  FaLock,
} from "react-icons/fa";
<<<<<<< HEAD
=======
import { useNavigate } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import { resolveMediaUrl } from "../../utils/resolveMediaUrl";
import Solarex from "../../assets/Solarex.png";
>>>>>>> 28f4b9ffbe40c5359998196ccd2db06285659692
import "./Navbar.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const BREAKPOINT = 1100;

const resolveAvatar = (avatar) => resolveMediaUrl(avatar);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("solarex_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const getInitials = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";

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
  const [user, setUser] = useState(readStoredUser);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { cartCount, wishlistCount: likesCount } = useShop();

  const rootRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const syncUser = () => setUser(readStoredUser());
    window.addEventListener("solarex-user-updated", syncUser);
    window.addEventListener("storage", syncUser);

    // Verify HttpOnly JWT cookie session against backend on load
    const verifySession = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/users/me`, {
          credentials: "include",
        });
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("solarex_user");
          setUser(null);
          return;
        }
        if (res.ok) {
          const result = await res.json();
          if (result?.data) {
            localStorage.setItem("solarex_user", JSON.stringify(result.data));
            setUser(result.data);
          }
        }
      } catch {
        // Keep cached user if backend is temporarily unreachable
      }
    };
    verifySession();

    return () => {
      window.removeEventListener("solarex-user-updated", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/api/users/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Clear local session even if request fails
    }
    localStorage.removeItem("solarex_user");
    setUser(null);
    setUserMenuOpen(false);
    closeMenu();
    window.dispatchEvent(new Event("solarex-user-updated"));
    navigate("/");
  };

  const isDesktop = () => window.innerWidth > BREAKPOINT;

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setActive(null);
    setUserMenuOpen(false);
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
        setUserMenuOpen(false);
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
          <div className="Navbar__icon-actions" aria-label="Wishlist and cart">
            <NavLink
              to="/wishlist"
              className={({ isActive }) => `Navbar__icon-btn${isActive ? " is-active" : ""}`}
              aria-label={`Wishlist, ${likesCount} items`}
              title="Wishlist"
              onClick={closeMenu}
            >
              <FaHeart className="Navbar__icon-svg" />
              <span
                className={`Navbar__icon-badge ${likesCount > 0 ? "Navbar__icon-badge--active" : ""}`}
              >
                {likesCount > 99 ? "99+" : likesCount}
              </span>
            </NavLink>

            <NavLink
              to="/cart"
              className={({ isActive }) => `Navbar__icon-btn${isActive ? " is-active" : ""}`}
              aria-label={`Cart, ${cartCount} items`}
              title="Cart"
              onClick={closeMenu}
            >
              <FaShoppingCart className="Navbar__icon-svg" />
              <span
                className={`Navbar__icon-badge ${cartCount > 0 ? "Navbar__icon-badge--active" : ""}`}
              >
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            </NavLink>
          </div>

          {user ? (
            <div className={`Navbar__user ${userMenuOpen ? "is-open" : ""}`}>
              <button
                type="button"
                className="Navbar__user-trigger"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                aria-label="User account menu"
              >
                <span className="Navbar__user-avatar">
                  {user.avatar ? (
                    <img src={resolveAvatar(user.avatar)} alt={user.name || "User"} />
                  ) : (
                    getInitials(user.name)
                  )}
                </span>
                <span className="Navbar__user-name">
                  {String(user.name || "Account").split(/\s+/)[0]}
                </span>
                <FaChevronDown className="Navbar__user-caret" />
              </button>

              <div className="Navbar__user-menu" role="menu" aria-hidden={!userMenuOpen}>
                <div className="Navbar__user-card is-simple">
                  <span className="Navbar__user-avatar is-lg">
                    {user.avatar ? (
                      <img src={resolveAvatar(user.avatar)} alt={user.name || "User"} />
                    ) : (
                      getInitials(user.name)
                    )}
                  </span>
                  <div className="Navbar__user-details">
                    <strong>{user.name}</strong>
                  </div>
                </div>

                <div className="Navbar__user-links">
                  <NavLink to="/account?tab=profile" role="menuitem" onClick={closeMenu}>
                    <FaUser />
                    <span>My Profile</span>
                  </NavLink>
                  <NavLink to="/account?tab=address" role="menuitem" onClick={closeMenu}>
                    <FaMapMarkerAlt />
                    <span>Saved Address</span>
                  </NavLink>
                  <NavLink to="/account?tab=orders" role="menuitem" onClick={closeMenu}>
                    <FaBoxOpen />
                    <span>My Orders</span>
                  </NavLink>
                  <NavLink to="/account?tab=password" role="menuitem" onClick={closeMenu}>
                    <FaLock />
                    <span>Reset Password</span>
                  </NavLink>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  className="Navbar__user-logout"
                  onClick={handleLogout}
                >
                  <FaSignOutAlt /> Log Out
                </button>
              </div>
            </div>
          ) : (
            <NavLink
              to="/login"
              className="Navbar__login"
              aria-label="Login"
              onClick={closeMenu}
            >
              <FaUser />
              <span className="Navbar__login-text">Login</span>
            </NavLink>
          )}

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