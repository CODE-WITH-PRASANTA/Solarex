import React, { useCallback, useEffect, useRef, useState } from "react";
import "./OurteamMain.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const TEAM_API = `${API_BASE}/api/team`;

const getImageUrl = (image) => {
  if (!image) return "";
  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }
  return `${API_BASE}${image}`;
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "SX";

const MailIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3.5 7l8.5 6 8.5-6" />
  </svg>
);

const PhoneIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </svg>
);

const LinkIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="17"
    height="17"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.7 1.7" />
    <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.7-1.7" />
  </svg>
);

const OurteamMain = () => {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const gridRef = useRef(null);

  const fetchTeam = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${TEAM_API}?published=true`);
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Unable to load team members");
      }
      setTeam(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  /* Smooth scroll reveal whenever team list updates */
  useEffect(() => {
    if (!gridRef.current || team.length === 0) return;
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
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [team]);

  /* Soft cursor-follow glow */
  const handleMove = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section className="ot-section">
      <div className="ot-header">
        <span className="ot-eyebrow">OUR EXPERTS</span>
        <h2>Meet The Solarex Team</h2>
        <p>
          Dedicated solar engineers, project managers, and advisors powering
          clean energy across homes and businesses.
        </p>
      </div>

      {loading ? (
        <div className="ot-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="ot-skeleton-card" />
          ))}
        </div>
      ) : error ? (
        <div className="ot-state-box">
          <h3>Could not load team members</h3>
          <p>{error}</p>
          <button type="button" className="ot-retry-btn" onClick={fetchTeam}>
            Try Again
          </button>
        </div>
      ) : team.length === 0 ? (
        <div className="ot-state-box">
          <h3>Our team directory is being updated</h3>
          <p>Please check back shortly to meet our solar specialists.</p>
        </div>
      ) : (
        <div className="ot-grid" ref={gridRef}>
          {team.map((m, i) => {
            const imgSrc = getImageUrl(m.image);
            return (
              <article
                key={m._id || m.email || m.name}
                className="ot-card"
                style={{
                  "--delay": `${(i % 4) * 80 + Math.floor(i / 4) * 60}ms`,
                }}
              >
                <div className="ot-media">
                  {imgSrc ? (
                    <img
                      className="ot-img"
                      src={imgSrc}
                      alt={m.name}
                      loading="lazy"
                    />
                  ) : (
                    <div className="ot-img-fallback" aria-hidden="true">
                      <span>{getInitials(m.name)}</span>
                    </div>
                  )}

                  <div className="ot-quick-contacts">
                    {m.phone && (
                      <a
                        href={`tel:${m.phone}`}
                        title={`Call ${m.name}`}
                        aria-label={`Call ${m.name}`}
                      >
                        <PhoneIcon />
                      </a>
                    )}
                    {m.email && (
                      <a
                        href={`mailto:${m.email}`}
                        title={`Email ${m.name}`}
                        aria-label={`Email ${m.name}`}
                      >
                        <MailIcon />
                      </a>
                    )}
                  </div>
                </div>

                <div className="ot-info">
                  <div className="ot-text">
                    <h3 className="ot-name">{m.name}</h3>
                    <p className="ot-role">{m.designation}</p>
                  </div>
                  <a
                    className="ot-link"
                    href={m.email ? `mailto:${m.email}` : "#"}
                    aria-label={`Contact ${m.name}`}
                    title={m.email || m.name}
                  >
                    <LinkIcon />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default OurteamMain;
