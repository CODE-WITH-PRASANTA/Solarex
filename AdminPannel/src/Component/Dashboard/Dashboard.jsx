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
  ShoppingBag,
  ShoppingCart,
  IndianRupee,
  FileText,
  Tag,
  Users,
  UserCheck,
  Images,
  MessageSquare,
  MessageSquareQuote,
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
import { resolveMediaUrl } from "../../utils/resolveMediaUrl";
import "./Dashboard.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const getImageUrl = (img) => resolveMediaUrl(img);

const formatInr = (val) => {
  const num = Number(val);
  if (val === undefined || val === null || val === "" || Number.isNaN(num)) return "₹0";
  return `₹${num.toLocaleString("en-IN")}`;
};

const CHART_COLORS = ["#c0692b", "#ee8d14", "#f4b531", "#7a3208", "#16a34a", "#3b5bdb"];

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
    products: [],
    orders: [],
    users: [],
    testimonials: [],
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
        { key: "products", url: `${API_BASE}/api/products` },
        { key: "orders", url: `${API_BASE}/api/orders?paymentStatus=Paid` },
        { key: "users", url: `${API_BASE}/api/users` },
        { key: "testimonials", url: `${API_BASE}/api/testimonials` },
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
    const totalRevenue = data.orders.reduce(
      (sum, o) => sum + Number(o.totalAmount || 0),
      0
    );
    const activeProducts = data.products.filter(
      (p) => (p.status || "Active") === "Active"
    ).length;
    const activeUsers = data.users.filter(
      (u) => (u.status || "Active") === "Active"
    ).length;
    const publishedTestimonials = data.testimonials.filter(
      (t) => t.status === "Published"
    ).length;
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
    const totalGalleryPhotos = data.gallery.reduce((sum, g) => {
      if (Array.isArray(g.images) && g.images.length > 0) return sum + g.images.length;
      return sum + (g.image ? 1 : 0);
    }, 0);
    const newContacts = data.contacts.filter(
      (c) => (c.status || "New") === "New"
    ).length;

    return {
      totalRevenue,
      activeProducts,
      activeUsers,
      publishedTestimonials,
      activePackages,
      publishedBlogs,
      activeCategories,
      publishedTeam,
      totalGalleryPhotos,
      newContacts,
    };
  }, [data]);

  const barData = useMemo(
    () => [
      { name: "Products", count: data.products.length },
      { name: "Orders", count: data.orders.length },
      { name: "Users", count: data.users.length },
      { name: "Packages", count: data.packages.length },
      { name: "Blogs", count: data.blogs.length },
      { name: "Enquiries", count: data.contacts.length },
      { name: "Gallery", count: data.gallery.length },
      { name: "Team", count: data.team.length },
    ],
    [data]
  );

  const pieData = useMemo(() => {
    const prodCounts = {};
    data.products.forEach((p) => {
      const k = p.category || "Other";
      prodCounts[k] = (prodCounts[k] || 0) + 1;
    });
    const prodEntries = Object.entries(prodCounts).map(([name, value]) => ({
      name,
      value,
    }));
    if (prodEntries.length > 0) return prodEntries;

    const pkgCounts = {};
    data.packages.forEach((p) => {
      const k = p.gridType || "Other";
      pkgCounts[k] = (pkgCounts[k] || 0) + 1;
    });
    return Object.entries(pkgCounts).map(([name, value]) => ({ name, value }));
  }, [data]);

  const pieTitle =
    data.products.length > 0
      ? "Products by Category"
      : "Packages by Grid Type";

  const kpis = [
    {
      label: "Total Revenue",
      value: formatInr(metrics.totalRevenue),
      sub: `${data.orders.length} paid orders`,
      icon: IndianRupee,
      tone: "is-emerald",
      to: "/admin/orders",
    },
    {
      label: "Paid Orders",
      value: data.orders.length,
      sub: "Razorpay verified",
      icon: ShoppingBag,
      tone: "is-copper",
      to: "/admin/orders",
    },
    {
      label: "Products",
      value: data.products.length,
      sub: `${metrics.activeProducts} active`,
      icon: ShoppingCart,
      tone: "is-gold",
      to: "/admin/product/manage",
    },
    {
      label: "Registered Users",
      value: data.users.length,
      sub: `${metrics.activeUsers} active`,
      icon: UserCheck,
      tone: "is-amber",
      to: "/admin/users",
    },
    {
      label: "Enquiries",
      value: data.contacts.length,
      sub: `${metrics.newContacts} new`,
      icon: MessageSquare,
      tone: "is-burnt",
      to: "/admin/enquiries",
    },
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
      label: "Testimonials",
      value: data.testimonials.length,
      sub: `${metrics.publishedTestimonials} published`,
      icon: MessageSquareQuote,
      tone: "is-slate",
      to: "/admin/testimonials",
    },
    {
      label: "Gallery Projects",
      value: data.gallery.length,
      sub: `${metrics.totalGalleryPhotos} photos`,
      icon: Images,
      tone: "is-amber",
      to: "/admin/gallery/manage",
    },
    {
      label: "Team Members",
      value: data.team.length,
      sub: `${metrics.publishedTeam} live`,
      icon: Users,
      tone: "is-emerald",
      to: "/admin/team/manage",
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
            Live command center synced from MongoDB &amp; Cloudflare R2 across
            orders, revenue, products, users, enquiries, packages, blogs, and media.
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
            onClick={() => navigate("/admin/product/add")}
          >
            <Plus size={16} /> Add Product
          </button>
        </div>
      </header>

      {/* QUICK SHORTCUT STRIP */}
      <div className="sxa-db-shortcuts">
        <button type="button" onClick={() => navigate("/admin/product/add")}>
          <ShoppingCart size={15} /> Add Product
        </button>
        <button type="button" onClick={() => navigate("/admin/orders")}>
          <ShoppingBag size={15} /> Orders
        </button>
        <button type="button" onClick={() => navigate("/admin/users")}>
          <UserCheck size={15} /> Users
        </button>
        <button type="button" onClick={() => navigate("/admin/enquiries")}>
          <MessageSquare size={15} /> Enquiries
        </button>
        <button type="button" onClick={() => navigate("/admin/package/add")}>
          <Package size={15} /> New Package
        </button>
        <button type="button" onClick={() => navigate("/admin/blog/add")}>
          <FileText size={15} /> Write Blog
        </button>
        <button type="button" onClick={() => navigate("/admin/gallery/add")}>
          <Images size={15} /> Upload Gallery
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
                <BarChart3 size={18} /> Platform Activity Overview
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
                    barSize={32}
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
              <p>Distribution across active catalogue records</p>
            </div>
          </div>

          <div className="sxa-db-chart-box">
            {loading ? (
              <div className="sxa-db-center">
                <Loader2 size={22} className="sxa-db-spin" /> Loading chart...
              </div>
            ) : pieData.length === 0 ? (
              <div className="sxa-db-center sxa-db-muted">
                Add products or packages to see breakdown.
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
        {/* Recent Products */}
        <div className="sxa-db-card">
          <div className="sxa-db-card-head">
            <div>
              <h2>Recent Products</h2>
              <p>Latest items stored in Cloudflare R2</p>
            </div>
            <button
              type="button"
              className="sxa-db-link"
              onClick={() => navigate("/admin/product/manage")}
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          {data.products.length === 0 ? (
            <div className="sxa-db-empty-sm">No products added yet.</div>
          ) : (
            <div className="sxa-db-list">
              {data.products.slice(0, 4).map((prod) => {
                const cover = Array.isArray(prod.photos) && prod.photos[0];
                const selling =
                  Number(prod.finalPrice) > 0
                    ? Number(prod.finalPrice)
                    : Math.round(
                        (Number(prod.price) || 0) -
                          ((Number(prod.price) || 0) * (Number(prod.discountPercentage) || 0)) / 100
                      );
                return (
                  <div
                    className="sxa-db-list-row"
                    key={prod._id}
                    onClick={() =>
                      navigate("/admin/product/add", {
                        state: { editProduct: prod },
                      })
                    }
                  >
                    <div className="sxa-db-thumb">
                      {cover ? (
                        <img src={getImageUrl(cover)} alt={prod.title} />
                      ) : (
                        <ShoppingCart size={18} />
                      )}
                    </div>
                    <div className="sxa-db-row-info">
                      <strong>{prod.title}</strong>
                      <small>
                        <Tag size={11} /> {prod.category} • {prod.type}
                      </small>
                    </div>
                    <span className="sxa-db-price">{formatInr(selling)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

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

      {/* RECENT PAID ORDERS */}
      {data.orders.length > 0 && (
        <div className="sxa-db-card" style={{ marginTop: 18 }}>
          <div className="sxa-db-card-head">
            <div>
              <h2>
                <ShoppingBag size={18} /> Recent Paid Orders
              </h2>
              <p>Orders with verified successful Razorpay payments</p>
            </div>
            <button
              type="button"
              className="sxa-db-link"
              onClick={() => navigate("/admin/orders")}
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="sxa-db-table-wrap">
            <table className="sxa-db-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.orders.slice(0, 5).map((order) => (
                  <tr key={order._id}>
                    <td>
                      <strong>{order.orderNumber}</strong>
                    </td>
                    <td>{order.user?.name || order.shippingAddress?.fullName || "—"}</td>
                    <td>{order.items?.length || 0} item(s)</td>
                    <td>
                      <strong>{formatInr(order.totalAmount)}</strong>
                    </td>
                    <td>
                      <span className="sxa-db-pill is-live">
                        {order.orderStatus || "Confirmed"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RECENT ENQUIRIES */}
      {data.contacts.length > 0 && (
        <div className="sxa-db-card" style={{ marginTop: 18 }}>
          <div className="sxa-db-card-head">
            <div>
              <h2>
                <MessageSquare size={18} /> Recent Website Enquiries
              </h2>
              <p>Latest submissions from the Contact page &amp; popup</p>
            </div>
            <button
              type="button"
              className="sxa-db-link"
              onClick={() => navigate("/admin/enquiries")}
            >
              View all <ArrowUpRight size={14} />
            </button>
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
