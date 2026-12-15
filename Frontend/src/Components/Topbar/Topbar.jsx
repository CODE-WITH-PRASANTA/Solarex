
import React, { useState, useEffect } from "react";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
} from "react-icons/fa";

import "./Topbar.css";

/* =========================================================
   Scroll thresholds (hysteresis prevents flicker at the edge)
========================================================= */

const TOPBAR_HIDE_AT = 80;
const TOPBAR_SHOW_AT = 10;

/* =========================================================
   Contact Details
========================================================= */

const TopbarContacts = [
  {
    label: "Call us",
    text: "+44 1234 567890",
    href: "tel:+441234567890",
    icon: <FaPhoneAlt />,
    modifier: "phone",
  },
  {
    label: "Email us",
    text: "hello@elitesolar.co.uk",
    href: "mailto:hello@elitesolar.co.uk",
    icon: <FaEnvelope />,
    modifier: "mail",
  },
];

/* =========================================================
   Social Media Links - SOLAREX
========================================================= */

const TopbarSocials = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/soalrexgreenenergy",
    icon: <FaFacebookF />,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/solarex_goldensparx?cnvx=czg4ZjhhcHEyb2U=",
    icon: <FaInstagram />,
  },
];

/* =========================================================
   TOPBAR COMPONENT
========================================================= */

const Topbar = () => {
  const [TopbarHidden, setTopbarHidden] = useState(false);

  useEffect(() => {
    const handleTopbarScroll = () => {
      const position = window.scrollY;

      setTopbarHidden((previous) => {
        if (position > TOPBAR_HIDE_AT) return true;
        if (position < TOPBAR_SHOW_AT) return false;
        return previous;
      });
    };

    handleTopbarScroll();

    window.addEventListener("scroll", handleTopbarScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener("scroll", handleTopbarScroll);
  }, []);

  return (
    <div
      className={`Topbar ${TopbarHidden ? "Topbar--hidden" : ""}`}
      aria-hidden={TopbarHidden}
    >
      <div className="Topbar__wrapper">
        <div className="Topbar__container">

          {/* Left: Contact Details */}

          <ul className="Topbar__contacts">
            {TopbarContacts.map((item) => (
              <li
                key={item.modifier}
                className={`Topbar__contact Topbar__contact--${item.modifier}`}
              >
                <a
                  href={item.href}
                  className="Topbar__contact-link"
                  aria-label={`${item.label}: ${item.text}`}
                >
                  <span className="Topbar__contact-icon">
                    {item.icon}
                  </span>

                  <span className="Topbar__contact-text">
                    {item.text}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {/* Right: Social Media */}

          <div className="Topbar__actions">
            <ul
              className="Topbar__socials"
              aria-label="Social media"
            >
              {TopbarSocials.map((social) => (
                <li
                  key={social.name}
                  className="Topbar__social"
                >
                  <a
                    href={social.href}
                    className="Topbar__social-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    title={social.name}
                  >
                    {social.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Topbar;
