
import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../Sidebar/Sidebar";
import Topbar from "../Topbar/Topbar";
import { findRoute, prettify } from "../adminMenu";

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

  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia(MOBILE_QUERY).matches
  );

  const [isCollapsed, setIsCollapsed] = useState(readCollapsed);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const route = findRoute(location.pathname);
  const pageTitle = route?.title || prettify(location.pathname);

  const collapsed = !isMobile && isCollapsed;

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);

    const onChange = (event) => {
      setIsMobile(event.matches);
      if (!event.matches) setIsMobileOpen(false);
    };

    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, isCollapsed ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
  }, [isCollapsed]);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event) => {
      if (event.key === "Escape") setIsMobileOpen(false);
    };

    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isMobileOpen]);

  const toggleSidebar = () => {
    if (isMobile) {
      setIsMobileOpen((previous) => !previous);
    } else {
      setIsCollapsed((previous) => !previous);
    }
  };

  return (
    <div
      className={`sxa-shell ${collapsed ? "is-collapsed" : ""} ${
        isMobileOpen ? "is-mobile-open" : ""
      }`}
    >
      <Sidebar
        isCollapsed={collapsed}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onExpand={() => setIsCollapsed(false)}
      />

      <div className="sxa-main">
        <Topbar
          toggleSidebar={toggleSidebar}
          isCollapsed={collapsed}
          isMobileOpen={isMobileOpen}
        />

        <main className="sxa-content">
          <div className="sxa-page" key={location.pathname}>
            <h1 className="sxa-page-title">{pageTitle}</h1>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
