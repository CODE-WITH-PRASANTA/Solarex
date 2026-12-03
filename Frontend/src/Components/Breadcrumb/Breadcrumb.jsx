
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaHome, FaChevronRight } from "react-icons/fa";

import "./Breadcrumb.css";
import breadcrumbImage from "../../assets/Breadcrumbimagefor_solarx.webp";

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
    "/products": "Products",
  };

  const currentTitle =
    title || pageNames[location.pathname] || "Page";

  const breadcrumbItems = items || [
    {
      label: "Home",
      path: "/",
    },
    {
      label: currentTitle,
      path: null,
    },
  ];

  return (
    <section
      className="solar-breadcrumb"
      style={{
        backgroundImage: `url(${breadcrumbImage})`,
      }}
    >
      <div className="solar-breadcrumb-overlay"></div>

      <div className="solar-breadcrumb-container">
        <div className="solar-breadcrumb-content">

          <h1>{currentTitle}</h1>

          <p>
            Empowering homes and businesses with
            clean, reliable, and affordable solar energy.
          </p>

          <nav className="breadcrumb-navigation">

            {breadcrumbItems.map((item, index) => (
              <React.Fragment key={index}>

                {index !== 0 && (
                  <FaChevronRight className="breadcrumb-arrow" />
                )}

                {item.path ? (
                  <Link
                    to={item.path}
                    className="breadcrumb-link"
                  >
                    {index === 0 && (
                      <FaHome className="breadcrumb-home" />
                    )}

                    {item.label}
                  </Link>
                ) : (
                  <span className="breadcrumb-current">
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
