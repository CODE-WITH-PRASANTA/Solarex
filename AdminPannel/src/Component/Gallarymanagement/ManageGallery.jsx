import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Images,
  ImagePlus,
  X,
  Search,
  Pencil,
  Trash2,
  MapPin,
  Plus,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Layers,
  Globe,
  EyeOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import "./Gallarymanagement.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const GALLERY_API = `${API_BASE}/api/gallery`;
const CATEGORIES = ["Residential", "Commercial", "Industrial", "Maintenance"];

const getImageUrl = (image) => {
  if (!image) return "";
  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }
  return `${API_BASE}${image}`;
};

const getItemImages = (item) => {
  if (!item) return [];
  if (Array.isArray(item.images) && item.images.length > 0) return item.images;
  return item.image ? [item.image] : [];
};

const ManageGallery = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [lightboxItem, setLightboxItem] = useState(null);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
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
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchGallery = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(GALLERY_API);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to load gallery");
      setGallery(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast("error", err.message || "Unable to connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  const filteredGallery = useMemo(() => {
    const query = search.trim().toLowerCase();
    return gallery.filter((item) => {
      const matchesCat =
        activeCategory === "All" || item.category === activeCategory;
      const matchesQuery =
        !query ||
        `${item.title} ${item.category} ${item.location} ${item.post}`
          .toLowerCase()
          .includes(query);
      return matchesCat && matchesQuery;
    });
  }, [gallery, search, activeCategory]);

  const stats = useMemo(() => {
    const total = gallery.length;
    const published = gallery.filter(
      (g) => (g.status || "Published") === "Published"
    ).length;
    const drafts = total - published;
    const categories = new Set(gallery.map((g) => g.category).filter(Boolean))
      .size;
    return { total, published, drafts, categories };
  }, [gallery]);

  const handleEdit = (item) => {
    navigate("/admin/gallery/add", { state: { editItem: item } });
  };

  const handleTogglePublish = async (item) => {
    const currentStatus = item.status || "Published";
    const nextStatus = currentStatus === "Published" ? "Draft" : "Published";

    try {
      setTogglingId(item._id);
      const res = await fetch(`${GALLERY_API}/${item._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");

      setGallery((prev) =>
        prev.map((g) => (g._id === item._id ? result.data : g))
      );
      showToast(
        "success",
        nextStatus === "Published"
          ? `"${item.title}" published to website`
          : `"${item.title}" moved to Draft`
      );
    } catch (err) {
      showToast("error", err.message || "Could not update publish status");
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    try {
      setDeleting(true);
      const res = await fetch(`${GALLERY_API}/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete project");

      setGallery((prev) =>
        prev.filter((item) => item._id !== deleteTarget._id)
      );
      showToast("success", `"${deleteTarget.title}" deleted successfully`);
      setDeleteTarget(null);
    } catch (err) {
      showToast("error", err.message || "Failed to delete project");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="sxa-gl">
      {toast && (
        <div className={`sxa-gl-toast is-${toast.type}`} role="status">
          {toast.type === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <header className="sxa-gl-hero">
        <div className="sxa-gl-hero-copy">
          <span className="sxa-gl-eyebrow">
            <Images size={13} /> GALLERY MANAGEMENT
          </span>
          <h1>Manage Gallery</h1>
          <p>
            Toggle publish visibility, edit projects in Add Gallery, or remove
            outdated installation photos.
          </p>
        </div>

        <div className="sxa-gl-hero-actions">
          <button
            type="button"
            className="sxa-gl-refresh-btn"
            onClick={fetchGallery}
            disabled={loading}
            title="Refresh gallery"
          >
            <RefreshCw size={16} className={loading ? "sxa-gl-spin" : ""} />
          </button>

          <button
            type="button"
            className="sxa-gl-add-btn"
            onClick={() => navigate("/admin/gallery/add")}
          >
            <Plus size={17} /> Add Gallery
          </button>
        </div>
      </header>

      <div className="sxa-gl-stats">
        <article className="sxa-gl-stat-card">
          <div className="sxa-gl-stat-icon is-gold">
            <Images size={21} />
          </div>
          <div>
            <span>Total Projects</span>
            <h2>{stats.total}</h2>
          </div>
        </article>

        <article className="sxa-gl-stat-card">
          <div className="sxa-gl-stat-icon is-emerald">
            <Globe size={21} />
          </div>
          <div>
            <span>Published Live</span>
            <h2>{stats.published}</h2>
          </div>
        </article>

        <article className="sxa-gl-stat-card">
          <div className="sxa-gl-stat-icon is-amber">
            <EyeOff size={21} />
          </div>
          <div>
            <span>Drafts Hidden</span>
            <h2>{stats.drafts}</h2>
          </div>
        </article>

        <article className="sxa-gl-stat-card">
          <div className="sxa-gl-stat-icon is-copper">
            <Layers size={21} />
          </div>
          <div>
            <span>Categories</span>
            <h2>{stats.categories}</h2>
          </div>
        </article>
      </div>

      <div className="sxa-gl-panel">
        <div className="sxa-gl-panel-head">
          <div>
            <h2>Gallery Showcase</h2>
            <p>
              Showing {filteredGallery.length} of {gallery.length}{" "}
              {gallery.length === 1 ? "project" : "projects"}
            </p>
          </div>

          <div className="sxa-gl-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search title, category, location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="sxa-gl-search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="sxa-gl-filters">
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`sxa-gl-chip ${
                activeCategory === cat ? "is-active" : ""
              }`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="sxa-gl-grid">
            {[1, 2, 3].map((n) => (
              <div className="sxa-gl-skeleton" key={n}>
                <div className="sxa-gl-sk-img" />
                <div className="sxa-gl-sk-body">
                  <div className="sxa-gl-sk-line is-lg" />
                  <div className="sxa-gl-sk-line is-md" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredGallery.length > 0 ? (
          <div className="sxa-gl-grid">
            {filteredGallery.map((item, idx) => {
              const isPublished = (item.status || "Published") === "Published";
              const isToggling = togglingId === item._id;

              return (
                <article
                  className={`sxa-gl-card ${!isPublished ? "is-draft" : ""}`}
                  key={item._id}
                  style={{ "--idx": idx }}
                >
                  <div
                    className="sxa-gl-card-media sxa-gl-card-media-contain"
                    onClick={() => {
                      setLightboxItem(item);
                      setLightboxIdx(0);
                    }}
                  >
                    <img
                      src={getImageUrl(getItemImages(item)[0])}
                      alt={item.title}
                      loading="lazy"
                    />
                    <span className="sxa-gl-card-cat">
                      {item.category}
                      {getItemImages(item).length > 1
                        ? ` • ${getItemImages(item).length} Photos`
                        : ""}
                    </span>
                    <span
                      className={`sxa-gl-card-pill ${
                        isPublished ? "is-live" : "is-draft"
                      }`}
                    >
                      {isPublished ? "Published" : "Draft"}
                    </span>

                    <div className="sxa-gl-card-overlay">
                      <button
                        type="button"
                        title="Preview image"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxItem(item);
                          setLightboxIdx(0);
                        }}
                      >
                        <Eye size={17} />
                      </button>
                      <button
                        type="button"
                        title="Edit project"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(item);
                        }}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="is-danger"
                        title="Delete project"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(item);
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="sxa-gl-card-body">
                    <h3>{item.title}</h3>
                    {item.location && (
                      <span className="sxa-gl-card-loc">
                        <MapPin size={13} /> {item.location}
                      </span>
                    )}
                    {item.post && <p>{item.post}</p>}

                    <div className="sxa-gl-card-foot">
                      <div className="sxa-gl-publish-toggle">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isPublished}
                          disabled={isToggling}
                          className={`sxa-gl-switch ${isPublished ? "is-on" : ""}`}
                          onClick={() => handleTogglePublish(item)}
                          title={
                            isPublished
                              ? "Click to unpublish"
                              : "Click to publish"
                          }
                        >
                          <span className="sxa-gl-switch-thumb" />
                        </button>
                        <span
                          className={`sxa-gl-publish-label ${
                            isPublished ? "is-live" : "is-draft"
                          }`}
                        >
                          {isToggling
                            ? "Updating..."
                            : isPublished
                            ? "Published"
                            : "Draft"}
                        </span>
                      </div>

                      <div className="sxa-gl-foot-actions">
                        <button
                          type="button"
                          className="sxa-gl-card-edit"
                          onClick={() => handleEdit(item)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="sxa-gl-card-del"
                          onClick={() => setDeleteTarget(item)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="sxa-gl-empty">
            <div className="sxa-gl-empty-icon">
              <ImagePlus size={34} />
            </div>
            <h3>
              {gallery.length === 0
                ? "No gallery projects yet"
                : "No matching projects"}
            </h3>
            <p>
              {gallery.length === 0
                ? "Click Add Gallery to upload your first solar installation photo."
                : "Try clearing your search or selecting another category filter."}
            </p>
            {gallery.length === 0 && (
              <button
                type="button"
                className="sxa-gl-add-btn"
                onClick={() => navigate("/admin/gallery/add")}
              >
                <Plus size={17} /> Add Gallery
              </button>
            )}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxItem &&
        createPortal(
          <div
            className="sxa-gl-portal-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setLightboxItem(null);
            }}
          >
            {(() => {
              const imgs = getItemImages(lightboxItem);
              const safeIdx = imgs.length > 0 ? lightboxIdx % imgs.length : 0;
              return (
                <div className="sxa-gl-lightbox-card" role="dialog" aria-modal="true">
                  <button
                    type="button"
                    className="sxa-gl-lightbox-close"
                    onClick={() => setLightboxItem(null)}
                    aria-label="Close preview"
                  >
                    <X size={20} />
                  </button>

                  {imgs.length > 1 && (
                    <button
                      type="button"
                      className="sxa-gl-lb-nav sxa-gl-lb-prev"
                      onClick={() =>
                        setLightboxIdx((i) => (i - 1 + imgs.length) % imgs.length)
                      }
                      aria-label="Previous photo"
                    >
                      <ChevronLeft size={20} />
                    </button>
                  )}

                  <img
                    src={getImageUrl(imgs[safeIdx])}
                    alt={lightboxItem.title}
                  />

                  {imgs.length > 1 && (
                    <button
                      type="button"
                      className="sxa-gl-lb-nav sxa-gl-lb-next"
                      onClick={() => setLightboxIdx((i) => (i + 1) % imgs.length)}
                      aria-label="Next photo"
                    >
                      <ChevronRight size={20} />
                    </button>
                  )}

                  <div className="sxa-gl-lightbox-meta">
                    <div>
                      <span className="sxa-gl-badge">
                        {lightboxItem.category}
                        {imgs.length > 1
                          ? ` • ${safeIdx + 1} / ${imgs.length}`
                          : ""}
                      </span>
                      <h3>{lightboxItem.title}</h3>
                      {lightboxItem.location && (
                        <p className="sxa-gl-lightbox-loc">
                          <MapPin size={14} /> {lightboxItem.location}
                        </p>
                      )}
                      {lightboxItem.post && (
                        <p className="sxa-gl-lightbox-desc">{lightboxItem.post}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="sxa-gl-btn-primary"
                      onClick={() => {
                        const item = lightboxItem;
                        setLightboxItem(null);
                        handleEdit(item);
                      }}
                    >
                      <Pencil size={15} /> Edit
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>,
          document.body
        )}

      {/* Delete Confirm */}
      {deleteTarget &&
        createPortal(
          <div
            className="sxa-gl-portal-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !deleting)
                setDeleteTarget(null);
            }}
          >
            <div
              className="sxa-gl-confirm-modal"
              role="dialog"
              aria-modal="true"
            >
              <div className="sxa-gl-confirm-icon">
                <Trash2 size={24} />
              </div>
              <h3>Delete Gallery Project?</h3>
              <p>
                Are you sure you want to delete{" "}
                <strong>{deleteTarget.title}</strong>? Its image will also be
                removed from the server.
              </p>
              <div className="sxa-gl-confirm-actions">
                <button
                  type="button"
                  className="sxa-gl-btn-cancel"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  Keep Project
                </button>
                <button
                  type="button"
                  className="sxa-gl-btn-danger"
                  onClick={confirmDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <Loader2 size={15} className="sxa-gl-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={15} />
                      Yes, Delete
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

export default ManageGallery;
