
import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  ChevronDown,
  X,
  Sun,
  Package,
  PackagePlus,
  PackageSearch,
  Users,
  FileText,
  Images,
  LayoutDashboard,
  MessageSquareQuote,
  Mail,
  UserCheck,
  ShoppingBag,
} from "lucide-react";

import { menuSections } from "../adminMenu";
import "./Sidebar.css";

/* HELPERS */

const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/* ENSURE EVERY PATH STARTS WITH /admin */

const withAdminPrefix = (path = "") => {
  if (!path) return "/admin";

  if (path === "/admin" || path.startsWith("/admin/")) {
    return path;
  }

  return `/admin${path.startsWith("/") ? path : `/${path}`}`;
};

/* REMOVE UNWANTED MENU OPTIONS */

const excludedItems = [
  "residential",
  "commercial",
  "packages",
  "package",
  "enquiries",
  "enquiry",
  "users",
  "user management",
  "settings",
  "report",
  "reports",
];

/* NEW MANAGEMENT MENU */

const newManagementItems = [
  {
    title: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Package Management",
    icon: Package,
    children: [
      {
        title: "Add Package",
        path: "/admin/package/add",
        icon: Package,
      },
      {
        title: "Manage Package",
        path: "/admin/package/manage",
        icon: Package,
      },
    ],
  },

  // NEW PRODUCT POSTING SECTION
  {
    title: "Product Posting",
    icon: PackagePlus,
    children: [
      {
        title: "Add Product",
        path: "/admin/product/add",
        icon: PackagePlus,
      },
      {
        title: "Manage Product",
        path: "/admin/product/manage",
        icon: PackageSearch,
      },
    ],
  },

  {
    title: "Team Management",
    icon: Users,
    children: [
      {
        title: "Add Team",
        path: "/admin/team/add",
        icon: Users,
      },
      {
        title: "Manage Team",
        path: "/admin/team/manage",
        icon: Users,
      },
    ],
  },
  {
    title: "Blog Management",
    icon: FileText,
    children: [
      {
        title: "Add Blog",
        path: "/admin/blog/add",
        icon: FileText,
      },
      {
        title: "Manage Blog",
        path: "/admin/blog/manage",
        icon: FileText,
      },
      {
        title: "Category",
        path: "/admin/blog/category",
        icon: FileText,
      },
    ],
  },
  {
    title: "Gallery Management",
    icon: Images,
    children: [
      {
        title: "Add Gallery",
        path: "/admin/gallery/add",
        icon: Images,
      },
      {
        title: "Manage Gallery",
        path: "/admin/gallery/manage",
        icon: Images,
      },
    ],
  },
  {
    title: "Testimonials",
    path: "/admin/testimonials",
    icon: MessageSquareQuote,
  },
  {
    title: "Enquiries",
    path: "/admin/enquiries",
    icon: Mail,
  },
  {
    title: "Users",
    path: "/admin/users",
    icon: UserCheck,
  },
  {
    title: "Orders",
    path: "/admin/orders",
    icon: ShoppingBag,
  },
];

/* FILTER OLD ITEMS */

const isExcluded = (item) => {
  const title = item.title?.toLowerCase().trim();

  return (
    excludedItems.includes(title) ||
    (item.children &&
      item.children.length > 0 &&
      item.children.every((child) =>
        excludedItems.includes(child.title?.toLowerCase().trim())
      ))
  );
};

/* ADD /admin TO IMPORTED MENU PATHS */

const normalizeMenuItem = (item) => ({
  ...item,
  ...(item.path ? { path: withAdminPrefix(item.path) } : {}),
  ...(item.children
    ? {
        children: item.children.map((child) => ({
          ...child,
          path: withAdminPrefix(child.path),
        })),
      }
    : {}),
});

/* ORGANIZE SIDEBAR SECTIONS */

const mainMenuItems = menuSections
  .filter(
    (section) =>
      section.label?.toLowerCase().trim() === "main menu"
  )
  .flatMap((section) =>
    section.items
      .filter((item) => !isExcluded(item))
      .map(normalizeMenuItem)
  );

const generalItems = menuSections
  .filter(
    (section) =>
      section.label?.toLowerCase().trim() === "general"
  )
  .flatMap((section) =>
    section.items
      .filter((item) => !isExcluded(item))
      .map(normalizeMenuItem)
  );

/* FINAL SIDEBAR ORDER */

const sidebarSections = [
  {
    label: "MAIN",
    items: [...newManagementItems, ...generalItems],
  },
].filter((section) => section.items.length > 0);

/* ACTIVE ROUTE DETECTION */

const getActiveRoute = (pathname) => {
  for (const section of sidebarSections) {
    for (const item of section.items) {
      if (item.children) {
        const child = item.children.find(
          (child) => child.path === pathname
        );

        if (child) {
          return {
            path: child.path,
            parent: item.title,
          };
        }
      } else if (item.path === pathname) {
        return {
          path: item.path,
          parent: null,
        };
      }
    }
  }

  return null;
};

