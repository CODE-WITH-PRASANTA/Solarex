import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Calculator,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  HardHat,
  LayoutDashboard,
  LogOut,
  MapPin,
  Search,
  Settings,
  UserRound,
  X,
} from "lucide-react";

import { flatRoutes, findRoute, prettify } from "../adminMenu";
import "./Topbar.css";

/* Sample notifications. Replace with data from your API. */
const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    icon: Calculator,
    title: "New quote request",
    message: "A 5 kW residential solar quote was just submitted.",
    time: "Just now",
    unread: true,
  },
  {
    id: 2,
    icon: MapPin,
    title: "Site survey booked",
    message: "A rooftop survey is scheduled for tomorrow, 11:00 AM.",
    time: "1 hour ago",
    unread: true,
  },
  {
    id: 3,
    icon: HardHat,
    title: "Installation completed",
    message: "A commercial rooftop installation was marked complete.",
    time: "Yesterday",
    unread: false,
  },
];

const Topbar = ({
  toggleSidebar,
  isCollapsed = false,
  isMobileOpen = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const route = findRoute(location.pathname);
  const currentTitle = route?.title || prettify(location.pathname);
  const parentTitle = route?.parent || null;
  const CurrentIcon = route?.icon || LayoutDashboard;

  /* ---------- state ---------- */
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [cursor, setCursor] = useState(0);

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  /* ---------- search results ---------- */
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return flatRoutes.slice(0, 7);

    return flatRoutes.filter(
      (page) =>
        page.title.toLowerCase().includes(q) ||
        (page.parent || "").toLowerCase().includes(q)
    );
  }, [query]);

  /* ---------- close dropdowns on outside click ---------- */
  useEffect(() => {
    const onPointerDown = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, []);

  /* ---------- Ctrl/Cmd + K focuses search ---------- */
  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ---------- close everything on route change ---------- */
  useEffect(() => {
    setSearchOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  /* ---------- search handlers ---------- */
  const goTo = (path) => {
    navigate(path);
    setQuery("");
    setSearchOpen(false);
    inputRef.current?.blur();
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setCursor((c) => (results.length ? (c + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((c) =>
        results.length ? (c - 1 + results.length) % results.length : 0
      );
    } else if (event.key === "Enter") {
      if (results[cursor]) goTo(results[cursor].path);
    } else if (event.key === "Escape") {
      setSearchOpen(false);
      inputRef.current?.blur();
    }
  };

  /* ---------- notifications ---------- */
  const markAllRead = () =>
    setNotifications((list) => list.map((n) => ({ ...n, unread: false })));

  const readOne = (id) =>
    setNotifications((list) =>
      list.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );

  /* ---------- dropdown toggles ---------- */
  const toggleNotif = () => {
    setNotifOpen((open) => !open);
    setProfileOpen(false);
    setSearchOpen(false);
  };

  const toggleProfile = () => {
    setProfileOpen((open) => !open);
    setNotifOpen(false);
    setSearchOpen(false);
  };

  const handleLogout = () => {
    setProfileOpen(false);

    // Add your real logout logic here, for example:
    // localStorage.removeItem("token");

    navigate("/login");
  };

  return (
    <header className="sxa-topbar">
      {/* ================= LEFT ================= */}
      <div className="sxa-topbar-left">
        <button
          type="button"
          className={`sxa-toggle ${isCollapsed ? "is-collapsed" : ""}`}
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
          aria-expanded={isMobileOpen || !isCollapsed}
          title="Toggle sidebar"
        >
          <span className="sxa-burger" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>

        <nav className="sxa-crumbs" aria-label="Breadcrumb">
          <Link to="/admin/dashboard" className="sxa-crumb-link">
            Home
          </Link>
          <ChevronRight size={14} className="sxa-crumb-sep" />

          {parentTitle && (
            <>
              <span className="sxa-crumb-parent">{parentTitle}</span>
              <ChevronRight size={14} className="sxa-crumb-sep" />
            </>
          )}

          <span className="sxa-crumb-current">
            <CurrentIcon size={15} />
            <span>{currentTitle}</span>
          </span>
        </nav>
      </div>

      {/* ================= RIGHT ================= */}
      <div className="sxa-topbar-right">
        {/* ---------- search ---------- */}
        <div
          className={`sxa-search ${searchOpen ? "is-open" : ""}`}
          ref={searchRef}
        >
          <label className="sxa-search-box" htmlFor="sxa-search-input">
            <Search size={18} className="sxa-search-icon" />

            <input
              id="sxa-search-input"
              ref={inputRef}
              className="sxa-search-input"
              type="text"
              value={query}
              autoComplete="off"
              placeholder="Search admin pages"
              aria-label="Search admin pages"
              onChange={(event) => {
                setQuery(event.target.value);
                setCursor(0);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={handleSearchKeyDown}
            />

            {query ? (
              <button
                type="button"
                className="sxa-search-clear"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            ) : (
              <kbd className="sxa-search-kbd">Ctrl K</kbd>
            )}
          </label>

          {searchOpen && (
            <div className="sxa-pop sxa-search-pop" role="listbox">
              <div className="sxa-pop-heading">
                {query.trim() ? "Search results" : "Quick links"}
              </div>

              {results.length > 0 ? (
                results.map((page, index) => {
                  const PageIcon = page.icon;

                  return (
                    <button
                      key={page.path}
                      type="button"
                      role="option"
                      aria-selected={index === cursor}
                      className={`sxa-result ${
                        index === cursor ? "is-cursor" : ""
                      }`}
                      onMouseEnter={() => setCursor(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => goTo(page.path)}
                    >
                      <span className="sxa-result-icon">
                        <PageIcon size={16} />
                      </span>
                      <span>{page.title}</span>
                      {page.parent && (
                        <span className="sxa-result-hint">{page.parent}</span>
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="sxa-pop-empty">No pages found</div>
              )}
            </div>
          )}
        </div>

        {/* ---------- view website ---------- */}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="sxa-site-btn"
          title="Open website"
        >
          <ExternalLink size={16} />
          <span>View website</span>
        </a>

        {/* ---------- notifications ---------- */}
        <div className="sxa-dropdown" ref={notifRef}>
          <button
            type="button"
            className={`sxa-icon-btn ${notifOpen ? "is-active" : ""}`}
            onClick={toggleNotif}
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell size={19} strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="sxa-badge">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="sxa-pop sxa-notif-pop">
              <div className="sxa-notif-head">
                <div>
                  <h3>Notifications</h3>
                  <span>
                    {unreadCount > 0
                      ? `${unreadCount} unread`
                      : "You're all caught up"}
                  </span>
                </div>

                <button
                  type="button"
                  className="sxa-link-btn"
                  onClick={markAllRead}
                  disabled={unreadCount === 0}
                >
                  Mark all read
                </button>
              </div>

              <div className="sxa-notif-list">
                {notifications.length > 0 ? (
                  notifications.map((item) => {
                    const ItemIcon = item.icon;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`sxa-notif-item ${
                          item.unread ? "is-unread" : ""
                        }`}
                        onClick={() => readOne(item.id)}
                      >
                        <span className="sxa-notif-icon">
                          <ItemIcon size={17} />
                        </span>

                        <span className="sxa-notif-body">
                          <strong>{item.title}</strong>
                          <span>{item.message}</span>
                          <small>{item.time}</small>
                        </span>

                        {item.unread && <span className="sxa-unread-dot" />}
                      </button>
                    );
                  })
                ) : (
                  <div className="sxa-pop-empty">
                    <Bell size={22} />
                    <span>No notifications</span>
                  </div>
                )}
              </div>

              <Link
                to="/admin/enquiries"
                className="sxa-notif-foot"
                onClick={() => setNotifOpen(false)}
              >
                View all enquiries
              </Link>
            </div>
          )}
        </div>

        {/* ---------- profile ---------- */}
        <div className="sxa-dropdown" ref={profileRef}>
          <button
            type="button"
            className={`sxa-profile-btn ${profileOpen ? "is-active" : ""}`}
            onClick={toggleProfile}
            aria-expanded={profileOpen}
            aria-label="Admin profile"
          >
            <span className="sxa-avatar">
              <UserRound size={19} />
            </span>

            <span className="sxa-profile-info">
              <span className="sxa-profile-name">Admin</span>
              <span className="sxa-profile-role">Administrator</span>
            </span>

            <ChevronDown size={16} className="sxa-profile-chevron" />
          </button>

          {profileOpen && (
            <div className="sxa-pop sxa-profile-pop">
              <div className="sxa-profile-head">
                <span className="sxa-avatar sxa-avatar-lg">
                  <UserRound size={23} />
                </span>

                <span className="sxa-profile-info">
                  <strong>Admin</strong>
                  <small>Administrator</small>
                </span>
              </div>

              <div className="sxa-divider" />

              <Link
                to="/admin/settings"
                className="sxa-menu-item"
                onClick={() => setProfileOpen(false)}
              >
                <Settings size={17} />
                <span>Settings</span>
              </Link>

              <button
                type="button"
                className="sxa-menu-item is-danger"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;