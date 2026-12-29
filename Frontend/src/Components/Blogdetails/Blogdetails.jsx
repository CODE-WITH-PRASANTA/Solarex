import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  UserRound,
  Tag,
  Clock,
  Sun,
  ArrowRight,
  Loader2,
} from "lucide-react";
import "./Blogdetails.css";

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

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const estimateReadTime = (html = "") => {
  const words = html
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
};

const Blogdetails = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const loadBlog = async () => {
      try {
        let fetched = null;

        if (slug) {
          const res = await fetch(
            `${API_BASE}/api/blogs/slug/${encodeURIComponent(slug)}`
          );
          const json = await res.json();
          if (!res.ok) throw new Error(json.message || "Article not found");
          fetched = json.data;
        }

        const listRes = await fetch(`${API_BASE}/api/blogs?published=true`);
        const listJson = await listRes.json();
        const allBlogs = Array.isArray(listJson.data) ? listJson.data : [];

        if (!fetched && allBlogs.length > 0) {
          fetched = allBlogs[0];
        }

        if (!active) return;

        if (!fetched) {
          setError("This blog article could not be found.");
          setBlog(null);
        } else {
          setBlog(fetched);
          setRelated(
            allBlogs.filter((item) => item._id !== fetched._id).slice(0, 4)
          );
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load article.");
          setBlog(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadBlog();
    return () => {
      active = false;
    };
  }, [slug]);

  const tags = useMemo(() => {
    if (!blog?.tags) return [];
    return blog.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }, [blog]);

  return (
    <section className="sxf-bd-page">
      <div className="sxf-bd-container">
        <Link to="/blog" className="sxf-bd-back">
          <ArrowLeft size={16} /> Back to All Articles
        </Link>

        {loading ? (
          <div className="sxf-bd-state">
            <Loader2 size={28} className="sxf-bd-spin" />
            <p>Loading article...</p>
          </div>
        ) : error || !blog ? (
          <div className="sxf-bd-state">
            <h2>Article Not Found</h2>
            <p>{error || "The requested blog post does not exist."}</p>
            <Link to="/blog" className="sxf-bd-cta-btn">
              Browse All Blogs
            </Link>
          </div>
        ) : (
          <div className="sxf-bd-layout">
            {/* Main Article */}
            <article className="sxf-bd-article">
              <div className="sxf-bd-head">
                {blog.category && (
                  <span className="sxf-bd-cat">{blog.category}</span>
                )}
                <h1>{blog.title}</h1>

                <div className="sxf-bd-meta">
                  <span>
                    <UserRound size={14} /> {blog.author || "Solarex Team"}
                  </span>
                  {blog.publishDate && (
                    <span>
                      <CalendarDays size={14} /> {formatDate(blog.publishDate)}
                    </span>
                  )}
                  <span>
                    <Clock size={14} /> {estimateReadTime(blog.content)}
                  </span>
                </div>
              </div>

              {blog.featuredImage && (
                <div className="sxf-bd-hero-img">
                  <img
                    src={getImageUrl(blog.featuredImage)}
                    alt={blog.title}
                  />
                </div>
              )}

              {blog.shortDescription && (
                <p className="sxf-bd-lead">{blog.shortDescription}</p>
              )}

              <div
                className="sxf-bd-content"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />

              {tags.length > 0 && (
                <div className="sxf-bd-tags">
                  <strong>
                    <Tag size={14} /> Tags:
                  </strong>
                  <div>
                    {tags.map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </div>
                </div>
              )}
            </article>

            {/* Sidebar */}
            <aside className="sxf-bd-sidebar">
              <div className="sxf-bd-box">
                <h3>Recent Articles</h3>
                {related.length === 0 ? (
                  <p className="sxf-bd-muted">More articles coming soon.</p>
                ) : (
                  <div className="sxf-bd-related">
                    {related.map((item) => (
                      <Link
                        key={item._id}
                        to={`/blog/${encodeURIComponent(
                          item.slug || item._id
                        )}`}
                        className="sxf-bd-rel-item"
                      >
                        <div className="sxf-bd-rel-thumb">
                          {item.featuredImage ? (
                            <img
                              src={getImageUrl(item.featuredImage)}
                              alt={item.title}
                            />
                          ) : (
                            <Sun size={18} />
                          )}
                        </div>
                        <div>
                          <strong>{item.title}</strong>
                          <small>
                            {item.publishDate
                              ? formatDate(item.publishDate)
                              : item.category}
                          </small>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="sxf-bd-cta-box">
                <Sun size={26} />
                <h3>Ready to Go Solar?</h3>
                <p>
                  Get a free rooftop site visit and customized savings estimate
                  from Solarex experts.
                </p>
                <Link to="/contact" className="sxf-bd-cta-btn">
                  Get Free Quote <ArrowRight size={15} />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};

export default Blogdetails;
