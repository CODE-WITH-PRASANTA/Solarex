
import React, { useEffect, useRef, useState } from "react";
import {
  FaUsers,
  FaCog,
  FaLeaf,
  FaAward,
  FaBullseye,
  FaEye,
  FaSolarPanel,
  FaMapMarkerAlt,
} from "react-icons/fa";

import AboutImage from "../../assets/about-1.png";
import "./AboutMain.css";

/* =========================================================
   STATISTICS DATA
========================================================= */

const AboutMainStats = [
  {
    icon: FaUsers,
    end: 250,
    suffix: "+",
    label: "Happy Customers",
  },
  {
    icon: FaCog,
    end: 500,
    suffix: "+",
    label: "Projects Completed",
  },
  {
    icon: FaLeaf,
    end: 70,
    suffix: "%",
    label: "Lower Energy Bills",
  },
  {
    icon: FaAward,
    end: 100,
    suffix: "%",
    label: "Customer Satisfaction",
  },
];

/* =========================================================
   MISSION / VISION DATA
========================================================= */

const AboutMainCards = [
  {
    icon: FaBullseye,
    title: "Our Mission",
    description:
      "Our mission is to make clean, affordable, and reliable solar energy accessible to every home and business. We aim to deliver quality solar solutions that reduce electricity costs and create a sustainable future.",
  },
  {
    icon: FaEye,
    title: "Our Vision",
    description:
      "Our vision is to become a trusted solar energy partner across Odisha by promoting renewable energy, delivering innovative solutions, and helping communities move towards a greener tomorrow.",
  },
];

/* =========================================================
   COUNTER COMPONENT
========================================================= */

const AboutMainCounter = ({
  end,
  suffix = "",
  start = false,
  duration = 2200,
}) => {
  const [value, setValue] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!start || hasAnimated.current) return;

    hasAnimated.current = true;

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      setValue(end);
      return;
    }

    let frame;
    let startTime = null;

    const animate = (timestamp) => {
      if (startTime === null) startTime = timestamp;

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      const easedProgress =
        1 - Math.pow(1 - progress, 3);

      setValue(Math.round(end * easedProgress));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        setValue(end);
      }
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [start, end, duration]);

  return (
    <span className="AboutMain__count">
      {value.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
};

/* =========================================================
   ONE-TIME VISIBILITY OBSERVER
========================================================= */

const useAboutMainInView = (threshold = 0.15) => {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;

    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      {
        threshold,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [threshold]);

  return { sectionRef, inView };
};

/* =========================================================
   ABOUT MAIN COMPONENT
========================================================= */

const AboutMain = () => {
  // Main section reveal
  const { sectionRef, inView } = useAboutMainInView(0.15);

  // Experience badge counter trigger
  const {
    sectionRef: experienceRef,
    inView: experienceInView,
  } = useAboutMainInView(0.5);

  // Statistics counter trigger - independent observer
  const {
    sectionRef: statsRef,
    inView: statsInView,
  } = useAboutMainInView(0.2);

  return (
    <section
      className={`AboutMain ${
        inView ? "AboutMain--visible" : ""
      }`}
      ref={sectionRef}
    >
      <div className="AboutMain__container">

        {/* SECTION HEADING */}

        <div className="AboutMain__header AboutMain__reveal">
          <span className="AboutMain__eyebrow">
            <span className="AboutMain__eyebrow-line"></span>
            ABOUT SOLAREX
            <span className="AboutMain__eyebrow-line"></span>
          </span>

          <h2 className="AboutMain__heading">
            Powering A Brighter
            <span> And Greener Tomorrow</span>
          </h2>

          <p className="AboutMain__header-description">
            Your trusted partner for smart, sustainable and affordable
            solar energy solutions across Odisha.
          </p>
        </div>

        {/* MAIN CONTENT */}

        <div className="AboutMain__content">

          {/* IMAGE AREA */}

          <div className="AboutMain__visual AboutMain__reveal AboutMain__reveal--right">
            <div className="AboutMain__image-backplate"></div>

            <div className="AboutMain__image-dots"></div>

            <div className="AboutMain__image-frame">
              <img
                src={AboutImage}
                alt="Solarex solar energy solutions"
                className="AboutMain__image"
              />

              <div className="AboutMain__image-shade"></div>
            </div>

            {/* EXPERIENCE BADGE */}

            <div
              className="AboutMain__experience"
              ref={experienceRef}
            >
              <div className="AboutMain__experience-icon">
                <FaSolarPanel />
              </div>

              <div className="AboutMain__experience-content">
                <strong>
                  <AboutMainCounter
                    end={10}
                    suffix="+"
                    start={experienceInView}
                    duration={1800}
                  />
                </strong>

                <span>Years Experience</span>
              </div>
            </div>

            {/* CERTIFICATION BADGE */}

            <div className="AboutMain__certified">
              <FaAward />
              <span>Trusted Solar Solutions</span>
            </div>
          </div>

          {/* TEXT AREA */}

          <div className="AboutMain__text AboutMain__reveal">
            <span className="AboutMain__subheading">
              <span className="AboutMain__subheading-icon">
                <FaSolarPanel />
              </span>

              WHO WE ARE
            </span>

            <h3 className="AboutMain__title">
              Building A Sustainable Future With
              <span> Solar Energy</span>
            </h3>

            <p className="AboutMain__lead">
              Solarex is committed to bringing reliable and efficient
              solar energy solutions to homes, businesses and industries.
              We combine quality products, expert installation and
              dedicated support to make the transition to solar energy
              simple and rewarding.
            </p>

            <p className="AboutMain__paragraph">
              From residential rooftop solar systems to commercial
              installations, we focus on delivering solutions that
              maximize energy savings, improve energy independence and
              support a cleaner environment.
            </p>

            <div className="AboutMain__location">
              <span className="AboutMain__location-icon">
                <FaMapMarkerAlt />
              </span>

              <div>
                <strong>Serving Across Odisha</strong>

                <span>
                  Reliable solar energy solutions in Dhenkanal and beyond.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================
            STATISTICS
            Numbers start only when this section enters viewport
        ===================================================== */}

        <div
          className="AboutMain__stats AboutMain__reveal"
          ref={statsRef}
        >
          {AboutMainStats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <div
                className="AboutMain__stat"
                key={stat.label}
                style={{
                  "--AboutMain-delay": `${index * 100}ms`,
                }}
              >
                <div className="AboutMain__stat-icon">
                  <Icon />
                </div>

                <div className="AboutMain__stat-content">
                  <div className="AboutMain__stat-number">
                    <AboutMainCounter
                      end={stat.end}
                      suffix={stat.suffix}
                      start={statsInView}
                      duration={2200 + index * 150}
                    />
                  </div>

                  <span className="AboutMain__stat-label">
                    {stat.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* MISSION AND VISION */}

        <div className="AboutMain__cards">
          {AboutMainCards.map((card, index) => {
            const Icon = card.icon;

            return (
              <article
                className="AboutMain__card AboutMain__reveal"
                key={card.title}
                style={{
                  "--AboutMain-delay": `${index * 150}ms`,
                }}
              >
                <div className="AboutMain__card-icon">
                  <Icon />
                </div>

                <div className="AboutMain__card-content">
                  <h4>{card.title}</h4>
                  <p>{card.description}</p>
                </div>

                <span className="AboutMain__card-number">
                  0{index + 1}
                </span>
              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default AboutMain;
