import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Calculator,
  ChevronDown,
  HardHat,
  LogOut,
  MapPin,
  Settings,
  UserRound,
} from "lucide-react";

import "./Topbar.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const getAvatarUrl = (avatar) => {
  if (!avatar) return "";
  if (
    avatar.startsWith("http://") ||
    avatar.startsWith("https://") ||
    avatar.startsWith("data:")
  ) {
    return avatar;
  }
  return `${API_BASE}${avatar}`;
};

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("sxa_admin_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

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

  /* ---------- state ---------- */
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [adminUser, setAdminUser] = useState(
    () => readStoredUser() || { fullName: "Admin", role: "Administrator", avatar: "" }
  );

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  /* ---------- load & sync live admin profile picture ---------- */
  useEffect(() => {
    const token = localStorage.getItem("sxa_token");
    if (token) {
      fetch(`${API_BASE}/api/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((result) => {
          if (result?.success && result.data) {
            const next = {
              fullName: result.data.fullName || "Admin",
              role: result.data.role || "Administrator",
              email: result.data.email || "",
              avatar: result.data.avatar || "",
            };
            setAdminUser(next);
            localStorage.setItem("sxa_admin_user", JSON.stringify(next));
          }
        })
        .catch(() => {});
    }

    const onProfileUpdated = (event) => {
      const data = event.detail;
      if (!data) return;
      setAdminUser({
        fullName: data.fullName || "Admin",
        role: data.role || "Administrator",
        email: data.email || "",
        avatar: data.avatar || "",
      });
    };

    window.addEventListener("sxa-profile-updated", onProfileUpdated);
    return () =>
      window.removeEventListener("sxa-profile-updated", onProfileUpdated);
  }, []);

  /* ---------- close dropdowns on outside click ---------- */
  useEffect(() => {
    const onPointerDown = (event) => {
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

  /* ---------- close everything on route change ---------- */
  useEffect(() => {
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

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
  };

  const toggleProfile = () => {
    setProfileOpen((open) => !open);
    setNotifOpen(false);
  };

  const handleLogout = () => {
    setProfileOpen(false);
    localStorage.removeItem("sxa_token");
    localStorage.removeItem("sxa_admin_user");
    navigate("/login", { replace: true });
  };

  const avatarUrl = getAvatarUrl(adminUser.avatar);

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
      </div>

      {/* ================= RIGHT ================= */}
      <div className="sxa-topbar-right">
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
            <span className="sxa-avatar" style={{ overflow: "hidden" }}>
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={adminUser.fullName || "Admin"}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <UserRound size={18} />
              )}
            </span>

            <span className="sxa-profile-info">
              <span className="sxa-profile-name">
                {adminUser.fullName || "Admin"}
              </span>
              <span className="sxa-profile-role">
                {adminUser.role || "Administrator"}
              </span>
            </span>

            <ChevronDown size={16} className="sxa-profile-chevron" />
          </button>

          {profileOpen && (
            <div className="sxa-pop sxa-profile-pop">
              <div className="sxa-profile-head">
                <span
                  className="sxa-avatar sxa-avatar-lg"
                  style={{ overflow: "hidden" }}
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={adminUser.fullName || "Admin"}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <UserRound size={22} />
                  )}
                </span>

                <span className="sxa-profile-info">
                  <strong>{adminUser.fullName || "Admin"}</strong>
                  <small>{adminUser.role || "Administrator"}</small>
                </span>
              </div>

              <div className="sxa-divider" />

              <Link
                to="/admin/profile"
                className="sxa-menu-item"
                onClick={() => setProfileOpen(false)}
              >
                <UserRound size={17} />
                <span>My Profile</span>
              </Link>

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
