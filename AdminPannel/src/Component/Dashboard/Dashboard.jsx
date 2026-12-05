
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  IndianRupee, MessageSquare, Sun, Zap, TrendingUp, TrendingDown,
  RefreshCw, Download, Plus, Search, X, Phone, Mail, MapPin,
  Trash2, Check, Package, FileText, Users, Images,
  Settings as SettingsIcon, ChevronLeft, ChevronRight, Leaf,
  Clock, AlertTriangle, ArrowUpRight, Inbox
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";

import "./Dashboard.css";

/* =========================================
   STORAGE
========================================= */

const KEYS = {
  enquiries: "solarex_dash_enquiries",
  tasks: "solarex_dash_tasks",
  profile: "solarex_admin_profile"
};

const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable or full.
  }
};

/* =========================================
   CHART DATA
========================================= */

const BASE_RANGES = {
  "7d": {
    label: "7 days",
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    revenue: [3.2, 4.1, 2.8, 5.4, 4.9, 6.2, 5.1],
    enquiries: [12, 18, 9, 22, 19, 27, 21],
    trend: { revenue: 12.4, enquiries: 8.2, installs: -3.1, capacity: 5.6 }
  },
  "30d": {
    label: "30 days",
    labels: ["1-3", "4-6", "7-9", "10-12", "13-15", "16-18", "19-21", "22-24", "25-27", "28-30"],
    revenue: [9.1, 11.4, 8.6, 13.2, 12.1, 15.7, 14.2, 16.9, 15.1, 18.4],
    enquiries: [34, 41, 30, 52, 47, 58, 51, 63, 55, 68],
    trend: { revenue: 18.9, enquiries: 11.3, installs: 6.4, capacity: 9.2 }
  },
  "90d": {
    label: "90 days",
    labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"],
    revenue: [18, 22, 19, 26, 24, 29, 27, 33, 31, 36, 34, 41],
    enquiries: [88, 96, 84, 110, 102, 121, 115, 132, 126, 141, 135, 152],
    trend: { revenue: 24.1, enquiries: 15.8, installs: 12.7, capacity: 14.3 }
  },
  year: {
    label: "This year",
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    revenue: [42, 38, 55, 61, 58, 49, 44, 52, 63, 71, 78, 66],
    enquiries: [190, 175, 240, 262, 251, 210, 198, 226, 270, 301, 322, 280],
    trend: { revenue: 31.6, enquiries: 19.4, installs: 17.2, capacity: 22.8 }
  }
};

const CATEGORIES = [
  { id: "res", name: "Residential", value: 58, color: "#7a3208" },
  { id: "com", name: "Commercial", value: 27, color: "#c0692b" },
  { id: "ind", name: "Industrial", value: 10, color: "#ee8d14" },
  { id: "agr", name: "Solar pumps", value: 5, color: "#f4b531" }
];

const TOP_PACKAGES = [
  { name: "3 kW Home Starter", sold: 42, price: "₹1.85 L" },
  { name: "5 kW Family Plus", sold: 36, price: "₹2.9 L" },
  { name: "10 kW Commercial", sold: 21, price: "₹5.6 L" },
  { name: "2 kW Compact", sold: 17, price: "₹1.25 L" }
];

const QUICK_ACTIONS = [
  { label: "Add package", icon: Package, to: "/admin/package/add" },
  { label: "Write blog", icon: FileText, to: "/admin/blog/add" },
  { label: "Team", icon: Users, to: "/admin/team-management" },
  { label: "Gallery", icon: Images, to: "/admin/galaxy-management" },
  { label: "Settings", icon: SettingsIcon, to: "/admin/settings" }
];

const STATUSES = ["New", "Contacted", "Quoted", "Closed"];