/* SIDEBAR COMPONENT */

const Sidebar = ({
  isCollapsed = false,
  isMobileOpen = false,
  onCloseMobile = () => {},
  onExpand = () => {},
}) => {
  const location = useLocation();

  const activeRoute = getActiveRoute(location.pathname);

  const [openGroup, setOpenGroup] = useState(
    activeRoute?.parent || null
  );

  const [tip, setTip] = useState(null);

  /* KEEP ACTIVE DROPDOWN OPEN */

  useEffect(() => {
    if (activeRoute?.parent) {
      setOpenGroup(activeRoute.parent);
    }
  }, [activeRoute?.parent]);

  /* CLEAR TOOLTIP ON COLLAPSE */

  useEffect(() => {
    setTip(null);
  }, [isCollapsed]);

  /* TOOLTIP */

  const showTip = (event, label) => {
    if (!isCollapsed) return;

    const box = event.currentTarget.getBoundingClientRect();

    setTip({
      label,
      top: box.top + box.height / 2,
    });
  };

  const hideTip = () => setTip(null);

  /* GROUP CLICK */

  const handleGroup = (item) => {
    hideTip();

    if (isCollapsed) {
      onExpand();
      setOpenGroup(item.title);
      return;
    }

    setOpenGroup((current) =>
      current === item.title ? null : item.title
    );
  };

  /* NAVIGATION */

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

  let order = 0;

  return (
    <>
      {/* MOBILE OVERLAY */}

      <div
        className={`sxa-sidebar-overlay ${
          isMobileOpen ? "is-open" : ""
        }`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      {/* SIDEBAR */}

      <aside
        className={`sxa-sidebar ${
          isCollapsed ? "is-collapsed" : ""
        } ${
          isMobileOpen ? "is-mobile-open" : ""
        }`}
        aria-label="Admin navigation"
      >
        {/* HEADER */}

        <div className="sxa-sidebar-header">
          <div className="sxa-brand">
            <span className="sxa-brand-icon">
              <Sun
                size={22}
                strokeWidth={2.2}
                className="sxa-sun"
              />
            </span>

            <span className="sxa-brand-info">
              <span className="sxa-brand-name">
                Solarex
              </span>

              <span className="sxa-brand-sub">
                Golden Sparx Admin
              </span>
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

        {/* MENU CONTENT */}

        <div
          className="sxa-sidebar-content"
          onScroll={hideTip}
        >
          <nav className="sxa-nav" aria-label="Main">
            {sidebarSections.map((section) => (
              <div
                className="sxa-section"
                key={section.label}
              >
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const index = order++;

                  /* DROPDOWN MENU */

                  if (item.children) {
                    const isOpen = openGroup === item.title;

                    const hasActive =
                      activeRoute?.parent === item.title;

                    const subId = `sxa-sub-${slugify(
                      item.title
                    )}`;

                    return (
                      <div
                        key={item.title}
                        className={`sxa-group ${
                          isOpen ? "is-open" : ""
                        } ${
                          hasActive ? "has-active" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="sxa-link sxa-group-trigger"
                          style={{ "--i": index }}
                          onClick={() => handleGroup(item)}
                          aria-expanded={
                            isOpen && !isCollapsed
                          }
                          aria-controls={subId}
                          {...tipProps(item.title)}
                        >
                          <span className="sxa-link-icon">
                            <Icon size={19} />
                          </span>

                          <span className="sxa-link-text">
                            {item.title}
                          </span>

                          <ChevronDown
                            size={16}
                            className="sxa-chevron"
                          />
                        </button>

                        {/* SUBMENU */}

                        <div
                          className="sxa-submenu"
                          id={subId}
                          aria-hidden={
                            !isOpen || isCollapsed
                          }
                          inert={!isOpen || isCollapsed}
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
                                    tabIndex={
                                      isOpen && !isCollapsed
                                        ? 0
                                        : -1
                                    }
                                    className={({ isActive }) =>
                                      `sxa-sublink ${
                                        isActive
                                          ? "is-active"
                                          : ""
                                      }`
                                    }
                                  >
                                    <ChildIcon size={16} />

                                    <span>
                                      {child.title}
                                    </span>
                                  </NavLink>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  /* SINGLE MENU LINK */

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end
                      onClick={handleNavigate}
                      className={({ isActive }) =>
                        `sxa-link ${
                          isActive ? "is-active" : ""
                        }`
                      }
                      style={{ "--i": index }}
                      {...tipProps(item.title)}
                    >
                      <span className="sxa-link-icon">
                        <Icon size={19} />
                      </span>

                      <span className="sxa-link-text">
                        {item.title}
                      </span>
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>
      </aside>

      {/* COLLAPSED TOOLTIP */}

      {isCollapsed && tip && (
        <div
          className="sxa-tip"
          style={{ top: tip.top }}
          role="tooltip"
        >
          {tip.label}
        </div>
      )}
    </>
  );
};

export default Sidebar;
