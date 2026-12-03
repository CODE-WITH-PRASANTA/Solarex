import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown, X, Sun, Sparkles } from "lucide-react";

import { menuSections, findRoute } from "../adminMenu";
import "./Sidebar.css";

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const Sidebar = ({
  isCollapsed = false,
  isMobileOpen = false,
  onCloseMobile = () => {},
  onExpand = () => {},
}) => {
  const location = useLocation();
  const activeRoute = findRoute(location.pathname);

  const [openGroup, setOpenGroup] = useState(activeRoute?.parent || null);
  const [tip, setTip] = useState(null);

  /* Keep the group of the current page open */
  useEffect(() => {
    if (activeRoute?.parent) setOpenGroup(activeRoute.parent);
  }, [activeRoute?.parent]);

  /* Tooltip only exists in the collapsed rail */
  useEffect(() => {
    setTip(null);
  }, [isCollapsed]);

  const showTip = (event, label) => {
    if (!isCollapsed) return;
    const box = event.currentTarget.getBoundingClientRect();
    setTip({ label, top: box.top + box.height / 2 });
  };

  const hideTip = () => setTip(null);

  const handleGroup = (item) => {
    hideTip();

    // In the icon rail a group icon expands the sidebar and opens that group
    if (isCollapsed) {
      onExpand();
      setOpenGroup(item.title);
      return;
    }

    setOpenGroup((current) => (current === item.title ? null : item.title));
  };

  const handleNavigate = () => {
    hideTip();
    onCloseMobile();
  };

  const tipProps = (label) => ({
    onMouseEnter: (event) => showTip(event, label),
    onMouseLeave: hideTip,
    onFocus: (event) => showTip(event, label),
    onBlur: hideTip,
  });

  let order = 0; // stagger index for the entrance animation

  return (
    <>
      <div
        className={`sxa-sidebar-overlay ${isMobileOpen ? "is-open" : ""}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`sxa-sidebar ${isCollapsed ? "is-collapsed" : ""} ${
          isMobileOpen ? "is-mobile-open" : ""
        }`}
        aria-label="Admin navigation"
      >
        {/* ---------- Header / brand ---------- */}
        <div className="sxa-sidebar-header">
          <div className="sxa-brand">
            <span className="sxa-brand-icon">
              <Sun size={22} strokeWidth={2.2} className="sxa-sun" />
            </span>

            <span className="sxa-brand-info">
              <span className="sxa-brand-name">Solarex</span>
              <span className="sxa-brand-sub">Golden Sparx Admin</span>
            </span>
          </div>

          <button
            type="button"
            className="sxa-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        {/* ---------- Menu ---------- */}
        <div className="sxa-sidebar-content" onScroll={hideTip}>
          <nav className="sxa-nav" aria-label="Main">
            {menuSections.map((section) => (
              <div className="sxa-section" key={section.label}>
                <div className="sxa-section-label">
                  <span>{section.label}</span>
                </div>

                {section.items.map((item) => {
                  const Icon = item.icon;
                  const index = order++;

                  /* ----- dropdown group ----- */
                  if (item.children) {
                    const isOpen = openGroup === item.title;
                    const hasActive = activeRoute?.parent === item.title;
                    const subId = `sxa-sub-${slugify(item.title)}`;

                    return (
                      <div
                        key={item.title}
                        className={`sxa-group ${isOpen ? "is-open" : ""} ${
                          hasActive ? "has-active" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="sxa-link sxa-group-trigger"
                          style={{ "--i": index }}
                          onClick={() => handleGroup(item)}
                          aria-expanded={isOpen && !isCollapsed}
                          aria-controls={subId}
                          {...tipProps(item.title)}
                        >
                          <span className="sxa-link-icon">
                            <Icon size={19} />
                          </span>
                          <span className="sxa-link-text">{item.title}</span>
                          <ChevronDown size={16} className="sxa-chevron" />
                        </button>

                        <div
                          className="sxa-submenu"
                          id={subId}
                          aria-hidden={!isOpen || isCollapsed}
                        >
                          <div className="sxa-submenu-inner">
                            <div className="sxa-submenu-list">
                              {item.children.map((child) => {
                                const ChildIcon = child.icon;

                                return (
                                  <NavLink
                                    key={child.path}
                                    to={child.path}
                                    end
                                    onClick={handleNavigate}
                                    tabIndex={isOpen && !isCollapsed ? 0 : -1}
                                    className={`sxa-sublink ${
                                      activeRoute?.path === child.path
                                        ? "is-active"
                                        : ""
                                    }`}
                                  >
                                    <ChildIcon size={16} />
                                    <span>{child.title}</span>
                                  </NavLink>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  /* ----- single link ----- */
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end
                      onClick={handleNavigate}
                      className={`sxa-link ${
                        activeRoute?.path === item.path ? "is-active" : ""
                      }`}
                      style={{ "--i": index }}
                      {...tipProps(item.title)}
                    >
                      <span className="sxa-link-icon">
                        <Icon size={19} />
                      </span>
                      <span className="sxa-link-text">{item.title}</span>
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* ---------- Footer ---------- */}
        <div className="sxa-sidebar-footer">
          <div className="sxa-footer-card">
            <span className="sxa-footer-icon">
              <Sparkles size={18} />
            </span>

            <span className="sxa-footer-text">
              <strong>Golden Sparx</strong>
              <small>Solar admin console</small>
            </span>
          </div>
        </div>
      </aside>

      {/* Tooltip for the collapsed rail (fixed, so it is never clipped) */}
      {isCollapsed && tip && (
        <div className="sxa-tip" style={{ top: tip.top }} role="tooltip">
          {tip.label}
        </div>
      )}
    </>
  );
};

export default Sidebar;