const SEED_ENQUIRIES = [
  { id: 1, name: "Rajesh Mohanty", phone: "+91 98610 12345", email: "rajesh.m@example.com", city: "Bhubaneswar", type: "Residential", kw: 5, status: "New", date: "2026-12-05", message: "Need a 5 kW rooftop system with subsidy support." },
  { id: 2, name: "Sunita Das", phone: "+91 94370 55512", email: "sunita.das@example.com", city: "Cuttack", type: "Residential", kw: 3, status: "Contacted", date: "2026-12-04", message: "Please call in the evening for site survey." },
  { id: 3, name: "Kalinga Foods Pvt Ltd", phone: "+91 98530 77881", email: "ops@kalingafoods.example", city: "Khordha", type: "Commercial", kw: 25, status: "Quoted", date: "2026-12-04", message: "Factory roof, 25 kW on-grid. Need ROI estimate." },
  { id: 4, name: "Amit Patnaik", phone: "+91 90900 11223", email: "amit.p@example.com", city: "Puri", type: "Residential", kw: 4, status: "New", date: "2026-12-03", message: "Interested in battery backup option." },
  { id: 5, name: "Green Valley School", phone: "+91 99370 44556", email: "admin@gvschool.example", city: "Rourkela", type: "Commercial", kw: 15, status: "Contacted", date: "2026-12-02", message: "Want solar for the school building." },
  { id: 6, name: "Priyanka Sahoo", phone: "+91 78950 33221", email: "priyanka.s@example.com", city: "Bhubaneswar", type: "Residential", kw: 3, status: "Closed", date: "2026-12-01", message: "Installation completed, thank you." },
  { id: 7, name: "Biswal Cold Storage", phone: "+91 97770 88990", email: "contact@biswalcs.example", city: "Balasore", type: "Commercial", kw: 40, status: "Quoted", date: "2026-11-29", message: "Need a large system to cut power bills." }
];

const SEED_TASKS = [
  { id: 1, text: "Call 3 new enquiries", done: false },
  { id: 2, text: "Upload new project photos to Gallery", done: false },
  { id: 3, text: "Review pending site survey reports", done: true }
];

const PAGE_SIZE = 5;

/* =========================================
   HELPERS
========================================= */

const sum = (arr) => arr.reduce((a, b) => a + b, 0);

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short"
  });

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const useCountUp = (target, ms = 800) => {
  const [value, setValue] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    const begin = performance.now();
    const start = from.current;
    let raf;

    const tick = (now) => {
      const progress = Math.min(1, (now - begin) / ms);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = start + (target - start) * eased;

      from.current = next;
      setValue(next);

      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);

  return value;
};

/* =========================================
   SMALL COMPONENTS
========================================= */

