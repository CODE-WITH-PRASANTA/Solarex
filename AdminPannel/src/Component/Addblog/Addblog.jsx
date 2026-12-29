import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  FileText,
  ImagePlus,
  Upload,
  X,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Globe,
  EyeOff,
  Search,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Link2,
  RemoveFormatting,
  Plus,
} from "lucide-react";
import "./BlogAdmin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const BLOG_API = `${API_BASE}/api/blogs`;
const CAT_API = `${API_BASE}/api/categories?active=true`;

const ACCEPTED_IMAGE_TYPES =
  "image/*,.jpg,.jpeg,.png,.webp,.gif,.avif,.bmp,.tif,.tiff,.svg,.heic,.heif,.ico,.jfif";
const IMAGE_EXT_REGEX =
  /\.(jpg|jpeg|png|webp|gif|avif|bmp|tif|tiff|svg|heic|heif|ico|jfif)$/i;

const emptyForm = {
  title: "",
  slug: "",
  shortDescription: "",
  category: "",
  author: "Solarex Team",
  content: "",
  metaTitle: "",
  metaDescription: "",
  focusKeyword: "",
  tags: "",
  publishDate: new Date().toISOString().slice(0, 10),
  status: "Published",
};

const toSlug = (val = "") =>
  val
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const getImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
    return img;
  }
  return `${API_BASE}${img}`;
};

