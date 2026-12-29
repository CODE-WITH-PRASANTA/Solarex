import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Mail,
  Phone,
  Search,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Clock,
  MessageSquare,
} from "lucide-react";
import "../Addblog/BlogAdmin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const API_URL = `${API_BASE}/api/contacts`;
const STATUS_OPTIONS = ["New", "In Progress", "Resolved"];

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const Enquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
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

  const fetchEnquiries = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      const result = await res.json();
      if (!res.ok)
        throw new Error(result.message || "Failed to load enquiries");
      setEnquiries(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast("error", err.message || "Could not connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const stats = useMemo(() => {
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => (e.status || "New") === "New").length;
    const inProgress = enquiries.filter((e) => e.status === "In Progress").length;
    const resolved = enquiries.filter((e) => e.status === "Resolved").length;
    return { total, newCount, inProgress, resolved };
  }, [enquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      const st = e.status || "New";
      const matchStatus = statusFilter === "All" || st === statusFilter;
      const matchQ =
        !q ||
        `${e.name} ${e.phone} ${e.email} ${e.subject} ${e.message}`
          .toLowerCase()
          .includes(q);
      return matchStatus && matchQ;
    });
  }, [enquiries, search, statusFilter]);

  const handleStatusChange = async (item, nextStatus) => {
    try {
      setUpdatingId(item._id);
      const res = await fetch(`${API_URL}/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      setEnquiries((prev) =>
        prev.map((e) => (e._id === item._id ? result.data : e))
      );
      showToast("success", `Status updated to "${nextStatus}"`);
    } catch (err) {
      showToast("error", err.message || "Could not update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete enquiry from "${item.name}"?`)) return;
    try {
      const res = await fetch(`${API_URL}/${item._id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete enquiry");
      setEnquiries((prev) => prev.filter((e) => e._id !== item._id));
      showToast("success", `Enquiry from "${item.name}" deleted`);
    } catch (err) {
      showToast("error", err.message || "Failed to delete enquiry");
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
            <Mail size={13} /> LEAD MANAGEMENT
          </span>
          <h1>Enquiries</h1>
          <p>
            Every submission from the Enquiry Popup and Contact Page appears
            here live from MongoDB.
          </p>
        </div>

        <button
          type="button"
          className="sxa-bl-refresh"
          onClick={fetchEnquiries}
          disabled={loading}
          title="Refresh enquiries"
        >
          <RefreshCw size={16} className={loading ? "sxa-bl-spin" : ""} />
        </button>
      </header>

      <div className="sxa-bl-stats">
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon">
            <MessageSquare size={20} />
          </div>
          <div>
            <span>Total Enquiries</span>
            <h2>{stats.total}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-copper">
            <Mail size={20} />
          </div>
          <div>
            <span>New Leads</span>
            <h2>{stats.newCount}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-slate">
            <Clock size={20} />
          </div>
          <div>
            <span>In Progress</span>
            <h2>{stats.inProgress}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-green">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Resolved</span>
            <h2>{stats.resolved}</h2>
          </div>
        </div>
      </div>

      <div className="sxa-bl-card">
        <div className="sxa-bl-list-head">
          <div>
            <h2>All Enquiries</h2>
            <p>
              Showing {filtered.length} of {enquiries.length} submissions
            </p>
          </div>
          <div className="sxa-bl-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search name, phone, email, subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="sxa-bl-chips">
          {["All", ...STATUS_OPTIONS].map((tab) => (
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
            <Loader2 size={22} className="sxa-bl-spin" /> Loading enquiries...
          </div>
        ) : filtered.length === 0 ? (
          <div className="sxa-bl-empty">
            <Mail size={36} />
            <h3>
              {enquiries.length === 0
                ? "No enquiries received yet"
                : "No matching enquiries"}
            </h3>
            <p>
              Customer enquiries submitted from the website popup or contact
              page will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="sxa-bl-table-wrap">
            <table className="sxa-bl-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Subject & Message</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>
                      <div style={{ display: "grid", gap: 3, fontSize: 12 }}>
                        <a
                          href={`tel:${item.phone}`}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            color: "#7a3208",
                            textDecoration: "none",
                            fontWeight: 700,
                          }}
                        >
                          <Phone size={12} /> {item.phone}
                        </a>
                        <a
                          href={`mailto:${item.email}`}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            color: "#8a6446",
                            textDecoration: "none",
                          }}
                        >
                          <Mail size={12} /> {item.email}
                        </a>
                      </div>
                    </td>
                    <td style={{ maxWidth: 320 }}>
                      <strong style={{ display: "block", fontSize: 12.5, color: "#9c4210" }}>
                        {item.subject}
                      </strong>
                      <small
                        style={{
                          display: "block",
                          marginTop: 2,
                          color: "#5c3e27",
                          fontSize: 12,
                          lineHeight: 1.45,
                        }}
                      >
                        {item.message}
                      </small>
                    </td>
                    <td style={{ fontSize: 11.5, color: "#8a6446", whiteSpace: "nowrap" }}>
                      {formatDate(item.createdAt)}
                    </td>
                    <td>
                      <select
                        value={item.status || "New"}
                        disabled={updatingId === item._id}
                        onChange={(e) => handleStatusChange(item, e.target.value)}
                        style={{
                          height: 32,
                          padding: "0 8px",
                          borderRadius: 8,
                          border: "1px solid rgba(192,105,43,0.28)",
                          background: "#fffaf0",
                          color: "#4b2007",
                          fontFamily: "inherit",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="sxa-bl-row-actions">
                        <button
                          type="button"
                          className="is-danger"
                          title="Delete enquiry"
                          onClick={() => handleDelete(item)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default Enquiries;
