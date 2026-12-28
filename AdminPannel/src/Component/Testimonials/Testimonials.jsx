import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  MessageSquareQuote,
  Star,
  Globe,
  EyeOff,
  Search,
  RefreshCw,
  Trash2,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import "../Addblog/BlogAdmin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const API_URL = `${API_BASE}/api/testimonials`;

const Testimonials = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, text) => {
    setToast({ type, text, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchTestimonials = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      const result = await res.json();
      if (!res.ok)
        throw new Error(result.message || "Failed to load testimonials");
      setItems(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast("error", err.message || "Could not connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchTestimonials();
  }, [fetchTestimonials]);

  const stats = useMemo(() => {
    const total = items.length;
    const published = items.filter((i) => i.status === "Published").length;
    const drafts = total - published;
    const avg =
      total > 0
        ? (items.reduce((sum, i) => sum + (Number(i.rating) || 0), 0) / total).toFixed(1)
        : "0.0";
    return { total, published, drafts, avg };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchStatus =
        statusFilter === "All" || item.status === statusFilter;
      const matchQ =
        !q ||
        `${item.name} ${item.email} ${item.phone} ${item.city} ${item.text}`
          .toLowerCase()
          .includes(q);
      return matchStatus && matchQ;
    });
  }, [items, search, statusFilter]);

  const handleToggle = async (item) => {
    const nextStatus = item.status === "Published" ? "Draft" : "Published";
    try {
      setTogglingId(item._id);
      const res = await fetch(`${API_URL}/${item._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");

      setItems((prev) =>
        prev.map((i) => (i._id === item._id ? result.data : i))
      );
      showToast(
        "success",
        nextStatus === "Published"
          ? `Testimonial from "${item.name}" is now Published live!`
          : `Testimonial from "${item.name}" moved back to Draft.`
      );
    } catch (err) {
      showToast("error", err.message || "Could not update publish status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete testimonial from "${item.name}"?`)) return;
    try {
      const res = await fetch(`${API_URL}/${item._id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete");
      setItems((prev) => prev.filter((i) => i._id !== item._id));
      showToast("success", `Testimonial from "${item.name}" deleted`);
    } catch (err) {
      showToast("error", err.message || "Failed to delete testimonial");
    }
  };

  return (
    <section className="sxa-bl">
      {toast && (
        <div className={`sxa-bl-toast is-${toast.type}`} role="status">
          {toast.type === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      <header className="sxa-bl-hero">
        <div>
          <span className="sxa-bl-eyebrow">
            <MessageSquareQuote size={13} /> CUSTOMER REVIEWS
          </span>
          <h1>Testimonials</h1>
          <p>
            Customer submissions arrive as Draft. Toggle Publish to display them
            live in What Our Customers Say.
          </p>
        </div>

        <button
          type="button"
          className="sxa-bl-refresh"
          onClick={fetchTestimonials}
          disabled={loading}
          title="Refresh testimonials"
        >
          <RefreshCw size={16} className={loading ? "sxa-bl-spin" : ""} />
        </button>
      </header>

      <div className="sxa-bl-stats">
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon">
            <MessageSquareQuote size={20} />
          </div>
          <div>
            <span>Total Reviews</span>
            <h2>{stats.total}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-green">
            <Globe size={20} />
          </div>
          <div>
            <span>Published Live</span>
            <h2>{stats.published}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-slate">
            <EyeOff size={20} />
          </div>
          <div>
            <span>Pending Drafts</span>
            <h2>{stats.drafts}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-copper">
            <Star size={20} />
          </div>
          <div>
            <span>Average Rating</span>
            <h2>{stats.avg} ★</h2>
          </div>
        </div>
      </div>

      <div className="sxa-bl-card">
        <div className="sxa-bl-list-head">
          <div>
            <h2>All Customer Testimonials</h2>
            <p>
              Showing {filtered.length} of {items.length} reviews (email & phone
              are private to admins)
            </p>
          </div>
          <div className="sxa-bl-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search name, city, message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="sxa-bl-chips">
          {["All", "Published", "Draft"].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`sxa-bl-chip ${statusFilter === tab ? "is-active" : ""}`}
              onClick={() => setStatusFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="sxa-bl-center">
            <Loader2 size={22} className="sxa-bl-spin" /> Loading testimonials...
          </div>
        ) : filtered.length === 0 ? (
          <div className="sxa-bl-empty">
            <MessageSquareQuote size={36} />
            <h3>
              {items.length === 0
                ? "No testimonials submitted yet"
                : "No matching testimonials"}
            </h3>
            <p>
              Customer reviews submitted from the website will appear here as
              Drafts for approval.
            </p>
          </div>
        ) : (
          <div className="sxa-bl-blog-grid">
            {filtered.map((item) => {
              const isPublished = item.status === "Published";
              const isToggling = togglingId === item._id;

              return (
                <article
                  key={item._id}
                  className={`sxa-bl-post ${!isPublished ? "is-draft" : ""}`}
                  style={{ padding: 18 }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <div>
                      <h3
                        style={{
                          margin: "0 0 3px",
                          fontSize: 16,
                          fontWeight: 800,
                          color: "#3b1c08",
                        }}
                      >
                        {item.name}
                      </h3>
                      {item.city && (
                        <small
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            color: "#9c4210",
                            fontWeight: 700,
                            fontSize: 11.5,
                          }}
                        >
                          <MapPin size={12} /> {item.city}
                        </small>
                      )}
                    </div>

                    <div style={{ display: "flex", gap: 2, color: "#ee8d14" }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={14}
                          fill={n <= item.rating ? "#ee8d14" : "none"}
                        />
                      ))}
                    </div>
                  </div>

                  <p
                    style={{
                      margin: "0 0 14px",
                      fontSize: 13,
                      lineHeight: 1.6,
                      color: "#5c3e27",
                      background: "#fffaf0",
                      border: "1px solid rgba(192,105,43,0.12)",
                      borderRadius: 11,
                      padding: "10px 12px",
                    }}
                  >
                    "{item.text}"
                  </p>

                  <div
                    style={{
                      display: "grid",
                      gap: 5,
                      marginBottom: 12,
                      fontSize: 11.5,
                      color: "#7c583c",
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <Mail size={12} style={{ color: "#c0692b" }} /> {item.email}
                    </span>
                    {item.phone && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <Phone size={12} style={{ color: "#c0692b" }} /> {item.phone}
                      </span>
                    )}
                  </div>

                  <div className="sxa-bl-post-foot" style={{ marginTop: "auto" }}>
                    <div className="sxa-bl-toggle-wrap">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isPublished}
                        disabled={isToggling}
                        className={`sxa-bl-switch ${isPublished ? "is-on" : ""}`}
                        onClick={() => handleToggle(item)}
                        title={
                          isPublished
                            ? "Click to move to Draft"
                            : "Click to publish live"
                        }
                      >
                        <span className="sxa-bl-switch-thumb" />
                      </button>
                      <span className={isPublished ? "is-live" : "is-draft"}>
                        {isToggling
                          ? "..."
                          : isPublished
                          ? "Published"
                          : "Draft"}
                      </span>
                    </div>

                    <div className="sxa-bl-post-actions">
                      <button
                        type="button"
                        className="is-danger"
                        title="Delete testimonial"
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
