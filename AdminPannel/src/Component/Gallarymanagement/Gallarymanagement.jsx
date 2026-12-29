import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Images,
  ImagePlus,
  Upload,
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
  ShieldCheck,
  Sparkles,
  FileText,
  Home,
} from "lucide-react";
import "./Gallarymanagement.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const GALLERY_API = `${API_BASE}/api/gallery`;

const CATEGORIES = [
  "Residential",
  "Commercial",
  "Industrial",
  "Maintenance",
];

const emptyForm = {
  title: "",
  category: "Residential",
  location: "",
  post: "",
};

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

const Gallarymanagement = () => {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const [editingItem, setEditingItem] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);

  const showToast = useCallback((type, text) => {
    setToast({ type, text, id: Date.now() });
  }, []);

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

  useEffect(() => {
    const anyOpen = showForm || Boolean(lightboxItem) || Boolean(deleteTarget);
    if (!anyOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (deleteTarget && !deleting) setDeleteTarget(null);
        else if (lightboxItem) setLightboxItem(null);
        else if (showForm && !saving) closeForm();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showForm, lightboxItem, deleteTarget, saving, deleting]);

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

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
    const categoryCount = new Set(
      gallery.map((g) => g.category).filter(Boolean)
    ).size;
    const residential = gallery.filter(
      (g) => g.category === "Residential"
    ).length;
    return { total, categoryCount, residential };
  }, [gallery]);

  const applySelectedFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError("Image size must be less than 8 MB.");
      return;
    }
    if (preview && preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setFormError("");
  };

  const handleImageChange = (e) => {
    applySelectedFile(e.target.files?.[0]);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    applySelectedFile(e.dataTransfer.files?.[0]);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError("");
  };

  const openAddForm = () => {
    setEditingItem(null);
    setFormData(emptyForm);
    setImageFile(null);
    setPreview("");
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || "",
      category: item.category || "Residential",
      location: item.location || "",
      post: item.post || "",
    });
    setImageFile(null);
    setPreview(getImageUrl(item.image));
    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    if (preview && preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    setShowForm(false);
    setEditingItem(null);
    setFormData(emptyForm);
    setImageFile(null);
    setPreview("");
    setFormError("");
    setIsDragging(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const title = formData.title.trim();
    if (!title) {
      setFormError("Please enter a project title.");
      return;
    }

    if (!editingItem && !imageFile) {
      setFormError("Please upload a project photo.");
      return;
    }

    const payload = new FormData();
    payload.append("title", title);
    payload.append("category", formData.category);
    payload.append("location", formData.location.trim());
    payload.append("post", formData.post.trim());
    if (imageFile) {
      payload.append("image", imageFile);
    }

    try {
      setSaving(true);
      setFormError("");

      const isEdit = Boolean(editingItem?._id);
      const url = isEdit ? `${GALLERY_API}/${editingItem._id}` : GALLERY_API;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, body: payload });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to save gallery project");
      }

      if (isEdit) {
        setGallery((prev) =>
          prev.map((item) =>
            item._id === result.data._id ? result.data : item
          )
        );
        showToast("success", "Gallery project updated successfully");
      } else {
        setGallery((prev) => [result.data, ...prev]);
        showToast("success", "Gallery project published successfully");
      }

      closeForm();
    } catch (err) {
      setFormError(err.message || "Could not save project. Please try again.");
    } finally {
      setSaving(false);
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
      if (!res.ok) {
        throw new Error(result.message || "Failed to delete project");
      }

      setGallery((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      showToast("success", `"${deleteTarget.title}" removed from gallery`);
      setDeleteTarget(null);
    } catch (err) {
      showToast("error", err.message || "Failed to delete project");
    } finally {
      setDeleting(false);
    }
  };

  const formModal =
    showForm &&
    createPortal(
      <div
        className="sxa-gl-portal-backdrop"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !saving) closeForm();
        }}
      >
        <div
          className="sxa-gl-portal-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sxa-gl-modal-title"
        >
          <div className="sxa-gl-modal-accent" />

          <div className="sxa-gl-modal-head">
            <div>
              <span className="sxa-gl-modal-eyebrow">
                <Sparkles size={12} /> SOLAREX PROJECT SHOWCASE
              </span>
              <h2 id="sxa-gl-modal-title">
                {editingItem ? "Update Gallery Project" : "Add Gallery Project"}
              </h2>
              <p>
                Images are optimized with Sharp to WebP and published directly to the
                website gallery.
              </p>
            </div>
            <button
              type="button"
              className="sxa-gl-modal-close"
              onClick={closeForm}
              disabled={saving}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="sxa-gl-modal-form">
            <div
              className={`sxa-gl-dropzone ${isDragging ? "is-dragging" : ""} ${
                preview ? "has-image" : ""
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              {preview ? (
                <>
                  <img src={preview} alt="Project preview" />
                  <div className="sxa-gl-dropzone-overlay">
                    <button
                      type="button"
                      className="sxa-gl-change-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                    >
                      <Upload size={15} /> Change Photo
                    </button>
                  </div>
                </>
              ) : (
                <div className="sxa-gl-dropzone-empty">
                  <div className="sxa-gl-dropzone-icon">
                    <ImagePlus size={28} />
                  </div>
                  <h4>Drag & drop project photo here</h4>
                  <p>or click to browse • JPG, PNG, WebP (Max 8 MB)</p>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageChange}
              />
            </div>

            <div className="sxa-gl-form-grid">
              <div className="sxa-gl-field sxa-gl-field-full">
                <label htmlFor="gl-title">
                  Project Title <span>*</span>
                </label>
                <div className="sxa-gl-input-wrap">
                  <Images size={16} />
                  <input
                    id="gl-title"
                    type="text"
                    name="title"
                    placeholder="e.g. 5kW Rooftop Solar Installation"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="sxa-gl-field">
                <label htmlFor="gl-category">
                  Category <span>*</span>
                </label>
                <div className="sxa-gl-input-wrap">
                  <Layers size={16} />
                  <select
                    id="gl-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sxa-gl-field">
                <label htmlFor="gl-location">Location</label>
                <div className="sxa-gl-input-wrap">
                  <MapPin size={16} />
                  <input
                    id="gl-location"
                    type="text"
                    name="location"
                    placeholder="e.g. Bhubaneswar, Odisha"
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="sxa-gl-field sxa-gl-field-full">
                <label htmlFor="gl-post">Project Description</label>
                <div className="sxa-gl-textarea-wrap">
                  <FileText size={16} />
                  <textarea
                    id="gl-post"
                    name="post"
                    rows={3}
                    placeholder="Brief details about this solar installation or maintenance project..."
                    value={formData.post}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {formError && (
              <div className="sxa-gl-form-error" role="alert">
                <AlertCircle size={16} />
                <span>{formError}</span>
              </div>
            )}

            <div className="sxa-gl-modal-footer">
              <button
                type="button"
                className="sxa-gl-btn-cancel"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="sxa-gl-btn-primary"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="sxa-gl-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    {editingItem ? "Update Project" : "Publish to Gallery"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>,
      document.body
    );

  const lightboxModal =
    lightboxItem &&
    createPortal(
      <div
        className="sxa-gl-portal-backdrop sxa-gl-lightbox-bg"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) setLightboxItem(null);
        }}
      >
        <div className="sxa-gl-lightbox-card" role="dialog" aria-modal="true">
          <button
            type="button"
            className="sxa-gl-lightbox-close"
            onClick={() => setLightboxItem(null)}
            aria-label="Close preview"
          >
            <X size={20} />
          </button>
          <img
            src={getImageUrl(lightboxItem.image)}
            alt={lightboxItem.title}
          />
          <div className="sxa-gl-lightbox-meta">
            <div>
              <span className="sxa-gl-badge">{lightboxItem.category}</span>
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
                openEditForm(item);
              }}
            >
              <Pencil size={15} /> Edit
            </button>
          </div>
        </div>
      </div>,
      document.body
    );

  const deleteModal =
    deleteTarget &&
    createPortal(
      <div
        className="sxa-gl-portal-backdrop"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !deleting) setDeleteTarget(null);
        }}
      >
        <div className="sxa-gl-confirm-modal" role="dialog" aria-modal="true">
          <div className="sxa-gl-confirm-icon">
            <Trash2 size={24} />
          </div>
          <h3>Delete Gallery Project?</h3>
          <p>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget.title}</strong>? Its image file will also be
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
    );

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

      {/* COMPACT HERO HEADER */}
      <header className="sxa-gl-hero">
        <div className="sxa-gl-hero-copy">
          <span className="sxa-gl-eyebrow">
            <Images size={13} /> GALLERY MANAGEMENT
          </span>
          <h1>Project Gallery</h1>
          <p>
            Curate solar installations and showcase photos. Every upload syncs
            live to the public Gallery page.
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

          <button type="button" className="sxa-gl-add-btn" onClick={openAddForm}>
            <Plus size={17} />
            Add Gallery Photo
          </button>
        </div>
      </header>

      {/* STATS */}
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
          <div className="sxa-gl-stat-icon is-copper">
            <Layers size={21} />
          </div>
          <div>
            <span>Active Categories</span>
            <h2>{stats.categoryCount}</h2>
          </div>
        </article>

        <article className="sxa-gl-stat-card">
          <div className="sxa-gl-stat-icon is-emerald">
            <Home size={21} />
          </div>
          <div>
            <span>Residential</span>
            <h2>{stats.residential}</h2>
          </div>
        </article>

        <article className="sxa-gl-stat-card">
          <div className="sxa-gl-stat-icon is-amber">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Live Website Sync</span>
            <h2 className="sxa-gl-live-text">Connected</h2>
          </div>
        </article>
      </div>

      {/* GALLERY PANEL */}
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
              className={`sxa-gl-chip ${activeCategory === cat ? "is-active" : ""}`}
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
            {filteredGallery.map((item, idx) => (
              <article
                className="sxa-gl-card"
                key={item._id}
                style={{ "--idx": idx }}
              >
                <div
                  className="sxa-gl-card-media"
                  onClick={() => setLightboxItem(item)}
                >
                  <img
                    src={getImageUrl(item.image)}
                    alt={item.title}
                    loading="lazy"
                  />
                  <span className="sxa-gl-card-cat">{item.category}</span>

                  <div className="sxa-gl-card-overlay">
                    <button
                      type="button"
                      title="Preview image"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxItem(item);
                      }}
                    >
                      <Eye size={17} />
                    </button>
                    <button
                      type="button"
                      title="Edit project"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditForm(item);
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
                    <button
                      type="button"
                      className="sxa-gl-card-edit"
                      onClick={() => openEditForm(item)}
                    >
                      Edit Project <Pencil size={13} />
                    </button>
                    <span className="sxa-gl-card-live">
                      <span className="sxa-gl-dot" /> Live
                    </span>
                  </div>
                </div>
              </article>
            ))}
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
                ? "Upload your first solar installation photo to feature it on the public Gallery page."
                : "Try clearing your search or selecting another category filter."}
            </p>
            {gallery.length === 0 && (
              <button
                type="button"
                className="sxa-gl-add-btn"
                onClick={openAddForm}
              >
                <Plus size={17} /> Upload First Photo
              </button>
            )}
          </div>
        )}
      </div>

      {formModal}
      {lightboxModal}
      {deleteModal}
    </section>
  );
};

export default Gallarymanagement;
