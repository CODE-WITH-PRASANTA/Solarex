import React, { useState, useEffect } from "react";
import { FaPhoneAlt, FaWhatsapp, FaEnvelope, FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import "./Topbar.css";

const HIDE_AT = 80;
const SHOW_AT = 10;

const contacts = [
  { label: "Call us", text: "+91 84569 04181", href: "tel:+918456904181", icon: <FaPhoneAlt />, modifier: "phone" },
  { label: "WhatsApp us", text: "WhatsApp", href: "https://wa.me/918456904181", icon: <FaWhatsapp />, modifier: "whatsapp" },
  { label: "Email us", text: "solarexgoldensparxenergy@gmail.com", href: "mailto:solarexgoldensparxenergy@gmail.com", icon: <FaEnvelope />, modifier: "mail" },
];

const socials = [
  { name: "Facebook", href: "https://www.facebook.com/soalrexgreenenergy", icon: <FaFacebookF /> },
  { name: "Instagram", href: "https://www.instagram.com/solarex_goldensparx?cnvx=czg4ZjhhcHEyb2U=", icon: <FaInstagram /> },
  { name: "X", href: "https://x.com", icon: <FaXTwitter /> },
  { name: "YouTube", href: "https://www.youtube.com", icon: <FaYoutube /> },
];

const Topbar = () => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden((prev) => (y > HIDE_AT ? true : y < SHOW_AT ? false : prev));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={`Topbar ${hidden ? "Topbar--hidden" : ""}`} aria-hidden={hidden}>
      <div className="Topbar__wrapper">
        <div className="Topbar__container">
          <ul className="Topbar__contacts">
            {contacts.map((c) => (
              <li key={c.modifier} className={`Topbar__contact Topbar__contact--${c.modifier}`}>
                <a
                  href={c.href}
                  className="Topbar__contact-link"
                  aria-label={`${c.label}: ${c.text}`}
                  {...(c.modifier === "whatsapp" && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <span className="Topbar__contact-icon">{c.icon}</span>
                  <span className="Topbar__contact-text">{c.text}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="Topbar__actions">
            <ul className="Topbar__socials" aria-label="Social media">
              {socials.map((s) => (
                <li key={s.name} className="Topbar__social">
                  <a
                    href={s.href}
                    className="Topbar__social-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    title={s.name}
                  >
                    {s.icon}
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
