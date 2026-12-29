import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FileText,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  CalendarDays,
  UserRound,
  Globe,
  EyeOff,
  Tag,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import "../Addblog/BlogAdmin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const BLOG_API = `${API_BASE}/api/blogs`;

const getImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
    return img;
  }
  return `${API_BASE}${img}`;
};

const ManageBlog = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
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

  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(BLOG_API);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to load blogs");
      setBlogs(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast("error", err.message || "Unable to connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const categories = useMemo(() => {
    const set = new Set(blogs.map((b) => b.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      const matchCat = activeCategory === "All" || b.category === activeCategory;
      const matchQ =
        !q ||
        `${b.title} ${b.category} ${b.author} ${b.tags}`
          .toLowerCase()
          .includes(q);
      return matchCat && matchQ;
    });
  }, [blogs, search, activeCategory]);

  const stats = useMemo(() => {
    const total = blogs.length;
    const published = blogs.filter(
      (b) => (b.status || "Published") === "Published"
    ).length;
    return {
      total,
      published,
      drafts: total - published,
      categories: Math.max(0, categories.length - 1),
    };
  }, [blogs, categories]);

  const handleEdit = (blog) => {
    navigate("/admin/blog/add", { state: { editItem: blog } });
  };

  const handleToggle = async (blog) => {
    const current = blog.status || "Published";
    const next = current === "Published" ? "Draft" : "Published";
    try {
      setTogglingId(blog._id);
      const res = await fetch(`${BLOG_API}/${blog._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      setBlogs((prev) =>
        prev.map((b) => (b._id === blog._id ? result.data : b))
      );
      showToast(
        "success",
        next === "Published"
          ? `"${blog.title}" published`
          : `"${blog.title}" moved to Draft`
      );
    } catch (err) {
      showToast("error", err.message || "Could not update status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (blog) => {
    if (!window.confirm(`Delete blog "${blog.title}"?`)) return;
    try {
      const res = await fetch(`${BLOG_API}/${blog._id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete blog");
      setBlogs((prev) => prev.filter((b) => b._id !== blog._id));
      showToast("success", `"${blog.title}" deleted`);
    } catch (err) {
      showToast("error", err.message || "Failed to delete blog");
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
            <FileText size={13} /> BLOG MANAGEMENT
          </span>
          <h1>Manage Blogs</h1>
          <p>
            Review articles, toggle live visibility, or click Edit to open any
            post in Add Blog.
          </p>
        </div>

        <div className="sxa-bl-hero-actions">
          <button
            type="button"
            className="sxa-bl-refresh"
            onClick={fetchBlogs}
            disabled={loading}
            title="Refresh blogs"
          >
            <RefreshCw size={16} className={loading ? "sxa-bl-spin" : ""} />
          </button>
          <button
            type="button"
            className="sxa-bl-btn-primary"
            onClick={() => navigate("/admin/blog/add")}
          >
            <Plus size={16} /> Add Blog
          </button>
        </div>
      </header>

      <div className="sxa-bl-stats">
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon">
            <FileText size={20} />
          </div>
          <div>
            <span>Total Blogs</span>
            <h2>{stats.total}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-green">
            <Globe size={20} />
          </div>
          <div>
            <span>Published</span>
            <h2>{stats.published}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-slate">
            <EyeOff size={20} />
          </div>
          <div>
            <span>Drafts</span>
            <h2>{stats.drafts}</h2>
          </div>
        </div>
        <div className="sxa-bl-stat">
          <div className="sxa-bl-stat-icon is-copper">
            <Tag size={20} />
          </div>
          <div>
            <span>Categories</span>
            <h2>{stats.categories}</h2>
          </div>
        </div>
      </div>

      <div className="sxa-bl-card">
        <div className="sxa-bl-list-head">
          <div>
            <h2>All Articles</h2>
            <p>
              Showing {filtered.length} of {blogs.length}{" "}
              {blogs.length === 1 ? "article" : "articles"}
            </p>
          </div>
          <div className="sxa-bl-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search title, category, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {categories.length > 1 && (
          <div className="sxa-bl-chips">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`sxa-bl-chip ${
                  activeCategory === cat ? "is-active" : ""
                }`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="sxa-bl-center">
            <Loader2 size={22} className="sxa-bl-spin" /> Loading blogs...
          </div>
        ) : filtered.length === 0 ? (
          <div className="sxa-bl-empty">
            <FileText size={36} />
            <h3>{blogs.length === 0 ? "No blogs created yet" : "No matching blogs"}</h3>
            <p>
              {blogs.length === 0
                ? "Click Add Blog to publish your first article."
                : "Try another search or category filter."}
            </p>
            {blogs.length === 0 && (
              <button
                type="button"
                className="sxa-bl-btn-primary"
                onClick={() => navigate("/admin/blog/add")}
              >
                <Plus size={16} /> Create First Blog
              </button>
            )}
          </div>
        ) : (
          <div className="sxa-bl-blog-grid">
            {filtered.map((blog) => {
              const isPublished = (blog.status || "Published") === "Published";
              const isToggling = togglingId === blog._id;

              return (
                <article
                  className={`sxa-bl-post ${!isPublished ? "is-draft" : ""}`}
                  key={blog._id}
                >
                  <div className="sxa-bl-post-media">
                    {blog.featuredImage ? (
                      <img
                        src={getImageUrl(blog.featuredImage)}
                        alt={blog.title}
                        loading="lazy"
                      />
                    ) : (
                      <FileText size={34} />
                    )}
                    <span className="sxa-bl-post-cat">{blog.category}</span>
                  </div>

                  <div className="sxa-bl-post-body">
                    <h3>{blog.title}</h3>
                    <div className="sxa-bl-post-meta">
                      <span>
                        <UserRound size={12} /> {blog.author || "Solarex Team"}
                      </span>
                      {blog.publishDate && (
                        <span>
                          <CalendarDays size={12} /> {blog.publishDate}
                        </span>
                      )}
                    </div>
                    <p>{blog.shortDescription || blog.content}</p>

                    <div className="sxa-bl-post-foot">
                      <div className="sxa-bl-toggle-wrap">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isPublished}
                          disabled={isToggling}
                          className={`sxa-bl-switch ${isPublished ? "is-on" : ""}`}
                          onClick={() => handleToggle(blog)}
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
                        <button type="button" onClick={() => handleEdit(blog)}>
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          className="is-danger"
                          title="Delete"
                          onClick={() => handleDelete(blog)}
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

export default ManageBlog;