const Addblog = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const editIdFromQuery = searchParams.get("edit");
  const editItemFromState = location.state?.editItem || null;

  const [editingBlog, setEditingBlog] = useState(editItemFromState);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [categories, setCategories] = useState([]);
  const [slugEdited, setSlugEdited] = useState(Boolean(editItemFromState));

  const [form, setForm] = useState(
    editItemFromState
      ? {
          title: editItemFromState.title || "",
          slug: editItemFromState.slug || "",
          shortDescription: editItemFromState.shortDescription || "",
          category: editItemFromState.category || "",
          author: editItemFromState.author || "Solarex Team",
          content: editItemFromState.content || "",
          metaTitle: editItemFromState.metaTitle || "",
          metaDescription: editItemFromState.metaDescription || "",
          focusKeyword: editItemFromState.focusKeyword || "",
          tags: editItemFromState.tags || "",
          publishDate:
            editItemFromState.publishDate ||
            new Date().toISOString().slice(0, 10),
          status: editItemFromState.status || "Published",
        }
      : emptyForm
  );

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(
    editItemFromState ? getImageUrl(editItemFromState.featuredImage) : ""
  );
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tagsList, setTagsList] = useState(
    editItemFromState?.tags
      ? editItemFromState.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : []
  );

  const fileInputRef = useRef(null);
  const editorRef = useRef(null);

  // Sync rich text editor content when editing item loads
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (form.content || "")) {
      editorRef.current.innerHTML = form.content || "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingBlog]);

  const execCmd = (command, value = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setForm((prev) => ({ ...prev, content: editorRef.current.innerHTML }));
    }
  };

  const handleInsertLink = () => {
    const url = window.prompt("Enter link URL (https://...):");
    if (!url) return;
    execCmd("createLink", url.trim());
  };

  const handleAddTag = () => {
    const incoming = tagInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;

    setTagsList((prev) => {
      const next = [...prev];
      for (const t of incoming) {
        if (!next.some((existing) => existing.toLowerCase() === t.toLowerCase())) {
          next.push(t);
        }
      }
      setForm((f) => ({ ...f, tags: next.join(", ") }));
      return next;
    });
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove) => {
    setTagsList((prev) => {
      const next = prev.filter((t) => t !== tagToRemove);
      setForm((f) => ({ ...f, tags: next.join(", ") }));
      return next;
    });
  };

  // Fetch live categories from MongoDB
  useEffect(() => {
    fetch(CAT_API)
      .then((res) => res.json())
      .then((result) => {
        if (result.success && Array.isArray(result.data)) {
          setCategories(result.data);
          setForm((prev) => ({
            ...prev,
            category:
              prev.category || (result.data[0]?.name ? result.data[0].name : ""),
          }));
        }
      })
      .catch(() => {
        // leave empty if backend unreachable
      });
  }, []);

  // Load edit item when navigated from Manage Blog
  useEffect(() => {
    if (editItemFromState) {
      setEditingBlog(editItemFromState);
      setSlugEdited(true);
      setForm({
        title: editItemFromState.title || "",
        slug: editItemFromState.slug || "",
        shortDescription: editItemFromState.shortDescription || "",
        category: editItemFromState.category || "",
        author: editItemFromState.author || "Solarex Team",
        content: editItemFromState.content || "",
        metaTitle: editItemFromState.metaTitle || "",
        metaDescription: editItemFromState.metaDescription || "",
        focusKeyword: editItemFromState.focusKeyword || "",
        tags: editItemFromState.tags || "",
        publishDate:
          editItemFromState.publishDate ||
          new Date().toISOString().slice(0, 10),
        status: editItemFromState.status || "Published",
      });
      setPreview(getImageUrl(editItemFromState.featuredImage));
      setTagsList(
        editItemFromState.tags
          ? editItemFromState.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : []
      );
      setImageFile(null);
      setRemoveExistingImage(false);
      setError("");
      return;
    }

    if (editIdFromQuery) {
      setLoadingEdit(true);
      fetch(`${BLOG_API}/${editIdFromQuery}`)
        .then((res) => res.json())
        .then((result) => {
          if (result.success && result.data) {
            const b = result.data;
            setEditingBlog(b);
            setSlugEdited(true);
            setForm({
              title: b.title || "",
              slug: b.slug || "",
              shortDescription: b.shortDescription || "",
              category: b.category || "",
              author: b.author || "Solarex Team",
              content: b.content || "",
              metaTitle: b.metaTitle || "",
              metaDescription: b.metaDescription || "",
              focusKeyword: b.focusKeyword || "",
              tags: b.tags || "",
              publishDate:
                b.publishDate || new Date().toISOString().slice(0, 10),
              status: b.status || "Published",
            });
            setPreview(getImageUrl(b.featuredImage));
            setTagsList(
              b.tags
                ? b.tags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                : []
            );
          } else {
            setError("Could not load blog post for editing.");
          }
        })
        .catch(() => setError("Failed to connect to backend server."))
        .finally(() => setLoadingEdit(false));
    }
  }, [editItemFromState, editIdFromQuery]);

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const applyFile = (file) => {
    if (!file) return;
    const valid =
      (file.type && file.type.startsWith("image/")) ||
      IMAGE_EXT_REGEX.test(file.name || "");
    if (!valid) {
      setError("Please select a valid image file.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Image size must be less than 15 MB.");
      return;
    }
    if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setRemoveExistingImage(false);
    setError("");
  };

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      ...(!slugEdited ? { slug: toSlug(value) } : {}),
    }));
    if (error) setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleReset = () => {
    if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setEditingBlog(null);
    setSlugEdited(false);
    setForm({
      ...emptyForm,
      category: categories[0]?.name || "",
    });
    setImageFile(null);
    setPreview("");
    setRemoveExistingImage(false);
    setTagsList([]);
    setTagInput("");
    if (editorRef.current) editorRef.current.innerHTML = "";
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (editIdFromQuery || editItemFromState) {
      navigate("/admin/blog/add", { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Blog title is required.");
      return;
    }
    if (!form.content.trim()) {
      setError("Blog content is required.");
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      payload.append(k, typeof v === "string" ? v.trim() : v);
    });
    if (imageFile) {
      payload.append("featuredImage", imageFile);
    } else if (removeExistingImage) {
      payload.append("removeImage", "true");
    }

    try {
      setSaving(true);
      setError("");
      const isEdit = Boolean(editingBlog?._id);
      const url = isEdit ? `${BLOG_API}/${editingBlog._id}` : BLOG_API;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, body: payload });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to save blog");

      navigate("/admin/blog/manage", {
        state: {
          toast: {
            type: "success",
            text: isEdit
              ? "Blog updated successfully!"
              : "Blog saved successfully!",
          },
        },
      });
    } catch (err) {
      setError(err.message || "Could not connect to backend server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="sxa-bl">
      <header className="sxa-bl-hero">
        <div>
          <span className="sxa-bl-eyebrow">
            <FileText size={13} /> BLOG MANAGEMENT
          </span>
          <h1>{editingBlog ? "Edit Blog Post" : "Create New Blog"}</h1>
          <p>
            Write, optimize for SEO, attach any image format, and publish to
            your MongoDB-backed blog.
          </p>
        </div>

        <div className="sxa-bl-hero-actions">
          <button
            type="button"
            className="sxa-bl-btn-ghost"
            onClick={() => navigate("/admin/blog/manage")}
          >
            <ArrowLeft size={15} /> Manage Blogs
          </button>
        </div>
      </header>

      {loadingEdit ? (
        <div className="sxa-bl-card sxa-bl-center">
          <Loader2 size={24} className="sxa-bl-spin" /> Loading blog details...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="sxa-bl-add-layout">
          {/* LEFT: Main Content */}
          <div className="sxa-bl-stack">
            <div className="sxa-bl-card">
              <div className="sxa-bl-card-head">
                <h2>Article Content</h2>
                <p>Core title, URL slug, summary, and full article body.</p>
              </div>

              <div className="sxa-bl-form">
                <div className="sxa-bl-field">
                  <label htmlFor="blog-title">
                    Blog Title <span>*</span>
                  </label>
                  <input
                    id="blog-title"
                    type="text"
                    placeholder="e.g. Benefits of Installing Rooftop Solar Panels"
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    required
                  />
                </div>

                <div className="sxa-bl-field">
                  <label htmlFor="blog-slug">URL Slug</label>
                  <input
                    id="blog-slug"
                    type="text"
                    name="slug"
                    placeholder="benefits-of-rooftop-solar"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setForm((prev) => ({
                        ...prev,
                        slug: toSlug(e.target.value),
                      }));
                    }}
                  />
                </div>

                <div className="sxa-bl-field">
                  <label htmlFor="blog-short">Short Description</label>
                  <textarea
                    id="blog-short"
                    name="shortDescription"
                    rows={2}
                    placeholder="A brief summary shown on blog cards..."
                    value={form.shortDescription}
                    onChange={handleChange}
                  />
                </div>

                <div className="sxa-bl-field">
                  <label htmlFor="blog-content">
                    Full Content <span>*</span>
                  </label>
                  <div className="sxa-bl-editor">
                    <div className="sxa-bl-toolbar">
                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Bold"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("bold");
                        }}
                      >
                        <Bold size={14} />
                      </button>
                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Italic"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("italic");
                        }}
                      >
                        <Italic size={14} />
                      </button>
                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Underline"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("underline");
                        }}
                      >
                        <Underline size={14} />
                      </button>

                      <span className="sxa-bl-tool-sep" />

                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Heading 2"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("formatBlock", "<h2>");
                        }}
                      >
                        H2
                      </button>
                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Heading 3"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("formatBlock", "<h3>");
                        }}
                      >
                        H3
                      </button>
                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Paragraph"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("formatBlock", "<p>");
                        }}
                      >
                        P
                      </button>

                      <span className="sxa-bl-tool-sep" />

                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Bullet List"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("insertUnorderedList");
                        }}
                      >
                        <List size={15} />
                      </button>
                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Numbered List"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("insertOrderedList");
                        }}
                      >
                        <ListOrdered size={15} />
                      </button>
                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Quote"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("formatBlock", "<blockquote>");
                        }}
                      >
                        <Quote size={14} />
                      </button>

                      <span className="sxa-bl-tool-sep" />

                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Insert Link"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleInsertLink();
                        }}
                      >
                        <Link2 size={14} />
                      </button>
                      <button
                        type="button"
                        className="sxa-bl-tool-btn"
                        title="Clear Formatting"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execCmd("removeFormat");
                        }}
                      >
                        <RemoveFormatting size={14} />
                      </button>
                    </div>

                    <div
                      id="blog-content"
                      ref={editorRef}
                      className="sxa-bl-editor-body"
                      contentEditable
                      suppressContentEditableWarning
                      data-placeholder="Write your full solar energy article here..."
                      onInput={(e) => {
                        const html = e.currentTarget.innerHTML;
                        setForm((prev) => ({ ...prev, content: html }));
                        if (error) setError("");
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SEO Card */}
            <div className="sxa-bl-card">
              <div className="sxa-bl-card-head">
                <h2>
                  <Search size={18} style={{ verticalAlign: "middle", marginRight: 6 }} />
                  SEO Settings
                </h2>
                <p>Optional metadata to improve search engine visibility.</p>
              </div>

              <div className="sxa-bl-form">
                <div className="sxa-bl-grid-2">
                  <div className="sxa-bl-field">
                    <label htmlFor="blog-meta-title">Meta Title</label>
                    <input
                      id="blog-meta-title"
                      type="text"
                      name="metaTitle"
                      placeholder="SEO title"
                      value={form.metaTitle}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="sxa-bl-field">
                    <label htmlFor="blog-keyword">Meta Keyword</label>
                    <input
                      id="blog-keyword"
                      type="text"
                      name="focusKeyword"
                      placeholder="e.g. rooftop solar, solar subsidy"
                      value={form.focusKeyword}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="sxa-bl-field">
                  <label htmlFor="blog-meta-desc">Meta Description</label>
                  <textarea
                    id="blog-meta-desc"
                    name="metaDescription"
                    rows={2}
                    placeholder="Brief description for search results..."
                    value={form.metaDescription}
                    onChange={handleChange}
                  />
                </div>

                <div className="sxa-bl-field">
                  <label htmlFor="blog-tags">
                    Tags ({tagsList.length})
                  </label>
                  <div className="sxa-bl-tag-row">
                    <input
                      id="blog-tags"
                      type="text"
                      placeholder="Type a tag and click Add Tag"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="sxa-bl-tag-add-btn"
                      onClick={handleAddTag}
                    >
                      <Plus size={15} /> Add Tag
                    </button>
                  </div>

                  {tagsList.length > 0 && (
                    <div className="sxa-bl-tag-list">
                      {tagsList.map((tag) => (
                        <span key={tag} className="sxa-bl-tag-chip">
                          #{tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            aria-label={`Remove ${tag}`}
                          >
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Publish, Category, Image */}
          <div className="sxa-bl-stack">
            <div className="sxa-bl-card">
              <div className="sxa-bl-card-head">
                <h2>Publish Details</h2>
                <p>Visibility, category, author, and date.</p>
              </div>

              <div className="sxa-bl-form">
                <div className="sxa-bl-status-box">
                  <div className="sxa-bl-status-meta">
                    <strong>
                      {form.status === "Published" ? (
                        <>
                          <Globe size={14} style={{ verticalAlign: "middle", marginRight: 5 }} />
                          Published
                        </>
                      ) : (
                        <>
                          <EyeOff size={14} style={{ verticalAlign: "middle", marginRight: 5 }} />
                          Draft
                        </>
                      )}
                    </strong>
                    <small>
                      {form.status === "Published"
                        ? "Visible on public website"
                        : "Hidden as draft"}
                    </small>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.status === "Published"}
                    className={`sxa-bl-switch ${
                      form.status === "Published" ? "is-on" : ""
                    }`}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        status:
                          prev.status === "Published" ? "Draft" : "Published",
                      }))
                    }
                  >
                    <span className="sxa-bl-switch-thumb" />
                  </button>
                </div>

                <div className="sxa-bl-field">
                  <label htmlFor="blog-category">
                    Category
                    <Link to="/admin/blog/category">+ Manage</Link>
                  </label>
                  <select
                    id="blog-category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories — add one first</option>
                    ) : (
                      categories.map((cat) => (
                        <option key={cat._id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))
                    )}
                    {form.category &&
                      !categories.some((c) => c.name === form.category) && (
                        <option value={form.category}>{form.category}</option>
                      )}
                  </select>
                </div>

                <div className="sxa-bl-field">
                  <label htmlFor="blog-author">Author</label>
                  <input
                    id="blog-author"
                    type="text"
                    name="author"
                    value={form.author}
                    onChange={handleChange}
                  />
                </div>

                <div className="sxa-bl-field">
                  <label htmlFor="blog-date">Publish Date</label>
                  <input
                    id="blog-date"
                    type="date"
                    name="publishDate"
                    value={form.publishDate}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Featured Image */}
            <div className="sxa-bl-card">
              <div className="sxa-bl-card-head">
                <h2>Featured Image</h2>
                <p>Any format • Stored in Backend/uploads/blog</p>
              </div>

              <div
                className={`sxa-bl-dropzone ${isDragging ? "is-dragging" : ""} ${
                  preview ? "has-img" : ""
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  applyFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                {preview ? (
                  <img src={preview} alt="Featured preview" />
                ) : (
                  <div className="sxa-bl-dz-empty">
                    <div className="sxa-bl-dz-icon">
                      <ImagePlus size={24} />
                    </div>
                    <h4>Drag & drop featured image</h4>
                    <p>or click to browse (Max 15 MB)</p>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_IMAGE_TYPES}
                  hidden
                  onChange={(e) => {
                    applyFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </div>

              {preview && (
                <div className="sxa-bl-dz-btns">
                  <button
                    type="button"
                    className="sxa-bl-btn-ghost"
                    style={{ flex: 1, height: 34, fontSize: 12 }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={13} /> Change
                  </button>
                  <button
                    type="button"
                    className="sxa-bl-btn-danger"
                    style={{ height: 34, fontSize: 12, padding: "0 12px" }}
                    onClick={() => {
                      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
                      setPreview("");
                      setImageFile(null);
                      if (editingBlog?.featuredImage) setRemoveExistingImage(true);
                    }}
                  >
                    <X size={13} /> Remove
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="sxa-bl-error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="sxa-bl-form-actions">
              <button
                type="button"
                className="sxa-bl-btn-ghost"
                onClick={handleReset}
                disabled={saving}
              >
                <RotateCcw size={15} /> Reset
              </button>
              <button
                type="submit"
                className="sxa-bl-btn-primary"
                style={{ flex: 1 }}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 size={15} className="sxa-bl-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    {editingBlog ? "Update Blog" : "Save Blog"}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
};

export default Addblog;