const StatCard = ({ icon: Icon, label, value, format, trend, hint, onClick }) => {
  const animated = useCountUp(value);
  const up = trend >= 0;

  return (
    <button type="button" className="sxd-stat" onClick={onClick}>
      <span className="sxd-stat-icon">
        <Icon size={20} />
      </span>

      <span className="sxd-stat-body">
        <span className="sxd-stat-label">{label}</span>
        <strong className="sxd-stat-value">{format(animated)}</strong>
        <span className={`sxd-trend ${up ? "is-up" : "is-down"}`}>
          {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {Math.abs(trend).toFixed(1)}%
          <em>{hint}</em>
        </span>
      </span>

      <ArrowUpRight size={16} className="sxd-stat-go" />
    </button>
  );
};

const Panel = ({ title, sub, action, children, className = "" }) => (
  <section className={`sxd-panel ${className}`}>
    <header className="sxd-panel-head">
      <div>
        <h3>{title}</h3>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </header>
    <div className="sxd-panel-body">{children}</div>
  </section>
);

/* =========================================
   RECHARTS AREA CHART
========================================= */

const ChartTooltip = ({ active, payload, label, metric }) => {
  if (!active || !payload?.length) return null;

  const value = payload[0].value;

  return (
    <div className="sxd-recharts-tooltip">
      <span>{label}</span>
      <strong>
        {metric === "revenue"
          ? `₹${Number(value).toFixed(1)} L`
          : `${Number(value).toLocaleString("en-IN")} enquiries`}
      </strong>
    </div>
  );
};

const AreaChart = ({ labels, values, metric }) => {
  const chartData = labels.map((label, index) => ({
    label,
    value: values[index] ?? 0
  }));

  const isRevenue = metric === "revenue";

  return (
    <div className="sxd-chart sxd-recharts-area">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart
          data={chartData}
          margin={{ top: 12, right: 12, left: -14, bottom: 0 }}
        >
          <defs>
            <linearGradient id="sxdRevenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ee8d14" stopOpacity={0.42} />
              <stop offset="95%" stopColor="#f4b531" stopOpacity={0.02} />
            </linearGradient>

            <linearGradient id="sxdEnquiryGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7a3208" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#c0692b" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="rgba(192, 105, 43, 0.16)"
            strokeDasharray="4 5"
            vertical={false}
          />

          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#a67b55", fontSize: 11, fontWeight: 700 }}
            interval="preserveStartEnd"
            minTickGap={18}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            width={44}
            tick={{ fill: "#a67b55", fontSize: 11, fontWeight: 700 }}
            tickFormatter={(value) =>
              isRevenue ? value.toFixed(0) : Number(value).toLocaleString("en-IN")
            }
          />

          <Tooltip
            content={<ChartTooltip metric={metric} />}
            cursor={{
              stroke: "#c0692b",
              strokeDasharray: "4 4",
              strokeWidth: 1.5
            }}
          />

          <Area
            type="monotone"
            dataKey="value"
            stroke={isRevenue ? "#c0692b" : "#7a3208"}
            strokeWidth={3}
            fill={isRevenue ? "url(#sxdRevenueGradient)" : "url(#sxdEnquiryGradient)"}
            activeDot={{
              r: 6,
              stroke: "#fff",
              strokeWidth: 3,
              fill: isRevenue ? "#c0692b" : "#7a3208"
            }}
            dot={false}
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
};

/* =========================================
   RECHARTS DONUT
========================================= */

const Donut = ({ hidden, onToggle }) => {
  const visible = CATEGORIES.filter((category) => !hidden.includes(category.id));
  const total = sum(visible.map((category) => category.value));

  return (
    <div className="sxd-donut-wrap">
      <div className="sxd-donut sxd-recharts-donut">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="66%"
              outerRadius="88%"
              paddingAngle={3}
              cornerRadius={4}
              stroke="none"
              animationDuration={1000}
              animationEasing="ease-out"
            >
              {visible.map((category) => (
                <Cell key={category.id} fill={category.color} />
              ))}
            </Pie>

            <Tooltip
              formatter={(value, name) => [`${value}%`, name]}
              contentStyle={{
                border: "1px solid rgba(192, 105, 43, 0.18)",
                borderRadius: "12px",
                background: "#fffaf0",
                color: "#6e4a2c",
                boxShadow: "0 10px 24px rgba(60, 25, 6, 0.12)",
                fontSize: "12px",
                fontWeight: 700
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="sxd-donut-center">
          <strong>{total}%</strong>
          <small>of sales</small>
        </div>
      </div>

      <ul className="sxd-legend">
        {CATEGORIES.map((category) => {
          const off = hidden.includes(category.id);

          return (
            <li key={category.id}>
              <button
                type="button"
                className={off ? "is-off" : ""}
                onClick={() => onToggle(category.id)}
                aria-pressed={!off}
              >
                <i style={{ background: category.color }} />
                <span>{category.name}</span>
                <b>{category.value}%</b>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* =========================================
   PAGE
========================================= */

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  city: "",
  type: "Residential",
  kw: ""
};

const Dashboard = () => {
  const navigate = useNavigate();

  const [range, setRange] = useState("30d");
  const [metric, setMetric] = useState("revenue");
  const [data, setData] = useState(BASE_RANGES);
  const [loading, setLoading] = useState(false);
  const [hiddenCats, setHiddenCats] = useState([]);

  const [enquiries, setEnquiries] = useState(() =>
    load(KEYS.enquiries, SEED_ENQUIRIES)
  );

  const [tasks, setTasks] = useState(() =>
    load(KEYS.tasks, SEED_TASKS)
  );

  const [activity, setActivity] = useState([
    { id: 1, text: "Dashboard opened", time: "Just now" }
  ]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [newTask, setNewTask] = useState("");
  const [toast, setToast] = useState(null);

  const name = useMemo(
    () => load(KEYS.profile, {}).firstName || "Admin",
    []
  );

  /* Persist data */
  useEffect(() => save(KEYS.enquiries, enquiries), [enquiries]);
  useEffect(() => save(KEYS.tasks, tasks), [tasks]);

  /* Toast auto-hide */
  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((msg, type = "success") => {
    setToast({ msg, type });
  }, []);

  const log = useCallback((text) => {
    setActivity((list) =>
      [
        { id: Date.now() + Math.random(), text, time: "Just now" },
        ...list
      ].slice(0, 6)
    );
  }, []);

  /* Modal keyboard + scroll handling */
  const modalOpen = selectedId !== null || showAdd;

  useEffect(() => {
    if (!modalOpen) return undefined;

    const onKey = (event) => {
      if (event.key === "Escape") {
        setSelectedId(null);
        setShowAdd(false);
        setConfirmDelete(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [modalOpen]);

  /* Dashboard calculations */
  const current = data[range];
  const revenue = sum(current.revenue);
  const totalEnq = sum(current.enquiries);
  const installs = Math.round(totalEnq * 0.3);
  const capacity = Math.round(installs * 4.2);

  const monthlyKwh = 842 * 120;
  const co2Tonnes = (monthlyKwh * 0.82) / 1000;
  const trees = Math.round((co2Tonnes * 1000) / 21);

  /* Refresh */
  const handleRefresh = () => {
    if (loading) return;

    setLoading(true);

    setTimeout(() => {
      setData((previous) => {
        const selectedRange = previous[range];

        return {
          ...previous,
          [range]: {
            ...selectedRange,
            revenue: selectedRange.revenue.map((value) =>
              +(value * (0.92 + Math.random() * 0.16)).toFixed(1)
            ),
            enquiries: selectedRange.enquiries.map((value) =>
              Math.max(1, Math.round(value * (0.92 + Math.random() * 0.16)))
            )
          }
        };
      });

      setLoading(false);
      log("Dashboard data refreshed");
      notify("Dashboard refreshed");
    }, 900);
  };

  /* Filter and paginate enquiries */
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return enquiries.filter((enquiry) => {
      const matchStatus =
        statusFilter === "All" || enquiry.status === statusFilter;

      const matchText =
        !query ||
        enquiry.name.toLowerCase().includes(query) ||
        enquiry.city.toLowerCase().includes(query) ||
        enquiry.phone.includes(query);

      return matchStatus && matchText;
    });
  }, [enquiries, search, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);

  const rows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const selected =
    enquiries.find((enquiry) => enquiry.id === selectedId) || null;

  const newCount = enquiries.filter(
    (enquiry) => enquiry.status === "New"
  ).length;

  /* Change enquiry status */
  const changeStatus = (id, status) => {
    const target = enquiries.find((enquiry) => enquiry.id === id);

    if (!target || target.status === status) return;

    setEnquiries((list) =>
      list.map((enquiry) =>
        enquiry.id === id ? { ...enquiry, status } : enquiry
      )
    );

    log(`${target.name} moved to ${status}`);
    notify(`Status changed to ${status}`);
  };

  /* Delete enquiry */
  const deleteEnquiry = (id) => {
    const target = enquiries.find((enquiry) => enquiry.id === id);

    setEnquiries((list) =>
      list.filter((enquiry) => enquiry.id !== id)
    );

    setSelectedId(null);
    setConfirmDelete(false);

    if (target) log(`Enquiry from ${target.name} deleted`);

    notify("Enquiry deleted", "info");
  };

  /* Export CSV */
  const exportCsv = () => {
    if (!filtered.length) {
      return notify("Nothing to export", "error");
    }

    const headers = [
      "Name", "Phone", "Email", "City",
      "Type", "Size (kW)", "Status", "Date"
    ];

    const escapeCsv = (value) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const lines = filtered.map((enquiry) =>
      [
        enquiry.name,
        enquiry.phone,
        enquiry.email,
        enquiry.city,
        enquiry.type,
        enquiry.kw,
        enquiry.status,
        enquiry.date
      ].map(escapeCsv).join(",")
    );

    const blob = new Blob(
      [[headers.join(","), ...lines].join("\n")],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "solarex-enquiries.csv";
    anchor.click();

    URL.revokeObjectURL(url);

    log("Enquiries exported to CSV");
    notify(`${filtered.length} enquiries exported`);
  };

  /* Add enquiry */
  const openAdd = () => {
    setForm(emptyForm);
    setFormErrors({});
    setShowAdd(true);
  };

  const submitAdd = (event) => {
    event.preventDefault();

    const errors = {};

    if (!form.name.trim()) errors.name = "Name is required";

    if (!/^[+()\d\s-]{8,16}$/.test(form.phone)) {
      errors.phone = "Enter a valid phone";
    }

    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) {
      errors.email = "Enter a valid email";
    }

    if (!form.city.trim()) errors.city = "City is required";

    if (!form.kw || Number(form.kw) <= 0) {
      errors.kw = "Enter system size";
    }

    setFormErrors(errors);

    if (Object.keys(errors).length) return;

    const item = {
      id: Date.now(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || "not provided",
      city: form.city.trim(),
      type: form.type,
      kw: Number(form.kw),
      status: "New",
      date: new Date().toISOString().slice(0, 10),
      message: "Added manually from dashboard."
    };

    setEnquiries((list) => [item, ...list]);
    setShowAdd(false);
    setPage(1);

    log(`New enquiry added: ${item.name}`);
    notify("Enquiry added");
  };

  const setField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));

    if (formErrors[key]) {
      setFormErrors((previous) => ({
        ...previous,
        [key]: ""
      }));
    }
  };

  /* Tasks */
  const addTask = (event) => {
    event.preventDefault();

    const text = newTask.trim();

    if (!text) {
      return notify("Type a task first", "error");
    }

    setTasks((list) => [
      { id: Date.now(), text, done: false },
      ...list
    ]);

    setNewTask("");
    log(`Task added: ${text}`);
  };

  const toggleTask = (id) => {
    setTasks((list) =>
      list.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const removeTask = (id) => {
    setTasks((list) =>
      list.filter((task) => task.id !== id)
    );
  };

  /* Category filter */
  const toggleCat = (id) => {
    setHiddenCats((list) => {
      if (list.includes(id)) {
        return list.filter((item) => item !== id);
      }

      if (list.length >= CATEGORIES.length - 1) {
        notify("Keep at least one category visible", "info");
        return list;
      }

      return [...list, id];
    });
  };

  const maxSold = Math.max(...TOP_PACKAGES.map((item) => item.sold));
  const pendingTasks = tasks.filter((task) => !task.done).length;

  return (
    <div className={`sxd-page ${loading ? "is-loading" : ""}`}>

      {/* HEADER */}
      <div className="sxd-head">
        <div>
          <h1 className="sxd-title">
            {greeting()}, {name}
          </h1>

          <p className="sxd-sub">
            {newCount > 0
              ? `You have ${newCount} new enquir${newCount === 1 ? "y" : "ies"} waiting for a reply.`
              : "All enquiries are handled. Great work!"}
          </p>
        </div>

        <div className="sxd-head-actions">
          <button
            type="button"
            className="sxd-btn sxd-btn-ghost"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "sxd-spin" : ""}
            />
            <span>{loading ? "Refreshing" : "Refresh"}</span>
          </button>

          <button
            type="button"
            className="sxd-btn sxd-btn-primary"
            onClick={() => navigate("/admin/package/add")}
          >
            <Plus size={16} />
            <span>Add package</span>
          </button>
        </div>
      </div>

      {/* DATE RANGE */}
      <div className="sxd-range" role="tablist" aria-label="Date range">
        {Object.entries(data).map(([key, item]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={range === key}
            className={range === key ? "is-active" : ""}
            onClick={() => setRange(key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* STATS */}
      <div className="sxd-stats">
        <StatCard
          icon={IndianRupee}
          label="Revenue"
          value={revenue}
          format={(value) => `₹${value.toFixed(1)} L`}
          trend={current.trend.revenue}
          hint=" vs last"
          onClick={() => setMetric("revenue")}
        />

        <StatCard
          icon={MessageSquare}
          label="Enquiries"
          value={totalEnq}
          format={(value) => Math.round(value).toLocaleString("en-IN")}
          trend={current.trend.enquiries}
          hint=" vs last"
          onClick={() => setMetric("enquiries")}
        />

        <StatCard
          icon={Sun}
          label="Installations"
          value={installs}
          format={(value) => Math.round(value).toLocaleString("en-IN")}
          trend={current.trend.installs}
          hint=" vs last"
          onClick={() => navigate("/admin/package/manage")}
        />

        <StatCard
          icon={Zap}
          label="Capacity added"
          value={capacity}
          format={(value) => `${Math.round(value).toLocaleString("en-IN")} kW`}
          trend={current.trend.capacity}
          hint=" vs last"
          onClick={() => navigate("/admin/galaxy-management")}
        />
      </div>

      {/* RECHARTS + CATEGORY DONUT */}
      <div className="sxd-row sxd-row-chart">
        <Panel
          title={metric === "revenue" ? "Revenue overview" : "Enquiries overview"}
          sub={`Last ${current.label.toLowerCase()}${metric === "revenue" ? ", in lakhs (₹)" : ""}`}
          action={
            <div className="sxd-seg" role="tablist" aria-label="Chart metric">
              <button
                type="button"
                className={metric === "revenue" ? "is-active" : ""}
                onClick={() => setMetric("revenue")}
              >
                Revenue
              </button>

              <button
                type="button"
                className={metric === "enquiries" ? "is-active" : ""}
                onClick={() => setMetric("enquiries")}
              >
                Enquiries
              </button>
            </div>
          }
        >
          <AreaChart
            key={`${range}-${metric}`}
            labels={current.labels}
            values={
              metric === "revenue"
                ? current.revenue
                : current.enquiries
            }
            metric={metric}
          />
        </Panel>

        <Panel
          title="Sales by category"
          sub="Tap a name to show or hide it"
        >
          <Donut
            hidden={hiddenCats}
            onToggle={toggleCat}
          />
        </Panel>
      </div>

      {/* ENQUIRIES + SIDE */}
      <div className="sxd-row sxd-row-main">
        <Panel
          title="Recent enquiries"
          sub={`${filtered.length} result${filtered.length === 1 ? "" : "s"}`}
          className="sxd-enq"
          action={
            <div className="sxd-panel-actions">
              <button
                type="button"
                className="sxd-btn sxd-btn-ghost sxd-btn-sm"
                onClick={exportCsv}
              >
                <Download size={14} />
                <span>Export</span>
              </button>

              <button
                type="button"
                className="sxd-btn sxd-btn-primary sxd-btn-sm"
                onClick={openAdd}
              >
                <Plus size={14} />
                <span>New</span>
              </button>
            </div>
          }
        >
          <div className="sxd-filters">
            <label className="sxd-search">
              <Search size={16} />

              <input
                type="search"
                placeholder="Search name, city or phone"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </label>

            <div className="sxd-chips">
              {["All", ...STATUSES].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={statusFilter === status ? "is-active" : ""}
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {rows.length === 0 ? (
            <div className="sxd-empty">
              <Inbox size={34} />
              <strong>No enquiries found</strong>
              <span>Try another search or filter.</span>
            </div>
          ) : (
            <div className="sxd-table-wrap">
              <table className="sxd-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>City</th>
                    <th>Type</th>
                    <th>Size</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((enquiry) => (
                    <tr
                      key={enquiry.id}
                      onClick={() => setSelectedId(enquiry.id)}
                    >
                      <td data-label="Customer">
                        <span className="sxd-user">
                          <i>{enquiry.name[0]}</i>
                          <span>
                            <b>{enquiry.name}</b>
                            <small>{enquiry.phone}</small>
                          </span>
                        </span>
                      </td>

                      <td data-label="City">{enquiry.city}</td>
                      <td data-label="Type">{enquiry.type}</td>
                      <td data-label="Size">{enquiry.kw} kW</td>
                      <td data-label="Date">{formatDate(enquiry.date)}</td>

                      <td data-label="Status">
                        <span className={`sxd-status s-${enquiry.status.toLowerCase()}`}>
                          {enquiry.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {filtered.length > PAGE_SIZE && (
            <div className="sxd-pager">
              <span>
                Page {safePage} of {pageCount}
              </span>

              <div>
                <button
                  type="button"
                  onClick={() => setPage(safePage - 1)}
                  disabled={safePage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => setPage(safePage + 1)}
                  disabled={safePage === pageCount}
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </Panel>

        <div className="sxd-side">
          <Panel title="Quick actions">
            <div className="sxd-quick">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;

                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => navigate(action.to)}
                  >
                    <span><Icon size={18} /></span>
                    {action.label}
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="Green impact" sub="This month, all installations">
            <div className="sxd-impact">
              <div>
                <Zap size={18} />
                <strong>{(monthlyKwh / 1000).toFixed(1)} MWh</strong>
                <small>Energy generated</small>
              </div>

              <div>
                <Leaf size={18} />
                <strong>{co2Tonnes.toFixed(1)} t</strong>
                <small>CO₂ avoided</small>
              </div>

              <div>
                <Sun size={18} />
                <strong>{trees.toLocaleString("en-IN")}</strong>
                <small>Trees equivalent</small>
              </div>
            </div>
          </Panel>
        </div>
      </div>

      {/* BOTTOM ROW */}
      <div className="sxd-row sxd-row-bottom">
        <Panel
          title="Top packages"
          action={
            <button
              type="button"
              className="sxd-link"
              onClick={() => navigate("/admin/package/manage")}
            >
              View all
            </button>
          }
        >
          <ul className="sxd-top">
            {TOP_PACKAGES.map((item) => (
              <li key={item.name}>
                <button
                  type="button"
                  onClick={() => navigate("/admin/package/manage")}
                >
                  <span className="sxd-top-line">
                    <b>{item.name}</b>
                    <em>{item.sold} sold</em>
                  </span>

                  <span className="sxd-bar">
                    <i style={{ width: `${(item.sold / maxSold) * 100}%` }} />
                  </span>

                  <small>{item.price}</small>
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="My tasks" sub={`${pendingTasks} pending`}>
          <form className="sxd-task-form" onSubmit={addTask}>
            <input
              value={newTask}
              onChange={(event) => setNewTask(event.target.value)}
              placeholder="Add a task"
              maxLength={80}
            />

            <button type="submit" aria-label="Add task">
              <Plus size={18} />
            </button>
          </form>

          <ul className="sxd-tasks">
            {tasks.length === 0 && (
              <li className="sxd-muted">No tasks. Enjoy the sunshine.</li>
            )}

            {tasks.map((task) => (
              <li key={task.id} className={task.done ? "is-done" : ""}>
                <button
                  type="button"
                  className="sxd-check"
                  onClick={() => toggleTask(task.id)}
                  aria-label={task.done ? "Mark as pending" : "Mark as done"}
                  aria-pressed={task.done}
                >
                  {task.done && <Check size={13} />}
                </button>

                <span>{task.text}</span>

                <button
                  type="button"
                  className="sxd-x"
                  onClick={() => removeTask(task.id)}
                  aria-label="Delete task"
                >
                  <X size={15} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Recent activity">
          <ul className="sxd-activity">
            {activity.map((item) => (
              <li key={item.id}>
                <i />
                <span>
                  {item.text}
                  <small>
                    <Clock size={11} />
                    {item.time}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* ENQUIRY DETAIL MODAL */}
      {selected && (
        <div
          className="sxd-modal-wrap"
          onClick={() => {
            setSelectedId(null);
            setConfirmDelete(false);
          }}
        >
          <div
            className="sxd-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="sxd-modal-x"
              onClick={() => {
                setSelectedId(null);
                setConfirmDelete(false);
              }}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="sxd-modal-top">
              <span className="sxd-avatar">{selected.name[0]}</span>
              <div>
                <h3>{selected.name}</h3>
                <span className={`sxd-status s-${selected.status.toLowerCase()}`}>
                  {selected.status}
                </span>
              </div>
            </div>

            <ul className="sxd-info">
              <li>
                <Phone size={15} />
                <a href={`tel:${selected.phone.replace(/\s/g, "")}`}>
                  {selected.phone}
                </a>
              </li>

              <li>
                <Mail size={15} />
                <a href={`mailto:${selected.email}`}>
                  {selected.email}
                </a>
              </li>

              <li><MapPin size={15} /> {selected.city}</li>

              <li>
                <Zap size={15} />
                {selected.kw} kW, {selected.type}
              </li>
            </ul>

            <p className="sxd-message">{selected.message}</p>

            <div className="sxd-field">
              <span>Change status</span>

              <div className="sxd-chips sxd-chips-wrap">
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={selected.status === status ? "is-active" : ""}
                    onClick={() => changeStatus(selected.id, status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {confirmDelete ? (
              <div className="sxd-confirm">
                <span>
                  <AlertTriangle size={16} />
                  Delete this enquiry?
                </span>

                <div>
                  <button
                    type="button"
                    className="sxd-btn sxd-btn-ghost sxd-btn-sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="sxd-btn sxd-btn-danger sxd-btn-sm"
                    onClick={() => deleteEnquiry(selected.id)}
                  >
                    Yes, delete
                  </button>
                </div>
              </div>
            ) : (
              <div className="sxd-modal-actions">
                <a
                  className="sxd-btn sxd-btn-primary"
                  href={`tel:${selected.phone.replace(/\s/g, "")}`}
                >
                  <Phone size={15} /> Call
                </a>

                <button
                  type="button"
                  className="sxd-btn sxd-btn-danger-ghost"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADD ENQUIRY MODAL */}
      {showAdd && (
        <div
          className="sxd-modal-wrap"
          onClick={() => setShowAdd(false)}
        >
          <form
            className="sxd-modal"
            role="dialog"
            aria-modal="true"
            onSubmit={submitAdd}
            noValidate
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="sxd-modal-x"
              onClick={() => setShowAdd(false)}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <h3 className="sxd-modal-title">New enquiry</h3>

            <div className="sxd-form">
              <label>
                <span>Customer name</span>
                <input
                  className={formErrors.name ? "has-error" : ""}
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                />
                {formErrors.name && <em>{formErrors.name}</em>}
              </label>

              <label>
                <span>Phone</span>
                <input
                  type="tel"
                  className={formErrors.phone ? "has-error" : ""}
                  value={form.phone}
                  onChange={(event) => setField("phone", event.target.value)}
                />
                {formErrors.phone && <em>{formErrors.phone}</em>}
              </label>

              <label>
                <span>Email (optional)</span>
                <input
                  type="email"
                  className={formErrors.email ? "has-error" : ""}
                  value={form.email}
                  onChange={(event) => setField("email", event.target.value)}
                />
                {formErrors.email && <em>{formErrors.email}</em>}
              </label>

              <label>
                <span>City</span>
                <input
                  className={formErrors.city ? "has-error" : ""}
                  value={form.city}
                  onChange={(event) => setField("city", event.target.value)}
                />
                {formErrors.city && <em>{formErrors.city}</em>}
              </label>

              <label>
                <span>Type</span>
                <select
                  value={form.type}
                  onChange={(event) => setField("type", event.target.value)}
                >
                  <option>Residential</option>
                  <option>Commercial</option>
                  <option>Industrial</option>
                </select>
              </label>

              <label>
                <span>System size (kW)</span>
                <input
                  type="number"
                  min="1"
                  inputMode="decimal"
                  className={formErrors.kw ? "has-error" : ""}
                  value={form.kw}
                  onChange={(event) => setField("kw", event.target.value)}
                />
                {formErrors.kw && <em>{formErrors.kw}</em>}
              </label>
            </div>

            <div className="sxd-modal-actions">
              <button
                type="button"
                className="sxd-btn sxd-btn-ghost"
                onClick={() => setShowAdd(false)}
              >
                Cancel
              </button>

              <button type="submit" className="sxd-btn sxd-btn-primary">
                <Plus size={15} /> Add enquiry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className={`sxd-toast is-${toast.type}`} role="status">
          {toast.msg}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
