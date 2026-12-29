import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Images,
  ImagePlus,
  Upload,
  MapPin,
  Layers,
  FileText,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Globe,
  EyeOff,
  X,
  ChevronDown,
  Check,
} from "lucide-react";
import "./Gallarymanagement.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const GALLERY_API = `${API_BASE}/api/gallery`;
const CATEGORIES = ["Residential", "Commercial", "Industrial", "Maintenance"];

const ACCEPTED_IMAGE_TYPES =
  "image/*,.jpg,.jpeg,.png,.webp,.gif,.avif,.bmp,.tif,.tiff,.svg,.heic,.heif,.ico,.jfif";
const IMAGE_EXT_REGEX =
  /\.(jpg|jpeg|png|webp|gif|avif|bmp|tif|tiff|svg|heic|heif|ico|jfif)$/i;

const emptyForm = {
  title: "",
  category: "Residential",
  location: "",
  post: "",
  status: "Published",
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

const isImageFile = (file) =>
  Boolean(
    file &&
      ((file.type && file.type.startsWith("image/")) ||
        IMAGE_EXT_REGEX.test(file.name || ""))
  );

const getItemImages = (item) => {
  if (!item) return [];
  if (Array.isArray(item.images) && item.images.length > 0) return item.images;
  return item.image ? [item.image] : [];
};

const AddGallery = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const editIdFromQuery = searchParams.get("edit");
  const editItemFromState = location.state?.editItem || null;

  const [editingItem, setEditingItem] = useState(editItemFromState);
  const [loadingEdit, setLoadingEdit] = useState(false);

  const [formData, setFormData] = useState(
    editItemFromState
      ? {
          title: editItemFromState.title || "",
          category: editItemFromState.category || "Residential",
          location: editItemFromState.location || "",
          post: editItemFromState.post || "",
          status: editItemFromState.status || "Published",
        }
      : emptyForm
  );

  // Existing saved image paths (from DB during edit)
  const [existingImages, setExistingImages] = useState(
    getItemImages(editItemFromState)
  );
  // Newly picked local files: { id, file, previewUrl }
  const [newFiles, setNewFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [catOpen, setCatOpen] = useState(false);

  const fileInputRef = useRef(null);
  const catDropdownRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target)) {
        setCatOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setCatOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, []);

  useEffect(() => {
    if (editItemFromState) {
      setEditingItem(editItemFromState);
      setFormData({
        title: editItemFromState.title || "",
        category: editItemFromState.category || "Residential",
        location: editItemFromState.location || "",
        post: editItemFromState.post || "",
        status: editItemFromState.status || "Published",
      });
      setExistingImages(getItemImages(editItemFromState));
      setNewFiles([]);
      setFeedback(null);
      return;
    }

    if (editIdFromQuery) {
      setLoadingEdit(true);
      fetch(`${GALLERY_API}/${editIdFromQuery}`)
        .then((res) => res.json())
        .then((result) => {
          if (result.success && result.data) {
            setEditingItem(result.data);
            setFormData({
              title: result.data.title || "",
              category: result.data.category || "Residential",
              location: result.data.location || "",
              post: result.data.post || "",
              status: result.data.status || "Published",
            });
            setExistingImages(getItemImages(result.data));
          } else {
            setFeedback({
              type: "error",
              text: "Could not load gallery project for editing.",
            });
          }
        })
        .catch(() =>
          setFeedback({
            type: "error",
            text: "Failed to connect to backend server.",
          })
        )
        .finally(() => setLoadingEdit(false));
    } else {
      setEditingItem(null);
      setFormData(emptyForm);
      setExistingImages([]);
      setNewFiles([]);
    }
  }, [editItemFromState, editIdFromQuery]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      newFiles.forEach((entry) => URL.revokeObjectURL(entry.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addSelectedFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const valid = [];
    const errors = [];

    for (const file of incoming) {
      if (!isImageFile(file)) {
        errors.push(`"${file.name}" is not a supported image format.`);
        continue;
      }
      if (file.size > 15 * 1024 * 1024) {
        errors.push(`"${file.name}" exceeds 15 MB.`);
        continue;
      }
      valid.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (existingImages.length + newFiles.length + valid.length > 20) {
      setFeedback({
        type: "error",
        text: "You can upload up to 20 images per project.",
      });
      return;
    }

    if (valid.length > 0) {
      setNewFiles((prev) => [...prev, ...valid]);
      setFeedback(
        errors.length > 0 ? { type: "error", text: errors[0] } : null
      );
    } else if (errors.length > 0) {
      setFeedback({ type: "error", text: errors[0] });
    }
  };

  const removeExistingImage = (imgUrl) => {
    setExistingImages((prev) => prev.filter((u) => u !== imgUrl));
  };

  const removeNewFile = (id) => {
    setNewFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (feedback) setFeedback(null);
  };

  const handleReset = () => {
    newFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setEditingItem(null);
    setFormData(emptyForm);
    setExistingImages([]);
    setNewFiles([]);
    setFeedback(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (editIdFromQuery || editItemFromState) {
      navigate("/admin/gallery/add", { replace: true });
    }
  };

  const totalImages = existingImages.length + newFiles.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = formData.title.trim();

    if (!title) {
      setFeedback({ type: "error", text: "Please enter a project title." });
      return;
    }

    if (totalImages === 0) {
      setFeedback({
        type: "error",
        text: "Please upload at least one project image.",
      });
      return;
    }

    const payload = new FormData();
    payload.append("title", title);
    payload.append("category", formData.category);
    payload.append("location", formData.location.trim());
    payload.append("post", formData.post.trim());
    payload.append("status", formData.status);

    if (editingItem) {
      payload.append("existingImages", JSON.stringify(existingImages));
    }

    for (const entry of newFiles) {
      payload.append("images", entry.file);
    }

    try {
      setSaving(true);
      setFeedback(null);

      const isEdit = Boolean(editingItem?._id);
      const url = isEdit ? `${GALLERY_API}/${editingItem._id}` : GALLERY_API;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, body: payload });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to save gallery project");
      }

      navigate("/admin/gallery/manage", {
        state: {
          toast: {
            type: "success",
            text: isEdit
              ? "Gallery project updated successfully!"
              : `${totalImages} ${
                  totalImages === 1 ? "image" : "images"
                } saved successfully!`,
          },
        },
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not save project. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="sxa-gl">
      <header className="sxa-gl-hero">
        <div className="sxa-gl-hero-copy">
          <span className="sxa-gl-eyebrow">
            <Images size={13} /> GALLERY MANAGEMENT
          </span>
          <h1>{editingItem ? "Edit Gallery Project" : "Add Gallery Project"}</h1>
          <p>
            Upload one or multiple photos in any format (JPG, PNG, WebP, GIF,
            SVG, AVIF, HEIC, BMP, TIFF).
          </p>
        </div>

        <div className="sxa-gl-hero-actions">
          <button
            type="button"
            className="sxa-gl-btn-outline"
            onClick={() => navigate("/admin/gallery/manage")}
          >
            <ArrowLeft size={16} /> Manage Gallery
          </button>
        </div>
      </header>

      <div className="sxa-gl-panel">
        {loadingEdit ? (
          <div className="sxa-gl-page-loading">
            <Loader2 size={26} className="sxa-gl-spin" />
            <span>Loading project details...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="sxa-gl-page-form">
            <div className="sxa-gl-page-form-layout">
              {/* Left: Multi-Image Upload */}
              <div className="sxa-gl-form-side">
                <div className="sxa-gl-side-head">
                  <label className="sxa-gl-side-label">
                    Project Photos <span>*</span>
                  </label>
                  <span className="sxa-gl-photo-count">
                    {totalImages} / 20
                  </span>
                </div>

                <div
                  className={`sxa-gl-dropzone sxa-gl-dropzone-multi ${
                    isDragging ? "is-dragging" : ""
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    addSelectedFiles(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="sxa-gl-dropzone-empty">
                    <div className="sxa-gl-dropzone-icon">
                      <ImagePlus size={26} />
                    </div>
                    <h4>
                      {totalImages > 0
                        ? "Add more project photos"
                        : "Drag & drop multiple photos"}
                    </h4>
                    <p>Any image format • Up to 15 MB each</p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_IMAGE_TYPES}
                    multiple
                    hidden
                    onChange={(e) => {
                      addSelectedFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </div>

                {/* Preview Grid (Full uncropped image fit!) */}
                {totalImages > 0 && (
                  <div className="sxa-gl-multi-grid">
                    {existingImages.map((imgUrl, idx) => (
                      <div className="sxa-gl-multi-thumb" key={`ex-${imgUrl}`}>
                        <img
                          src={getImageUrl(imgUrl)}
                          alt={`Saved ${idx + 1}`}
                        />
                        {idx === 0 && (
                          <span className="sxa-gl-cover-tag">Cover</span>
                        )}
                        <button
                          type="button"
                          className="sxa-gl-thumb-remove"
                          onClick={() => removeExistingImage(imgUrl)}
                          title="Remove photo"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}

                    {newFiles.map((entry, idx) => (
                      <div className="sxa-gl-multi-thumb" key={entry.id}>
                        <img src={entry.previewUrl} alt={entry.file.name} />
                        {existingImages.length === 0 && idx === 0 && (
                          <span className="sxa-gl-cover-tag">Cover</span>
                        )}
                        <button
                          type="button"
                          className="sxa-gl-thumb-remove"
                          onClick={() => removeNewFile(entry.id)}
                          title="Remove photo"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="sxa-gl-multi-add-tile"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={18} />
                      <span>Add</span>
                    </button>
                  </div>
                )}

                {/* Publish Toggle Card */}
                <div className="sxa-gl-status-box" style={{ marginTop: 14 }}>
                  <div className="sxa-gl-status-meta">
                    <span className="sxa-gl-status-icon">
                      {formData.status === "Published" ? (
                        <Globe size={18} />
                      ) : (
                        <EyeOff size={18} />
                      )}
                    </span>
                    <div>
                      <strong>
                        {formData.status === "Published"
                          ? "Published"
                          : "Saved as Draft"}
                      </strong>
                      <small>
                        {formData.status === "Published"
                          ? "Visible live on /gallery"
                          : "Hidden from public website"}
                      </small>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.status === "Published"}
                    className={`sxa-gl-switch ${
                      formData.status === "Published" ? "is-on" : ""
                    }`}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        status:
                          prev.status === "Published" ? "Draft" : "Published",
                      }))
                    }
                  >
                    <span className="sxa-gl-switch-thumb" />
                  </button>
                </div>
              </div>

              {/* Right: Fields */}
              <div className="sxa-gl-form-main">
                <div className="sxa-gl-form-grid">
                  <div className="sxa-gl-field sxa-gl-field-full">
                    <label htmlFor="ag-title">
                      Project Title <span>*</span>
                    </label>
                    <div className="sxa-gl-input-wrap">
                      <Images size={16} />
                      <input
                        id="ag-title"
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
                    <label>
                      Category <span>*</span>
                    </label>
                    <div
                      className={`sxa-gl-select ${catOpen ? "is-open" : ""}`}
                      ref={catDropdownRef}
                    >
                      <button
                        type="button"
                        className="sxa-gl-select-trigger"
                        onClick={() => setCatOpen((prev) => !prev)}
                        aria-haspopup="listbox"
                        aria-expanded={catOpen}
                      >
                        <Layers size={16} className="sxa-gl-select-icon" />
                        <span className="sxa-gl-select-value">
                          {formData.category}
                        </span>
                        <ChevronDown
                          size={16}
                          className="sxa-gl-select-chevron"
                        />
                      </button>

                      {catOpen && (
                        <ul className="sxa-gl-select-menu" role="listbox">
                          {CATEGORIES.map((cat) => {
                            const selected = formData.category === cat;
                            return (
                              <li key={cat}>
                                <button
                                  type="button"
                                  role="option"
                                  aria-selected={selected}
                                  className={`sxa-gl-select-option ${
                                    selected ? "is-selected" : ""
                                  }`}
                                  onClick={() => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      category: cat,
                                    }));
                                    setCatOpen(false);
                                    if (feedback) setFeedback(null);
                                  }}
                                >
                                  <span>{cat}</span>
                                  {selected && <Check size={15} />}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="sxa-gl-field">
                    <label htmlFor="ag-location">Location</label>
                    <div className="sxa-gl-input-wrap">
                      <MapPin size={16} />
                      <input
                        id="ag-location"
                        type="text"
                        name="location"
                        placeholder="e.g. Bhubaneswar, Odisha"
                        value={formData.location}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="sxa-gl-field sxa-gl-field-full">
                    <label htmlFor="ag-post">Project Description</label>
                    <div className="sxa-gl-textarea-wrap">
                      <FileText size={16} />
                      <textarea
                        id="ag-post"
                        name="post"
                        rows={5}
                        placeholder="Describe this solar installation, system capacity, or maintenance work..."
                        value={formData.post}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {feedback && (
                  <div
                    className={`sxa-gl-form-error ${
                      feedback.type === "success" ? "is-success" : ""
                    }`}
                    role="alert"
                  >
                    {feedback.type === "error" ? (
                      <AlertCircle size={16} />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <div className="sxa-gl-modal-footer">
                  <button
                    type="button"
                    className="sxa-gl-btn-cancel"
                    onClick={handleReset}
                    disabled={saving}
                  >
                    <RotateCcw size={15} /> Reset
                  </button>
                  <button
                    type="submit"
                    className="sxa-gl-btn-primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <Loader2 size={16} className="sxa-gl-spin" />
                        {editingItem ? "Updating..." : "Uploading..."}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} />
                        {editingItem
                          ? "Update Project"
                          : formData.status === "Published"
                          ? "Save & Publish"
                          : "Save as Draft"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default AddGallery;
