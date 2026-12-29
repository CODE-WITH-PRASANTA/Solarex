import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  CalendarDays,
  UserRound,
  ArrowRight,
  BookOpen,
  Sun,
  Tag,
  X,
} from "lucide-react";
import "./BlogMain.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const BLOG_API = `${API_BASE}/api/blogs?published=true`;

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

const stripHtml = (html = "") =>
  html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const BlogMain = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(BLOG_API);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to load articles");
      setBlogs(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const categories = useMemo(() => {
    const set = new Set(blogs.map((b) => b.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((blog) => {
      const matchCat =
        activeCategory === "All" || blog.category === activeCategory;
      const matchQ =
        !q ||
        `${blog.title} ${blog.category} ${blog.author} ${blog.tags} ${blog.shortDescription}`
          .toLowerCase()
          .includes(q);
      return matchCat && matchQ;
    });
  }, [blogs, search, activeCategory]);

  return (
    <section className="sxf-blog-page">
      <div className="sxf-blog-container">
        {/* Heading */}
        <header className="sxf-blog-head">
          <span className="sxf-blog-eyebrow">
            <Sun size={14} /> SOLAREX INSIGHTS & GUIDES
          </span>
          <h1>
            Solar Energy <span>Knowledge Hub</span>
          </h1>
          <p>
            Expert guides, government subsidy updates, installation tips, and
            clean energy stories curated by the Solarex team.
          </p>
        </header>

        {/* Controls */}
        <div className="sxf-blog-controls">
          <div className="sxf-blog-cats">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`sxf-blog-chip ${
                  activeCategory === cat ? "is-active" : ""
                }`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="sxf-blog-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search articles, topics, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="sxf-blog-grid">
            {[1, 2, 3].map((n) => (
              <div className="sxf-blog-skeleton" key={n}>
                <div className="sxf-blog-sk-img" />
                <div className="sxf-blog-sk-body">
                  <div className="sxf-blog-sk-line is-lg" />
                  <div className="sxf-blog-sk-line is-md" />
                  <div className="sxf-blog-sk-line is-sm" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="sxf-blog-state">
            <h3>Could not load articles</h3>
            <p>{error}</p>
            <button type="button" onClick={fetchBlogs}>
              Try Again
            </button>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="sxf-blog-state">
            <BookOpen size={38} />
            <h3>
              {blogs.length === 0
                ? "New articles coming soon"
                : "No matching articles found"}
            </h3>
            <p>
              {blogs.length === 0
                ? "Published blog posts from the Admin Panel will appear here automatically."
                : "Try clearing your search or selecting another category."}
            </p>
          </div>
        ) : (
          <div className="sxf-blog-grid">
            {filteredBlogs.map((blog) => {
              const targetUrl = `/blog/${encodeURIComponent(
                blog.slug || blog._id
              )}`;
              const excerpt =
                blog.shortDescription || stripHtml(blog.content).slice(0, 140);
              const tagList = blog.tags
                ? blog.tags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .slice(0, 3)
                : [];

              return (
                <article className="sxf-blog-card" key={blog._id}>
                  <Link to={targetUrl} className="sxf-blog-card-media">
                    {blog.featuredImage ? (
                      <img
                        src={getImageUrl(blog.featuredImage)}
                        alt={blog.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="sxf-blog-placeholder">
                        <Sun size={40} />
                      </div>
                    )}
                    {blog.category && (
                      <span className="sxf-blog-cat-pill">{blog.category}</span>
                    )}
                  </Link>

                  <div className="sxf-blog-card-body">
                    <div className="sxf-blog-meta">
                      <span>
                        <UserRound size={13} /> {blog.author || "Solarex Team"}
                      </span>
                      {blog.publishDate && (
                        <span>
                          <CalendarDays size={13} />{" "}
                          {formatDate(blog.publishDate)}
                        </span>
                      )}
                    </div>

                    <h2>
                      <Link to={targetUrl}>{blog.title}</Link>
                    </h2>

                    <p>{excerpt}</p>

                    {tagList.length > 0 && (
                      <div className="sxf-blog-tags">
                        {tagList.map((tag) => (
                          <span key={tag}>
                            <Tag size={10} /> {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <Link to={targetUrl} className="sxf-blog-readmore">
                      Read Full Article <ArrowRight size={15} />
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

export default BlogMain;
