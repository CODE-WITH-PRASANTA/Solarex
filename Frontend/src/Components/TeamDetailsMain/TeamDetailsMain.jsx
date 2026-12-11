
import React, { useEffect, useRef } from "react";

import {
  ArrowRight,
  ShoppingCart,
  Sun,
  BadgeCheck,
  MoveUpRight,
} from "lucide-react";

// Social media icons are imported from react-icons
import {
  FaFacebookF,
  FaLinkedinIn,
  FaTwitter,
  FaInstagram,
} from "react-icons/fa";

import "./TeamDetailsMain.css";

const teamMember = {
  name: "John Doe",
  role: "Solar Engineer",
  experience: "8 Years",
  responsibility: "Solar Engineer",

  image:
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1100&q=90",

  description:
    "Our inboxes are overloaded with promotional emails and newsletters, and we simply don’t have enough time to read them all anymore. Personalized messaging on your website will engage and provoke users to converse with you, answer questions and build trust.",

  additionalInfo:
    "With years of experience in renewable energy, our team focuses on delivering efficient solar solutions, reliable installations and smarter energy systems. We believe in quality workmanship, innovative technology and a sustainable future.",

  social: [
    {
      name: "Facebook",
      icon: FaFacebookF,
      url: "#",
    },
    {
      name: "Twitter",
      icon: FaTwitter,
      url: "#",
    },
    {
      name: "LinkedIn",
      icon: FaLinkedinIn,
      url: "#",
    },
    {
      name: "Instagram",
      icon: FaInstagram,
      url: "#",
    },
  ],
};

const TeamDetailsMain = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const elements = section.querySelectorAll("[data-reveal]");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) =>
        element.classList.add("tdm-visible")
      );

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("tdm-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -45px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <main className="tdm-page" ref={sectionRef}>

      {/* TOP INTRODUCTION */}

      <section className="tdm-intro">
        <div className="tdm-intro-inner">

          <div className="tdm-intro-label" data-reveal="up">
            <span className="tdm-label-icon">
              <Sun size={15} />
            </span>
            THE PEOPLE BEHIND Solarex
          </div>

          <h1 data-reveal="up" data-delay="100">
            Meet The Minds Behind
            <span> A Brighter Tomorrow.</span>
          </h1>

          <p data-reveal="up" data-delay="200">
            Passionate professionals, innovative thinkers and solar
            experts working together to power a sustainable future.
          </p>

        </div>

        <div className="tdm-intro-decoration tdm-intro-circle-one" />
        <div className="tdm-intro-decoration tdm-intro-circle-two" />
      </section>


      {/* TEAM MEMBER PROFILE */}

      <section className="tdm-profile-section">

        <div className="tdm-profile-container">

          {/* PROFILE IMAGE */}

          <div
            className="tdm-image-column"
            data-reveal="left"
          >

            <div className="tdm-image-wrapper">

              <img
                src={teamMember.image}
                alt={`${teamMember.name} - ${teamMember.role}`}
                className="tdm-profile-image"
              />

              <div className="tdm-image-overlay" />

              <div className="tdm-image-caption">

                <div className="tdm-caption-icon">
                  <Sun size={21} />
                </div>

                <div>
                  <span>POWERING THE FUTURE</span>
                  <strong>Solarex Professional</strong>
                </div>

              </div>

              <div className="tdm-image-corner">
                <MoveUpRight size={22} />
              </div>

            </div>

            <div className="tdm-image-bottom-line" />

          </div>


          {/* PROFILE INFORMATION */}

          <div
            className="tdm-details-column"
            data-reveal="right"
          >

            <div className="tdm-profile-topline">

              <span className="tdm-profile-tag">
                <span className="tdm-status-dot" />
                OUR EXPERT TEAM
              </span>

              <span className="tdm-profile-number">
                01 / 01
              </span>

            </div>


            <div className="tdm-name-block">

              <div>
                <h2>{teamMember.name}</h2>

                <p className="tdm-role">
                  {teamMember.role}
                </p>
              </div>

              <div className="tdm-verified">
                <BadgeCheck size={22} />
                <span>Verified Expert</span>
              </div>

            </div>


            <div className="tdm-heading-line">
              <span />
            </div>


            <div className="tdm-description">

              <p>{teamMember.description}</p>

              <p>{teamMember.additionalInfo}</p>

            </div>


            {/* EXPERIENCE DETAILS */}

            <div className="tdm-info-grid">

              <div className="tdm-info-item">

                <span className="tdm-info-label">
                  RESPONSIBILITY
                </span>

                <h3>{teamMember.responsibility}</h3>

              </div>

              <div className="tdm-info-item">

                <span className="tdm-info-label">
                  EXPERIENCE
                </span>

                <h3>
                  {teamMember.experience}
                  <span className="tdm-experience-plus">+</span>
                </h3>

              </div>

            </div>


            {/* SOCIAL MEDIA */}

            <div className="tdm-social-section">

              <div className="tdm-social-heading">
                <h3>Let's Connect</h3>
                <span>FOLLOW OUR JOURNEY</span>
              </div>

              <div className="tdm-social-links">

                {teamMember.social.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.name}
                      href={social.url}
                      aria-label={social.name}
                      className="tdm-social-link"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Icon size={18} />
                    </a>
                  );
                })}

              </div>

            </div>


            {/* CTA */}

            <div className="tdm-details-footer">

              <span>
                <span className="tdm-footer-dot" />
                BUILDING A SUSTAINABLE FUTURE
              </span>

              <a
                href="/contact"
                className="tdm-contact-link"
              >
                Get In Touch
                <ArrowRight size={17} />
              </a>

            </div>

          </div>

        </div>


        {/* BOTTOM CTA */}


      </section>


      {/* BOTTOM BRAND STRIP */}

      <section className="tdm-brand-strip" data-reveal="up">


      </section>

    </main>
  );
};

export default TeamDetailsMain;
