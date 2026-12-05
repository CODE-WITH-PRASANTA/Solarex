
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaHome, FaChevronRight } from "react-icons/fa";

import "./Breadcrumb.css";
import breadcrumbImage from "../../assets/Breadcrumb_Originial.webp";

const Breadcrumb = ({ title, items }) => {
  const location = useLocation();

  const pageNames = {
    "/about": "About Us",
    "/services": "Our Services",
    "/projects": "Our Projects",
    "/gallery": "Gallery",
    "/testimonials": "Testimonials",
    "/faq": "FAQ",
    "/contact": "Contact Us",
    "/blog": "Our Blog",
    "/blog-details": "Blog Details",
    "/products": "Products",
  };

  const currentTitle =
    title || pageNames[location.pathname] || "Page";

  const breadcrumbItems = items || [
    { label: "Home", path: "/" },
    { label: currentTitle, path: null },
  ];

  return (
    <section
      className="solar-breadcrumb"
      style={{ backgroundImage: `url(${breadcrumbImage})` }}
    >
      <div className="solar-breadcrumb-overlay"></div>

      <div className="solar-breadcrumb-container">
        <div className="solar-breadcrumb-content">

          <span className="breadcrumb-eyebrow">
            <span className="breadcrumb-eyebrow-dot"></span>
            POWERING A GREENER TOMORROW
          </span>

          <h1>{currentTitle}</h1>

          <p>
            Empowering homes and businesses with clean,
            reliable, and affordable solar energy.
          </p>

          <nav className="breadcrumb-navigation" aria-label="Breadcrumb">
            {breadcrumbItems.map((item, index) => (
              <React.Fragment key={`${item.label}-${index}`}>
                {index !== 0 && (
                  <FaChevronRight className="breadcrumb-arrow" />
                )}

                {item.path ? (
                  <Link to={item.path} className="breadcrumb-link">
                    {index === 0 && <FaHome className="breadcrumb-home" />}
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className="breadcrumb-current"
                    aria-current="page"
                  >
                    {item.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </nav>

        </div>
      </div>
    </section>
  );
};

export default Breadcrumb;
