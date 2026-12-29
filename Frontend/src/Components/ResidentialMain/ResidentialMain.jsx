import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sun,
  Zap,
  Ruler,
  Landmark,
  IndianRupee,
  Building2,
  Package,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import "./ResidentialMain.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const PACKAGE_API = `${API_BASE}/api/packages?active=true`;

const GRID_TABS = ["All", "On-Grid", "Off-Grid", "Hybrid"];

const getImageUrl = (img) => {
  if (!img) return "";
  if (
    img.startsWith("http://") ||
    img.startsWith("https://") ||
    img.startsWith("data:")
  ) {
    return img;
  }
  return `${API_BASE}${img}`;
};

const formatInr = (val) => {
  const num = Number(val);
  if (val === undefined || val === null || val === "" || Number.isNaN(num)) {
    return "₹0";
  }
  return `₹${num.toLocaleString("en-IN")}`;
};

const ResidentialMain = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeGrid, setActiveGrid] = useState("All");

  const fetchPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(PACKAGE_API);
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to load solar packages");
      }
      setPackages(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const filtered = useMemo(() => {
    if (activeGrid === "All") return packages;
    return packages.filter((p) => p.gridType === activeGrid);
  }, [packages, activeGrid]);

  return (
    <section className="sxf-pkg-page">
      <div className="sxf-pkg-container">
        {/* Heading */}
        <header className="sxf-pkg-head">
          <span className="sxf-pkg-eyebrow">
            <Sun size={14} /> RESIDENTIAL SOLAR SOLUTIONS
          </span>
          <h1>
            Transparent Solar <span>Packages & Pricing</span>
          </h1>
          <p>
            Explore our ready-to-install home solar systems with government
            subsidy details, roof area requirements, and net pricing fetched
            live from Solarex.
          </p>
        </header>

        {/* Grid Type Tabs */}
        <div className="sxf-pkg-tabs">
          {GRID_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`sxf-pkg-tab ${activeGrid === tab ? "is-active" : ""}`}
              onClick={() => setActiveGrid(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="sxf-pkg-grid">
            {[1, 2, 3].map((n) => (
              <div className="sxf-pkg-skeleton" key={n} />
            ))}
          </div>
        ) : error ? (
          <div className="sxf-pkg-state">
            <h3>Could not load packages</h3>
            <p>{error}</p>
            <button type="button" onClick={fetchPackages}>
              Try Again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="sxf-pkg-state">
            <Package size={40} />
            <h3>
              {packages.length === 0
                ? "Solar packages are being updated"
                : `No ${activeGrid} packages available`}
            </h3>
            <p>
              {packages.length === 0
                ? "Packages added from the Admin Panel will appear here automatically."
                : "Try selecting another grid type to view available options."}
            </p>
          </div>
        ) : (
          <div className="sxf-pkg-grid">
            {filtered.map((pkg) => {
              const totalSubsidy =
                (Number(pkg.centralSubsidy) || 0) +
                (Number(pkg.stateSubsidy) || 0);

              return (
                <article className="sxf-pkg-card" key={pkg._id}>
                  <div className="sxf-pkg-card-accent" />

                  <div className="sxf-pkg-media">
                    {pkg.image ? (
                      <img
                        src={getImageUrl(pkg.image)}
                        alt={pkg.packageName}
                        loading="lazy"
                      />
                    ) : (
                      <div className="sxf-pkg-media-fallback">
                        <Sun size={42} />
                      </div>
                    )}
                    <span className="sxf-pkg-grid-badge">{pkg.gridType}</span>
                    <span className="sxf-pkg-kw-badge">
                      <Zap size={12} /> {pkg.capacity} kW
                    </span>
                  </div>

                  <div className="sxf-pkg-body">
                    <div className="sxf-pkg-title-block">
                      <h2>{pkg.packageName}</h2>
                      {pkg.subtitle && <p>{pkg.subtitle}</p>}
                    </div>

                    <div className="sxf-pkg-meta-row">
                      {pkg.companyName && (
                        <span>
                          <Building2 size={13} /> {pkg.companyName}
                        </span>
                      )}
                      {pkg.modelAvailability && (
                        <span className="sxf-pkg-avail">
                          <CheckCircle2 size={12} /> {pkg.modelAvailability}
                        </span>
                      )}
                    </div>

                    {/* Specs */}
                    <div className="sxf-pkg-specs">
                      <div className="sxf-pkg-spec">
                        <span>
                          <Ruler size={13} /> Roof Area
                        </span>
                        <strong>
                          {pkg.roofArea ? `${pkg.roofArea} sq.ft` : "—"}
                        </strong>
                      </div>
                      <div className="sxf-pkg-spec">
                        <span>
                          <Landmark size={13} /> Central Subsidy
                        </span>
                        <strong>{formatInr(pkg.centralSubsidy)}</strong>
                      </div>
                      <div className="sxf-pkg-spec">
                        <span>
                          <Landmark size={13} /> State Subsidy
                        </span>
                        <strong>{formatInr(pkg.stateSubsidy)}</strong>
                      </div>
                      <div className="sxf-pkg-spec">
                        <span>
                          <IndianRupee size={13} /> Gross EPC
                        </span>
                        <strong>{formatInr(pkg.grossEpc)}</strong>
                      </div>
                    </div>

                    {/* Net Cost Highlight */}
                    <div className="sxf-pkg-price-box">
                      <div>
                        <small>Estimated Net Cost</small>
                        {totalSubsidy > 0 && (
                          <span className="sxf-pkg-savings">
                            <Sparkles size={11} /> Saves{" "}
                            {formatInr(totalSubsidy)}
                          </span>
                        )}
                      </div>
                      <strong>{formatInr(pkg.netCost)}</strong>
                    </div>

                    {pkg.additionalDetails && (
                      <p className="sxf-pkg-notes">{pkg.additionalDetails}</p>
                    )}

                    <Link to="/contact" className="sxf-pkg-cta">
                      Get Free Quote <ArrowRight size={16} />
                    </Link>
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

export default ResidentialMain;
