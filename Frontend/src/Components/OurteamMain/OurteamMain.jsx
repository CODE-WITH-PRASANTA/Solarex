import React, { useEffect, useRef } from "react";
import "./OurteamMain.css";

/* Replace the `img` values with your own photos (import or URL) */
const TEAM = [
  { name: "John Doe", role: "Solar Engineer", img: "https://randomuser.me/api/portraits/men/32.jpg", link: "#" },
  { name: "Arita Benson", role: "Solar Engineer", img: "https://randomuser.me/api/portraits/women/44.jpg", link: "#" },
  { name: "W. S. Gilbert", role: "Solar Engineer", img: "https://randomuser.me/api/portraits/men/75.jpg", link: "#" },
  { name: "Alpa Silva", role: "Solar Engineer", img: "https://randomuser.me/api/portraits/women/68.jpg", link: "#" },
  { name: "Alice Thompson", role: "Solar Engineer", img: "https://randomuser.me/api/portraits/women/65.jpg", link: "#" },
  { name: "Brian Walker", role: "Solar Engineer", img: "https://randomuser.me/api/portraits/men/46.jpg", link: "#" },
  { name: "Lily Bennett", role: "Solar Engineer", img: "https://randomuser.me/api/portraits/women/26.jpg", link: "#" },
  { name: "Jackson Cooper", role: "Solar Engineer", img: "https://randomuser.me/api/portraits/men/52.jpg", link: "#" },
];

const LinkIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
       strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.7 1.7" />
    <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.7-1.7" />
  </svg>
);

const OurteamMain = () => {
  const gridRef = useRef(null);

  /* Smooth scroll reveal */
  useEffect(() => {
    const cards = gridRef.current.querySelectorAll(".ot-card");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("ot-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  /* Soft cursor-follow tilt/glow */
  const handleMove = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section className="ot-section">
      <div className="ot-grid" ref={gridRef}>
        {TEAM.map((m, i) => (
          <article
            key={m.name}
            className="ot-card"
            style={{ "--delay": `${(i % 4) * 110 + Math.floor(i / 4) * 80}ms` }}
            onMouseMove={handleMove}
          >
            <img className="ot-img" src={m.img} alt={m.name} loading="lazy" />
            <div className="ot-shine" />

            <div className="ot-info">
              <div className="ot-text">
                <h3 className="ot-name">{m.name}</h3>
                <p className="ot-role">{m.role}</p>
              </div>
              <a className="ot-link" href={m.link} aria-label={`${m.name} profile`}>
                <LinkIcon />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default OurteamMain;