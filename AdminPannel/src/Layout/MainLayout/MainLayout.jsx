
import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../Sidebar/Sidebar";
import Topbar from "../Topbar/Topbar";
import { findRoute, prettify } from "../adminMenu";

import "../Sidebar/Sidebar.css";
import "../Topbar/Topbar.css";
import '../../Component/Theme/Theme.css';
import "./MainLayout.css";

const MOBILE_QUERY = "(max-width: 900px)";
const STORAGE_KEY = "sxa-sidebar-collapsed";

const readCollapsed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const MainLayout = () => {
  const location = useLocation();

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(MOBILE_QUERY).matches
      : false
  );

  const [isCollapsed, setIsCollapsed] = useState(readCollapsed);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const route = findRoute(location.pathname);
  const pageTitle = route?.title || prettify(location.pathname);

  const collapsed = !isMobile && isCollapsed;

  // RESPONSIVE SCREEN DETECTION
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);

    const onChange = (event) => {
      setIsMobile(event.matches);

      if (!event.matches) {
        setIsMobileOpen(false);
      }
    };

    mq.addEventListener("change", onChange);

    return () => {
      mq.removeEventListener("change", onChange);
    };
  }, []);

  // SAVE SIDEBAR COLLAPSE STATE
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        isCollapsed ? "1" : "0"
      );
    } catch {
      // Ignore storage errors
    }
  }, [isCollapsed]);

  // CLOSE MOBILE SIDEBAR WHEN ROUTE CHANGES
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  // MOBILE DRAWER BODY LOCK + ESCAPE KEY
  useEffect(() => {
    if (!isMobileOpen) return;

    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const onKey = (event) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isMobileOpen]);

  // SIDEBAR TOGGLE
  const toggleSidebar = () => {
    if (isMobile) {
      setIsMobileOpen((previous) => !previous);
    } else {
      setIsCollapsed((previous) => !previous);
    }
  };

  const closeMobileSidebar = () => {
    setIsMobileOpen(false);
  };

  const expandSidebar = () => {
    setIsCollapsed(false);
  };

  return (
    <div
      className={`sxa-shell ${
        collapsed ? "is-collapsed" : ""
      } ${isMobileOpen ? "is-mobile-open" : ""}`}
    >
      {/* SIDEBAR */}
      <Sidebar
        isCollapsed={collapsed}
        isMobileOpen={isMobileOpen}
        onCloseMobile={closeMobileSidebar}
        onExpand={expandSidebar}
      />

      {/* MAIN CONTENT */}
      <div className="sxa-main">

        {/* TOPBAR */}
        <Topbar
          toggleSidebar={toggleSidebar}
          isCollapsed={collapsed}
          isMobileOpen={isMobileOpen}
        />

        {/* PAGE CONTENT */}
        <main className="sxa-content">

          <div
            className="sxa-page"
            key={location.pathname}
            data-page-title={pageTitle}
          >
            <Outlet />
          </div>

        </main>
      </div>
    </div>
  );
};

export default MainLayout;
