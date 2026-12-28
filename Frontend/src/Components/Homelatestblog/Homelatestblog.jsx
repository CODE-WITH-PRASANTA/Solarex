import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  UserRound,
  ArrowRight,
  Sun,
  Clock,
} from "lucide-react";
import "./Homelatestblog.css";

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

const estimateReadTime = (html = "") => {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
};

const getBlogPath = (blog) =>
  `/blog/${encodeURIComponent(blog.slug || blog._id)}`;

const Homelatestblog = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch(BLOG_API)
      .then((res) => res.json())
      .then((result) => {
        if (mounted && result.success && Array.isArray(result.data)) {
          setBlogs(result.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const featured = blogs[0] || null;
  const latestOthers = blogs.slice(1, 5);

  return (
    <section className="sxf-hlb">
      <div className="sxf-hlb-container">
        {/* Heading */}
        <header className="sxf-hlb-header">
          <div>
            <span className="sxf-hlb-eyebrow">
              <BookOpen size={14} /> OUR LATEST INSIGHTS
            </span>
            <h2>
              Ideas That Inspire.
              <br />
              <span>Knowledge That Powers.</span>
            </h2>
            <p>
              Stay informed with the latest solar innovations, expert insights,
              and practical knowledge to help you make smarter energy decisions.
            </p>
          </div>

          <Link to="/blog" className="sxf-hlb-viewall">
            View All Articles <ArrowRight size={16} />
          </Link>
        </header>

        {/* Body */}
        {loading ? (
          <div className="sxf-hlb-loading">Loading latest articles...</div>
        ) : !featured ? (
          <div className="sxf-hlb-empty">
            <Sun size={36} />
            <h3>Fresh solar insights coming soon</h3>
            <p>Published blog posts from the Admin Panel will appear here automatically.</p>
          </div>
        ) : (
          <div className={`sxf-hlb-layout ${latestOthers.length === 0 ? "is-single" : ""}`}>
            {/* Featured Most Recent Blog */}
            <article className="sxf-hlb-featured">
              <Link to={getBlogPath(featured)} className="sxf-hlb-feat-media">
                {featured.featuredImage ? (
                  <img
                    src={getImageUrl(featured.featuredImage)}
                    alt={featured.title}
                    loading="lazy"
                  />
                ) : (
                  <div className="sxf-hlb-placeholder">
                    <Sun size={48} />
                  </div>
                )}
                <span className="sxf-hlb-feat-badge">
                  {featured.category || "Featured"}
                </span>
              </Link>

              <div className="sxf-hlb-feat-body">
                <div className="sxf-hlb-meta">
                  <span>
                    <UserRound size={13} /> {featured.author || "Solarex Team"}
                  </span>
                  {featured.publishDate && (
                    <span>
                      <CalendarDays size={13} />{" "}
                      {formatDate(featured.publishDate)}
                    </span>
                  )}
                  <span>
                    <Clock size={13} /> {estimateReadTime(featured.content)}
                  </span>
                </div>

                <h3>
                  <Link to={getBlogPath(featured)}>{featured.title}</Link>
                </h3>

                <p>
                  {featured.shortDescription ||
                    stripHtml(featured.content).slice(0, 175)}
                </p>

                <Link to={getBlogPath(featured)} className="sxf-hlb-readbtn">
                  Read Full Article <ArrowRight size={15} />
                </Link>
              </div>
            </article>

            {/* Latest Articles List (Other Blogs) */}
            {latestOthers.length > 0 && (
              <aside className="sxf-hlb-side">
                <div className="sxf-hlb-side-head">
                  <h3>Latest Articles</h3>
                  <Link to="/blog">See all</Link>
                </div>

                <div className="sxf-hlb-list">
                  {latestOthers.map((blog) => (
                    <Link
                      key={blog._id}
                      to={getBlogPath(blog)}
                      className="sxf-hlb-item"
                    >
                      <div className="sxf-hlb-item-thumb">
                        {blog.featuredImage ? (
                          <img
                            src={getImageUrl(blog.featuredImage)}
                            alt={blog.title}
                            loading="lazy"
                          />
                        ) : (
                          <Sun size={20} />
                        )}
                      </div>

                      <div className="sxf-hlb-item-body">
                        <span className="sxf-hlb-item-cat">
                          {blog.category || "Solar Energy"}
                        </span>
                        <h4>{blog.title}</h4>
                        <small>
                          <CalendarDays size={11} />{" "}
                          {formatDate(blog.publishDate || blog.createdAt)}
                        </small>
                      </div>
                    </Link>
                  ))}
                </div>
              </aside>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default Homelatestblog;
