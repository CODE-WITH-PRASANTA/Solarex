import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Sun,
  Zap,
  Layers,
  IndianRupee,
  Ruler,
  Building2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Globe,
  EyeOff,
} from "lucide-react";
import "../Addblog/BlogAdmin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const PACKAGE_API = `${API_BASE}/api/packages`;

const getImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
    return img;
  }
  return `${API_BASE}${img}`;
};

const formatInr = (val) => {
  const num = Number(val);
  if (!val || Number.isNaN(num)) return "—";
  return `₹${num.toLocaleString("en-IN")}`;
};

const GRID_TYPES = ["All", "On-Grid", "Off-Grid", "Hybrid"];

const ManagePackage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [search, setSearch] = useState("");
  const [activeGrid, setActiveGrid] = useState("All");
  const [toast, setToast] = useState(location.state?.toast || null);

  const showToast = useCallback((type, text) => {
    setToast({ type, text, id: Date.now() });
  }, []);

  useEffect(() => {
    if (location.state?.toast) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchPackages = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(PACKAGE_API);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to load packages");
      setPackages(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast("error", err.message || "Unable to connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return packages.filter((pkg) => {
      const matchGrid = activeGrid === "All" || pkg.gridType === activeGrid;
      const matchQ =
        !q ||
        `${pkg.packageName} ${pkg.gridType} ${pkg.companyName} ${pkg.capacity}`
          .toLowerCase()
          .includes(q);
      return matchGrid && matchQ;
    });
  }, [packages, search, activeGrid]);

  const stats = useMemo(() => {
    const total = packages.length;
    const active = packages.filter((p) => (p.status || "Active") === "Active").length;
    const onGrid = packages.filter((p) => p.gridType === "On-Grid").length;
    const hybrid = packages.filter((p) => p.gridType === "Hybrid").length;
    return { total, active, onGrid, hybrid };
  }, [packages]);

  const handleEdit = (pkg) => {
    navigate("/admin/package/add", { state: { editItem: pkg } });
  };

  const handleToggle = async (pkg) => {
    const current = pkg.status || "Active";
    const next = current === "Active" ? "Inactive" : "Active";
    try {
      setTogglingId(pkg._id);
      const res = await fetch(`${PACKAGE_API}/${pkg._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      setPackages((prev) =>
        prev.map((p) => (p._id === pkg._id ? result.data : p))
      );
      showToast("success", `"${pkg.packageName}" marked as ${next}`);
    } catch (err) {
      showToast("error", err.message || "Could not update status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (pkg) => {
    if (!window.confirm(`Delete package "${pkg.packageName}"?`)) return;
    try {
      const res = await fetch(`${PACKAGE_API}/${pkg._id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete package");
      setPackages((prev) => prev.filter((p) => p._id !== pkg._id));
      showToast("success", `"${pkg.packageName}" deleted`);
    } catch (err) {
      showToast("error", err.message || "Failed to delete package");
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
            <Package size={13} /> PACKAGE MANAGEMENT
          </span>
          <h1>Manage Packages</h1>
          <p>
            View all solar packages from MongoDB, toggle active visibility, or
            click Edit to open in Add Package.
          </p>
        </div>

        <div className="sxa-bl-hero-actions">
          <button
            type="button"
            className="sxa-bl-refresh"
            onClick={fetchPackages}
            disabled={loading}
            title="Refresh packages"
          >
            <RefreshCw size={16} className={loading ? "sxa-bl-spin" : ""} />
          </button>
          <button
            type="button"
            className="sxa-bl-btn-primary"
            onClick={() => navigate("/admin/package/add")}
          >
            <Plus size={16} /> Add Package
          </button>
        </div>
      </header>

      <div className="sxa-bl-stats">
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon">
            <Package size={20} />
          </div>
          <div>
            <span>Total Packages</span>
            <h2>{stats.total}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-green">
            <Globe size={20} />
          </div>
          <div>
            <span>Active</span>
            <h2>{stats.active}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-copper">
            <Sun size={20} />
          </div>
          <div>
            <span>On-Grid</span>
            <h2>{stats.onGrid}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-slate">
            <Layers size={20} />
          </div>
          <div>
            <span>Hybrid</span>
            <h2>{stats.hybrid}</h2>
          </div>
        </div>
      </div>

      <div className="sxa-bl-card">
        <div className="sxa-bl-list-head">
          <div>
            <h2>Solar Packages</h2>
            <p>
              Showing {filtered.length} of {packages.length}{" "}
              {packages.length === 1 ? "package" : "packages"}
            </p>
          </div>
          <div className="sxa-bl-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search package, brand, kW..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="sxa-bl-chips">
          {GRID_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`sxa-bl-chip ${activeGrid === type ? "is-active" : ""}`}
              onClick={() => setActiveGrid(type)}
            >
              {type}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="sxa-bl-center">
            <Loader2 size={22} className="sxa-bl-spin" /> Loading packages...
          </div>
        ) : filtered.length === 0 ? (
          <div className="sxa-bl-empty">
            <Package size={36} />
            <h3>
              {packages.length === 0
                ? "No packages added yet"
                : "No matching packages"}
            </h3>
            <p>
              {packages.length === 0
                ? "Click Add Package to save your first solar package to MongoDB."
                : "Try another search or grid type filter."}
            </p>
            {packages.length === 0 && (
              <button
                type="button"
                className="sxa-bl-btn-primary"
                onClick={() => navigate("/admin/package/add")}
              >
                <Plus size={16} /> Add First Package
              </button>
            )}
          </div>
        ) : (
          <div className="sxa-bl-blog-grid">
            {filtered.map((pkg) => {
              const isActive = (pkg.status || "Active") === "Active";
              const isToggling = togglingId === pkg._id;

              return (
                <article
                  className={`sxa-bl-post ${!isActive ? "is-draft" : ""}`}
                  key={pkg._id}
                >
                  <div className="sxa-bl-post-media">
                    {pkg.image ? (
                      <img
                        src={getImageUrl(pkg.image)}
                        alt={pkg.packageName}
                        loading="lazy"
                      />
                    ) : (
                      <Package size={34} />
                    )}
                    <span className="sxa-bl-post-cat">{pkg.gridType}</span>
                  </div>

                  <div className="sxa-bl-post-body">
                    <h3>{pkg.packageName}</h3>
                    <div className="sxa-bl-post-meta">
                      <span>
                        <Zap size={12} /> {pkg.capacity} kW
                      </span>
                      {pkg.roofArea && (
                        <span>
                          <Ruler size={12} /> {pkg.roofArea} sq.ft
                        </span>
                      )}
                      {pkg.companyName && (
                        <span>
                          <Building2 size={12} /> {pkg.companyName}
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "8px 10px",
                        marginBottom: 10,
                        borderRadius: 10,
                        background: "#fffaf0",
                        border: "1px solid rgba(192,105,43,0.14)",
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: "#8a6446", fontWeight: 600 }}>
                        <IndianRupee size={12} style={{ verticalAlign: "middle" }} /> Net Cost
                      </span>
                      <strong style={{ color: "#15803d", fontSize: 14 }}>
                        {formatInr(pkg.netCost)}
                      </strong>
                    </div>

                    {pkg.subtitle && <p>{pkg.subtitle}</p>}

                    <div className="sxa-bl-post-foot">
                      <div className="sxa-bl-toggle-wrap">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          disabled={isToggling}
                          className={`sxa-bl-switch ${isActive ? "is-on" : ""}`}
                          onClick={() => handleToggle(pkg)}
                        >
                          <span className="sxa-bl-switch-thumb" />
                        </button>
                        <span className={isActive ? "is-live" : "is-draft"}>
                          {isToggling
                            ? "..."
                            : isActive
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </div>

                      <div className="sxa-bl-post-actions">
                        <button type="button" onClick={() => handleEdit(pkg)}>
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          className="is-danger"
                          title="Delete"
                          onClick={() => handleDelete(pkg)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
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

export default ManagePackage;
