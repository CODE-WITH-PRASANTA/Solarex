
import React, { useRef, useState } from "react";
import {
  FileText,
  ImagePlus,
  Upload,
  X,
  Type,
  Bold,
  Italic,
  List,
  ListOrdered,
  Link,
  Heading2,
  Quote,
  AlignLeft,
  Eye,
  Save,
  Send,
  CalendarDays,
  Search,
  Tag,
  UserRound,
  FolderOpen,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Plus,
} from "lucide-react";
import "./Addblog.css";

const initialForm = {
  title: "",
  slug: "",
  shortDescription: "",
  featuredImage: "",
  category: "",
  author: "",
  content: "",
  metaTitle: "",
  metaDescription: "",
  focusKeyword: "",
  tags: "",
  publishDate: "",
};

const categories = [
  "Solar Energy",
  "Solar Panels",
  "Solar Installation",
  "Solar Maintenance",
  "Renewable Energy",
  "Government Subsidy",
  "Energy Saving Tips",
  "Company Updates",
];

const Addblog = () => {
  const [form, setForm] = useState(initialForm);
  const [slugEdited, setSlugEdited] = useState(false);
  const [imageName, setImageName] = useState("");
  const [publishMode, setPublishMode] = useState("draft");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [showPreview, setShowPreview] = useState(false);

  const imageRef = useRef(null);
  const editorRef = useRef(null);

  const updateField = (name, value) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const createSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      ...(!slugEdited ? { slug: createSlug(value) } : {}),
    }));
  };

  const handleSlugChange = (value) => {
    setSlugEdited(true);
    updateField("slug", createSlug(value));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please upload a valid image file.");
      setMessageType("error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size should not exceed 5 MB.");
      setMessageType("error");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      updateField("featuredImage", reader.result);
      setImageName(file.name);
      setMessage("");
    };

    reader.readAsDataURL(file);
  };

  const insertFormatting = (before, after = before) => {
    const textarea = editorRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = form.content.substring(start, end);
    const replacement = `${before}${selectedText || "Your text"}${after}`;

    const updated =
      form.content.substring(0, start) +
      replacement +
      form.content.substring(end);

    updateField("content", updated);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + (selectedText || "Your text").length
      );
    });
  };

  const validateForm = (mode) => {
    if (!form.title.trim()) return "Please enter a blog title.";
    if (!form.slug.trim()) return "Please enter a URL slug.";

    if (mode !== "draft") {
      if (!form.shortDescription.trim()) {
        return "Please enter a short description.";
      }
      if (!form.featuredImage) {
        return "Please upload a featured image.";
      }
      if (!form.category) {
        return "Please select a blog category.";
      }
      if (!form.author.trim()) {
        return "Please enter the blog author.";
      }
      if (!form.content.trim()) {
        return "Please write your blog content.";
      }
    }

    if (mode === "schedule" && !form.publishDate) {
      return "Please select a date and time for scheduling.";
    }

    return "";
  };

  const handleSubmit = (mode) => {
    const error = validateForm(mode);

    if (error) {
      setMessage(error);
      setMessageType("error");
      return;
    }

    setPublishMode(mode);

    const blogData = {
      ...form,
      status: mode,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      createdAt: new Date().toISOString(),
    };

    console.log("Solarex Blog Data:", blogData);

    const statusText =
      mode === "draft"
        ? "Blog saved as draft successfully!"
        : mode === "schedule"
        ? "Blog scheduled successfully!"
        : "Blog published successfully!";

    setMessage(statusText);
    setMessageType("success");
  };

  const clearForm = () => {
    setForm(initialForm);
    setSlugEdited(false);
    setImageName("");
    setPublishMode("draft");
    setMessage("");
    if (imageRef.current) imageRef.current.value = "";
  };

  return (
    <section className="sxa-addblog">

      {/* PAGE HEADER */}
      <div className="sxa-addblog__header">
        <div>
          <div className="sxa-addblog__eyebrow">
            <FileText size={15} />
            BLOG MANAGEMENT
          </div>

          <h1>Create New Blog</h1>
          <p>
            Create, optimize and publish engaging solar energy articles.
          </p>
        </div>

        <button
          type="button"
          className="sxa-addblog__preview-btn"
          onClick={() => setShowPreview(true)}
        >
          <Eye size={17} />
          Preview Blog
        </button>
      </div>

      {/* SUCCESS / ERROR MESSAGE */}
      {message && (
        <div
          className={`sxa-addblog__alert ${
            messageType === "error" ? "is-error" : "is-success"
          }`}
        >
          {messageType === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}
          <span>{message}</span>
          <button type="button" onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <form
        className="sxa-addblog__layout"
        onSubmit={(e) => e.preventDefault()}
      >

        {/* MAIN CONTENT */}
        <div className="sxa-addblog__main">

          {/* BASIC INFORMATION */}
          <div className="sxa-addblog__section">
            <div className="sxa-addblog__section-heading">
              <div className="sxa-addblog__section-icon">
                <FileText size={19} />
              </div>
              <div>
                <h2>Basic Blog Information</h2>
                <p>Enter the main details of your blog post.</p>
              </div>
            </div>

            <div className="sxa-addblog__field">
              <label>
                Blog Title <span>*</span>
              </label>
              <input
                type="text"
                placeholder="Enter your blog title"
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
              />
              <small>Choose a clear and engaging blog title.</small>
            </div>

            <div className="sxa-addblog__field">
              <label>
                URL Slug <span>*</span>
              </label>
              <div className="sxa-addblog__slug">
                <span>Solarex.com/blog/</span>
                <input
                  type="text"
                  placeholder="your-blog-url"
                  value={form.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                />
              </div>
              <small>
                Automatically generated from your title. You can edit it.
              </small>
            </div>

            <div className="sxa-addblog__field">
              <label>
                Short Description <span>*</span>
              </label>
              <textarea
                rows="3"
                maxLength={250}
                placeholder="Write a short description about your blog..."
                value={form.shortDescription}
                onChange={(e) =>
                  updateField("shortDescription", e.target.value)
                }
              />
              <div className="sxa-addblog__counter">
                {form.shortDescription.length}/250 characters
              </div>
            </div>

            {/* FEATURED IMAGE */}
            <div className="sxa-addblog__field">
              <label>
                Blog Featured Image <span>*</span>
              </label>

              <div
                className={`sxa-addblog__image-upload ${
                  form.featuredImage ? "has-image" : ""
                }`}
                onClick={() => imageRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    const fakeEvent = {
                      target: { files: [file] },
                    };
                    handleImageUpload(fakeEvent);
                  }
                }}
              >
                {form.featuredImage ? (
                  <div className="sxa-addblog__image-preview">
                    <img src={form.featuredImage} alt="Blog featured" />
                    <div className="sxa-addblog__image-overlay">
                      <Upload size={20} />
                      <span>Change Featured Image</span>
                    </div>
                  </div>
                ) : (
                  <div className="sxa-addblog__upload-placeholder">
                    <div className="sxa-addblog__upload-icon">
                      <ImagePlus size={27} />
                    </div>
                    <h3>Upload Featured Image</h3>
                    <p>Drag and drop your image here or browse files</p>
                    <span>JPG, PNG, WEBP (Maximum 5 MB)</span>
                    <button type="button">
                      <Upload size={15} /> Choose Image
                    </button>
                  </div>
                )}
              </div>

              <input
                ref={imageRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={handleImageUpload}
              />

              {imageName && (
                <div className="sxa-addblog__file-name">
                  <ImagePlus size={15} />
                  {imageName}
                  <button
                    type="button"
                    onClick={() => {
                      updateField("featuredImage", "");
                      setImageName("");
                      if (imageRef.current) imageRef.current.value = "";
                    }}
                  >
                    <X size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* BLOG CONTENT */}
          <div className="sxa-addblog__section">
            <div className="sxa-addblog__section-heading">
              <div className="sxa-addblog__section-icon">
                <Type size={19} />
              </div>
              <div>
                <h2>Blog Content</h2>
                <p>Organize your article and write the full content.</p>
              </div>
            </div>

            <div className="sxa-addblog__content-grid">
              <div className="sxa-addblog__field">
                <label>
                  Select Category <span>*</span>
                </label>
                <div className="sxa-addblog__select-wrap">
                  <FolderOpen size={17} />
                  <select
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                  >
                    <option value="">Choose blog category</option>
                    {categories.map((category) => (
                      <option value={category} key={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sxa-addblog__field">
                <label>
                  Blog Author <span>*</span>
                </label>
                <div className="sxa-addblog__input-icon">
                  <UserRound size={17} />
                  <input
                    type="text"
                    placeholder="Enter author name"
                    value={form.author}
                    onChange={(e) => updateField("author", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* EDITOR */}
            <div className="sxa-addblog__field sxa-addblog__editor-field">
              <label>
                Blog Content <span>*</span>
              </label>

              <div className="sxa-addblog__editor">
                <div className="sxa-addblog__toolbar">
                  <button
                    type="button"
                    title="Heading"
                    onClick={() => insertFormatting("## ", "")}
                  >
                    <Heading2 size={17} />
                  </button>
                  <button
                    type="button"
                    title="Bold"
                    onClick={() => insertFormatting("**", "**")}
                  >
                    <Bold size={17} />
                  </button>
                  <button
                    type="button"
                    title="Italic"
                    onClick={() => insertFormatting("*", "*")}
                  >
                    <Italic size={17} />
                  </button>
                  <span></span>
                  <button
                    type="button"
                    title="Bullet list"
                    onClick={() => insertFormatting("- ", "")}
                  >
                    <List size={17} />
                  </button>
                  <button
                    type="button"
                    title="Numbered list"
                    onClick={() => insertFormatting("1. ", "")}
                  >
                    <ListOrdered size={17} />
                  </button>
                  <span></span>
                  <button
                    type="button"
                    title="Link"
                    onClick={() => insertFormatting("[", "](https://example.com)")}
                  >
                    <Link size={17} />
                  </button>
                  <button
                    type="button"
                    title="Quote"
                    onClick={() => insertFormatting("> ", "")}
                  >
                    <Quote size={17} />
                  </button>
                  <button
                    type="button"
                    title="Paragraph"
                    onClick={() => insertFormatting("\n\n", "")}
                  >
                    <AlignLeft size={17} />
                  </button>
                </div>

                <textarea
                  ref={editorRef}
                  rows="13"
                  placeholder="Start writing your blog content here...

Write an introduction, add headings, explain your topic and include useful information for your readers..."
                  value={form.content}
                  onChange={(e) => updateField("content", e.target.value)}
                />

                <div className="sxa-addblog__editor-footer">
                  <span>
                    <Type size={14} />
                    {form.content.length} characters
                  </span>
                  <span>Use the toolbar to format your content</span>
                </div>
              </div>
            </div>
          </div>

          {/* SEO SETTINGS */}
          <div className="sxa-addblog__section">
            <div className="sxa-addblog__section-heading">
              <div className="sxa-addblog__section-icon">
                <Search size={19} />
              </div>
              <div>
                <h2>SEO Settings</h2>
                <p>Optimize your blog for search engines.</p>
              </div>
            </div>

            <div className="sxa-addblog__field">
              <label>Meta Title</label>
              <input
                type="text"
                placeholder="Enter SEO meta title"
                maxLength={70}
                value={form.metaTitle}
                onChange={(e) => updateField("metaTitle", e.target.value)}
              />
              <div className="sxa-addblog__counter">
                {form.metaTitle.length}/70 characters
              </div>
            </div>

            <div className="sxa-addblog__field">
              <label>Meta Description</label>
              <textarea
                rows="3"
                maxLength={160}
                placeholder="Write a search engine meta description..."
                value={form.metaDescription}
                onChange={(e) =>
                  updateField("metaDescription", e.target.value)
                }
              />
              <div className="sxa-addblog__counter">
                {form.metaDescription.length}/160 characters
              </div>
            </div>

            <div className="sxa-addblog__content-grid">
              <div className="sxa-addblog__field">
                <label>Focus Keyword</label>
                <div className="sxa-addblog__input-icon">
                  <Search size={17} />
                  <input
                    type="text"
                    placeholder="e.g. Solar energy"
                    value={form.focusKeyword}
                    onChange={(e) =>
                      updateField("focusKeyword", e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="sxa-addblog__field">
                <label>Tags</label>
                <div className="sxa-addblog__input-icon">
                  <Tag size={17} />
                  <input
                    type="text"
                    placeholder="Solar, Energy, Panels"
                    value={form.tags}
                    onChange={(e) => updateField("tags", e.target.value)}
                  />
                </div>
                <small>Separate multiple tags using commas.</small>
              </div>
            </div>
          </div>
        </div>

        {/* SIDEBAR */}
        <aside className="sxa-addblog__sidebar">

          {/* PUBLISH SETTINGS */}
          <div className="sxa-addblog__side-card">
            <div className="sxa-addblog__side-heading">
              <Send size={18} />
              <h3>Publish Settings</h3>
            </div>

            <div className="sxa-addblog__publish-options">
              <label
                className={`sxa-addblog__publish-option ${
                  publishMode === "draft" ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="publishMode"
                  checked={publishMode === "draft"}
                  onChange={() => setPublishMode("draft")}
                />
                <span className="sxa-addblog__radio"></span>
                <span className="sxa-addblog__publish-text">
                  <strong>Save to Draft</strong>
                  <small>Save without publishing</small>
                </span>
                <Save size={17} />
              </label>

              <label
                className={`sxa-addblog__publish-option ${
                  publishMode === "publish" ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="publishMode"
                  checked={publishMode === "publish"}
                  onChange={() => setPublishMode("publish")}
                />
                <span className="sxa-addblog__radio"></span>
                <span className="sxa-addblog__publish-text">
                  <strong>Publish Now</strong>
                  <small>Make your blog live</small>
                </span>
                <Send size={17} />
              </label>

              <label
                className={`sxa-addblog__publish-option ${
                  publishMode === "schedule" ? "active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="publishMode"
                  checked={publishMode === "schedule"}
                  onChange={() => setPublishMode("schedule")}
                />
                <span className="sxa-addblog__radio"></span>
                <span className="sxa-addblog__publish-text">
                  <strong>Schedule</strong>
                  <small>Publish at a later time</small>
                </span>
                <CalendarDays size={17} />
              </label>
            </div>

            {publishMode === "schedule" && (
              <div className="sxa-addblog__schedule">
                <label>Select Publish Date & Time</label>
                <div className="sxa-addblog__input-icon">
                  <Clock3 size={17} />
                  <input
                    type="datetime-local"
                    value={form.publishDate}
                    onChange={(e) =>
                      updateField("publishDate", e.target.value)
                    }
                    min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                      .toISOString()
                      .slice(0, 16)}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              className="sxa-addblog__publish-btn"
              onClick={() => handleSubmit(publishMode)}
            >
              {publishMode === "draft" ? (
                <><Save size={17} /> Save to Draft</>
              ) : publishMode === "schedule" ? (
                <><CalendarDays size={17} /> Schedule Blog</>
              ) : (
                <><Send size={17} /> Publish Now</>
              )}
            </button>

            <p className="sxa-addblog__publish-note">
              Review your blog details before publishing.
            </p>
          </div>

          {/* BLOG SUMMARY */}
          <div className="sxa-addblog__side-card">
            <div className="sxa-addblog__side-heading">
              <Eye size={18} />
              <h3>Blog Summary</h3>
            </div>

            <div className="sxa-addblog__summary">
              <div>
                <span>Blog Title</span>
                <strong>{form.title || "Not added yet"}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>{form.category || "Not selected"}</strong>
              </div>
              <div>
                <span>Author</span>
                <strong>{form.author || "Not assigned"}</strong>
              </div>
              <div>
                <span>Content Length</span>
                <strong>{form.content.length} characters</strong>
              </div>
              <div>
                <span>Featured Image</span>
                <strong>
                  {form.featuredImage ? "Uploaded" : "Not uploaded"}
                </strong>
              </div>
            </div>
          </div>

          {/* QUICK TIP */}
          <div className="sxa-addblog__tip">
            <div><Plus size={17} /></div>
            <h3>Blog Publishing Tip</h3>
            <p>
              Use a clear title, relevant keywords and a high-quality featured
              image to make your article more engaging.
            </p>
          </div>

          <button
            type="button"
            className="sxa-addblog__reset-btn"
            onClick={clearForm}
          >
            <X size={16} /> Clear All Fields
          </button>
        </aside>
      </form>

      {/* PREVIEW MODAL */}
      {showPreview && (
        <div
          className="sxa-addblog__preview-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowPreview(false);
          }}
        >
          <div className="sxa-addblog__preview-modal">
            <div className="sxa-addblog__preview-head">
              <div>
                <span>BLOG PREVIEW</span>
                <h2>Article Preview</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                aria-label="Close preview"
              >
                <X size={21} />
              </button>
            </div>

            {form.featuredImage && (
              <img
                className="sxa-addblog__preview-image"
                src={form.featuredImage}
                alt={form.title || "Blog featured image"}
              />
            )}

            <div className="sxa-addblog__preview-body">
              <span className="sxa-addblog__preview-category">
                {form.category || "Blog Category"}
              </span>
              <h1>{form.title || "Your Blog Title"}</h1>
              <p className="sxa-addblog__preview-description">
                {form.shortDescription || "Your short description will appear here."}
              </p>
              <div className="sxa-addblog__preview-author">
                <UserRound size={16} />
                {form.author || "Blog Author"}
              </div>
              <div className="sxa-addblog__preview-content">
                {form.content || "Your blog content will appear here."}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Addblog;
