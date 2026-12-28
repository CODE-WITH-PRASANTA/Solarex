import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Package,
  FileText,
  Tag,
  Users,
  Images,
  MessageSquare,
  Plus,
  RefreshCw,
  ArrowUpRight,
  Sun,
  Zap,
  Globe,
  MapPin,
  Loader2,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";
import "./Dashboard.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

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
  if (!val || Number.isNaN(num)) return "—";
  return `₹${num.toLocaleString("en-IN")}`;
};

const CHART_COLORS = ["#c0692b", "#ee8d14", "#f4b531", "#7a3208", "#16a34a"];

const getStoredName = () => {
  try {
    const raw = localStorage.getItem("sxa_admin_user");
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed?.fullName || "Admin";
  } catch {
    return "Admin";
  }
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState(getStoredName);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [data, setData] = useState({
    packages: [],
    blogs: [],
    categories: [],
    team: [],
    gallery: [],
    contacts: [],
  });

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const endpoints = [
        { key: "packages", url: `${API_BASE}/api/packages` },
        { key: "blogs", url: `${API_BASE}/api/blogs` },
        { key: "categories", url: `${API_BASE}/api/categories` },
        { key: "team", url: `${API_BASE}/api/team` },
        { key: "gallery", url: `${API_BASE}/api/gallery` },
        { key: "contacts", url: `${API_BASE}/api/contacts` },
      ];

      const results = await Promise.all(
        endpoints.map(async (ep) => {
          try {
            const res = await fetch(ep.url);
            const json = await res.json();
            return [ep.key, Array.isArray(json.data) ? json.data : []];
          } catch {
            return [ep.key, []];
          }
        })
      );

      setData(Object.fromEntries(results));
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const onProfileUpdated = (e) => {
      if (e.detail?.fullName) setAdminName(e.detail.fullName);
    };
    window.addEventListener("sxa-profile-updated", onProfileUpdated);
    return () =>
      window.removeEventListener("sxa-profile-updated", onProfileUpdated);
  }, [fetchAll]);

  const metrics = useMemo(() => {
    const activePackages = data.packages.filter(
      (p) => (p.status || "Active") === "Active"
    ).length;
    const publishedBlogs = data.blogs.filter(
      (b) => (b.status || "Published") === "Published"
    ).length;
    const activeCategories = data.categories.filter(
      (c) => (c.status || "Active") === "Active"
    ).length;
    const publishedTeam = data.team.filter(
      (m) => (m.status || "Published") === "Published"
    ).length;
    const publishedGallery = data.gallery.filter(
      (g) => (g.status || "Published") === "Published"
    ).length;
    const totalGalleryPhotos = data.gallery.reduce((sum, g) => {
      if (Array.isArray(g.images) && g.images.length > 0) return sum + g.images.length;
      return sum + (g.image ? 1 : 0);
    }, 0);
    const newContacts = data.contacts.filter(
      (c) => (c.status || "New") === "New"
    ).length;

    return {
      activePackages,
      publishedBlogs,
      activeCategories,
      publishedTeam,
      publishedGallery,
      totalGalleryPhotos,
      newContacts,
    };
  }, [data]);

  const barData = useMemo(
    () => [
      { name: "Packages", count: data.packages.length },
      { name: "Blogs", count: data.blogs.length },
      { name: "Categories", count: data.categories.length },
      { name: "Team", count: data.team.length },
      { name: "Gallery", count: data.gallery.length },
      { name: "Enquiries", count: data.contacts.length },
    ],
    [data]
  );

  const pieData = useMemo(() => {
    const counts = {};
    data.packages.forEach((p) => {
      const k = p.gridType || "Other";
      counts[k] = (counts[k] || 0) + 1;
    });
    const pkgEntries = Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));
    if (pkgEntries.length > 0) return pkgEntries;

    const gCounts = {};
    data.gallery.forEach((g) => {
      const k = g.category || "Residential";
      gCounts[k] = (gCounts[k] || 0) + 1;
    });
    return Object.entries(gCounts).map(([name, value]) => ({ name, value }));
  }, [data]);

  const pieTitle =
    data.packages.length > 0
      ? "Packages by Grid Type"
      : "Gallery by Category";

  const kpis = [
    {
      label: "Solar Packages",
      value: data.packages.length,
      sub: `${metrics.activePackages} active`,
      icon: Package,
      tone: "is-copper",
      to: "/admin/package/manage",
    },
    {
      label: "Blog Articles",
      value: data.blogs.length,
      sub: `${metrics.publishedBlogs} published`,
      icon: FileText,
      tone: "is-gold",
      to: "/admin/blog/manage",
    },
    {
      label: "Blog Categories",
      value: data.categories.length,
      sub: `${metrics.activeCategories} active`,
      icon: Tag,
      tone: "is-amber",
      to: "/admin/blog/category",
    },
    {
      label: "Team Members",
      value: data.team.length,
      sub: `${metrics.publishedTeam} live`,
      icon: Users,
      tone: "is-emerald",
      to: "/admin/team/manage",
    },
    {
      label: "Gallery Projects",
      value: data.gallery.length,
      sub: `${metrics.totalGalleryPhotos} photos`,
      icon: Images,
      tone: "is-burnt",
      to: "/admin/gallery/manage",
    },
    {
      label: "Enquiries",
      value: data.contacts.length,
      sub: `${metrics.newContacts} new`,
      icon: MessageSquare,
      tone: "is-slate",
      to: null,
    },
  ];

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <section className="sxa-db">
      {/* WELCOME HERO */}
      <header className="sxa-db-hero">
        <div className="sxa-db-hero-copy">
          <span className="sxa-db-eyebrow">
            <Sun size={13} /> SOLAREX OPERATIONS • {todayLabel}
          </span>
          <h1>Welcome back, {adminName}</h1>
          <p>
            Live overview synced from MongoDB across packages, blogs,
            categories, team directory, gallery, and enquiries.
            {lastUpdated && (
              <span className="sxa-db-synced">
                {" "}
                • Updated{" "}
                {lastUpdated.toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </p>
        </div>

        <div className="sxa-db-hero-actions">
          <button
            type="button"
            className="sxa-db-refresh"
            onClick={fetchAll}
            disabled={loading}
            title="Refresh dashboard"
          >
            <RefreshCw size={16} className={loading ? "sxa-db-spin" : ""} />
          </button>
          <button
            type="button"
            className="sxa-db-quick-btn"
            onClick={() => navigate("/admin/package/add")}
          >
            <Plus size={16} /> Add Package
          </button>
        </div>
      </header>

      {/* QUICK SHORTCUT STRIP */}
      <div className="sxa-db-shortcuts">
        <button type="button" onClick={() => navigate("/admin/package/add")}>
          <Package size={15} /> New Package
        </button>
        <button type="button" onClick={() => navigate("/admin/blog/add")}>
          <FileText size={15} /> Write Blog
        </button>
        <button type="button" onClick={() => navigate("/admin/blog/category")}>
          <Tag size={15} /> Categories
        </button>
        <button type="button" onClick={() => navigate("/admin/gallery/add")}>
          <Images size={15} /> Upload Gallery
        </button>
        <button type="button" onClick={() => navigate("/admin/team/add")}>
          <Users size={15} /> Add Member
        </button>
      </div>

      {/* KPI GRID */}
      <div className="sxa-db-kpis">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              type="button"
              key={kpi.label}
              className={`sxa-db-kpi ${kpi.to ? "is-clickable" : ""}`}
              onClick={() => kpi.to && navigate(kpi.to)}
            >
              <div className="sxa-db-kpi-top">
                <span className={`sxa-db-kpi-icon ${kpi.tone}`}>
                  <Icon size={20} />
                </span>
                {kpi.to && (
                  <ArrowUpRight size={15} className="sxa-db-kpi-arrow" />
                )}
              </div>
              <div className="sxa-db-kpi-val">
                {loading ? "—" : kpi.value}
              </div>
              <div className="sxa-db-kpi-label">{kpi.label}</div>
              <div className="sxa-db-kpi-sub">{kpi.sub}</div>
            </button>
          );
        })}
      </div>

      {/* CHARTS ROW */}
      <div className="sxa-db-charts">
        <div className="sxa-db-card">
          <div className="sxa-db-card-head">
            <div>
              <h2>
                <BarChart3 size={18} /> Content & Data Overview
              </h2>
              <p>Live record counts across every Solarex module</p>
            </div>
          </div>

          <div className="sxa-db-chart-box">
            {loading ? (
              <div className="sxa-db-center">
                <Loader2 size={22} className="sxa-db-spin" /> Loading chart...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={barData}
                  margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(192, 105, 43, 0.12)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#7c583c", fontSize: 12, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#8a6446", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(244, 181, 49, 0.12)" }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid rgba(238, 141, 20, 0.35)",
                      background: "#fffdf8",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#3b1c08",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    radius={[10, 10, 4, 4]}
                    fill="url(#solarexBarGrad)"
                    barSize={38}
                  />
                  <defs>
                    <linearGradient
                      id="solarexBarGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#ee8d14" />
                      <stop offset="100%" stopColor="#9c4210" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="sxa-db-card">
          <div className="sxa-db-card-head">
            <div>
              <h2>
                <PieChartIcon size={18} /> {pieTitle}
              </h2>
              <p>Distribution across active records</p>
            </div>
          </div>

          <div className="sxa-db-chart-box">
            {loading ? (
              <div className="sxa-db-center">
                <Loader2 size={22} className="sxa-db-spin" /> Loading chart...
              </div>
            ) : pieData.length === 0 ? (
              <div className="sxa-db-center sxa-db-muted">
                Add packages or gallery projects to see breakdown.
              </div>
            ) : (
              <div className="sxa-db-pie-wrap">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={4}
                    >
                      {pieData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid rgba(238, 141, 20, 0.3)",
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="sxa-db-legend">
                  {pieData.map((entry, idx) => (
                    <div key={entry.name} className="sxa-db-legend-item">
                      <span
                        className="sxa-db-legend-dot"
                        style={{
                          background: CHART_COLORS[idx % CHART_COLORS.length],
                        }}
                      />
                      <span>{entry.name}</span>
                      <strong>{entry.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RECENT PANELS */}
      <div className="sxa-db-recent-grid">
        {/* Recent Packages */}
        <div className="sxa-db-card">
          <div className="sxa-db-card-head">
            <div>
              <h2>Recent Packages</h2>
              <p>Latest solar packages saved in database</p>
            </div>
            <button
              type="button"
              className="sxa-db-link"
              onClick={() => navigate("/admin/package/manage")}
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          {data.packages.length === 0 ? (
            <div className="sxa-db-empty-sm">No packages added yet.</div>
          ) : (
            <div className="sxa-db-list">
              {data.packages.slice(0, 4).map((pkg) => (
                <div
                  className="sxa-db-list-row"
                  key={pkg._id}
                  onClick={() =>
                    navigate("/admin/package/add", { state: { editItem: pkg } })
                  }
                >
                  <div className="sxa-db-thumb">
                    {pkg.image ? (
                      <img src={getImageUrl(pkg.image)} alt={pkg.packageName} />
                    ) : (
                      <Package size={18} />
                    )}
                  </div>
                  <div className="sxa-db-row-info">
                    <strong>{pkg.packageName}</strong>
                    <small>
                      <Zap size={11} /> {pkg.capacity} kW • {pkg.gridType}
                    </small>
                  </div>
                  <span className="sxa-db-price">{formatInr(pkg.netCost)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Blogs */}
        <div className="sxa-db-card">
          <div className="sxa-db-card-head">
            <div>
              <h2>Recent Blogs</h2>
              <p>Latest published and draft articles</p>
            </div>
            <button
              type="button"
              className="sxa-db-link"
              onClick={() => navigate("/admin/blog/manage")}
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          {data.blogs.length === 0 ? (
            <div className="sxa-db-empty-sm">No blog posts yet.</div>
          ) : (
            <div className="sxa-db-list">
              {data.blogs.slice(0, 4).map((blog) => (
                <div
                  className="sxa-db-list-row"
                  key={blog._id}
                  onClick={() =>
                    navigate("/admin/blog/add", { state: { editItem: blog } })
                  }
                >
                  <div className="sxa-db-thumb">
                    {blog.featuredImage ? (
                      <img
                        src={getImageUrl(blog.featuredImage)}
                        alt={blog.title}
                      />
                    ) : (
                      <FileText size={18} />
                    )}
                  </div>
                  <div className="sxa-db-row-info">
                    <strong>{blog.title}</strong>
                    <small>{blog.category}</small>
                  </div>
                  <span
                    className={`sxa-db-pill ${
                      blog.status === "Published" ? "is-live" : "is-draft"
                    }`}
                  >
                    {blog.status || "Published"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Team */}
        <div className="sxa-db-card">
          <div className="sxa-db-card-head">
            <div>
              <h2>Team Directory</h2>
              <p>Members synced with /our-team</p>
            </div>
            <button
              type="button"
              className="sxa-db-link"
              onClick={() => navigate("/admin/team/manage")}
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          {data.team.length === 0 ? (
            <div className="sxa-db-empty-sm">No team members yet.</div>
          ) : (
            <div className="sxa-db-list">
              {data.team.slice(0, 4).map((member) => (
                <div
                  className="sxa-db-list-row"
                  key={member._id}
                  onClick={() =>
                    navigate("/admin/team/add", {
                      state: { editItem: member },
                    })
                  }
                >
                  <div className="sxa-db-thumb is-round">
                    {member.image ? (
                      <img src={getImageUrl(member.image)} alt={member.name} />
                    ) : (
                      <Users size={16} />
                    )}
                  </div>
                  <div className="sxa-db-row-info">
                    <strong>{member.name}</strong>
                    <small>{member.designation}</small>
                  </div>
                  <span
                    className={`sxa-db-pill ${
                      (member.status || "Published") === "Published"
                        ? "is-live"
                        : "is-draft"
                    }`}
                  >
                    <Globe size={10} /> {member.status || "Published"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Gallery */}
        <div className="sxa-db-card">
          <div className="sxa-db-card-head">
            <div>
              <h2>Recent Gallery</h2>
              <p>Latest uploaded project photos</p>
            </div>
            <button
              type="button"
              className="sxa-db-link"
              onClick={() => navigate("/admin/gallery/manage")}
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          {data.gallery.length === 0 ? (
            <div className="sxa-db-empty-sm">No gallery projects yet.</div>
          ) : (
            <div className="sxa-db-gallery-mini">
              {data.gallery.slice(0, 4).map((item) => {
                const cover =
                  (Array.isArray(item.images) && item.images[0]) || item.image;
                return (
                  <button
                    type="button"
                    key={item._id}
                    className="sxa-db-gal-tile"
                    onClick={() =>
                      navigate("/admin/gallery/add", {
                        state: { editItem: item },
                      })
                    }
                  >
                    <img src={getImageUrl(cover)} alt={item.title} />
                    <div className="sxa-db-gal-cap">
                      <strong>{item.title}</strong>
                      {item.location && (
                        <span>
                          <MapPin size={10} /> {item.location}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RECENT ENQUIRIES */}
      {data.contacts.length > 0 && (
        <div className="sxa-db-card" style={{ marginTop: 18 }}>
          <div className="sxa-db-card-head">
            <div>
              <h2>
                <MessageSquare size={18} /> Recent Website Enquiries
              </h2>
              <p>Latest submissions from the Frontend Contact page</p>
            </div>
          </div>

          <div className="sxa-db-table-wrap">
            <table className="sxa-db-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Subject</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.contacts.slice(0, 5).map((c) => (
                  <tr key={c._id}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td>{c.phone}</td>
                    <td>{c.email}</td>
                    <td>{c.subject}</td>
                    <td>
                      <span className="sxa-db-pill is-live">
                        {c.status || "New"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};

export default Dashboard;
