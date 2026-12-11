
import React, { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Edit3,
  Trash2,
  X,
  CalendarDays,
  Tag,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Image as ImageIcon,
  ChevronDown,
  Newspaper,
  ArrowUpDown,
  Upload,
  Globe,
} from "lucide-react";
import "./ManageBlog.css";

const initialBlogs = [
  {
    id: 1,
    title: "Benefits of Installing Solar Panels at Home",
    category: "Solar Energy",
    author: "Solarex Team",
    date: "2026-11-28",
    status: "Published",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=85",
    excerpt:
      "Discover how solar energy can reduce electricity bills and create a cleaner, more sustainable future for your home.",
    content:
      "Solar energy is one of the most effective ways to reduce electricity expenses while contributing to a greener environment. Installing solar panels at home allows homeowners to generate clean electricity, reduce dependence on conventional power sources, and benefit from long-term savings.",
  },
  {
    id: 2,
    title: "Understanding On-Grid and Off-Grid Solar Systems",
    category: "Solar Guide",
    author: "Solarex Team",
    date: "2026-11-22",
    status: "Published",
    image:
      "https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=900&q=85",
    excerpt:
      "A practical guide to understanding the difference between on-grid and off-grid solar installations.",
    content:
      "On-grid solar systems are connected to the electricity grid, while off-grid systems operate independently using battery storage. The right choice depends on your electricity needs, location, budget, and power backup requirements.",
  },
  {
    id: 3,
    title: "How Solar Subsidies Make Clean Energy Affordable",
    category: "Government Schemes",
    author: "Solarex Team",
    date: "2026-12-01",
    status: "Draft",
    image:
      "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=85",
    excerpt:
      "Learn about solar subsidy opportunities and how eligible homeowners can benefit from government support.",
    content:
      "Government solar subsidy schemes can help eligible homeowners reduce the initial cost of solar installation. Always verify the current eligibility criteria and application process through official government portals.",
  },
  {
    id: 4,
    title: "Solar Panel Maintenance: Tips for Better Performance",
    category: "Maintenance",
    author: "Solarex Team",
    date: "2026-10-18",
    status: "Published",
    image:
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=900&q=85",
    excerpt:
      "Simple maintenance practices that help your solar panels perform efficiently throughout the year.",
    content:
      "Regular inspections, cleaning when necessary, and monitoring system performance can help maintain solar panel efficiency. Professional servicing is recommended whenever electrical or structural issues are suspected.",
  },
];

const emptyForm = {
  title: "",
  category: "Solar Energy",
  author: "Solarex Team",
  date: new Date().toISOString().slice(0, 10),
  status: "Draft",
  image: "",
  excerpt: "",
  content: "",
};

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function ManageBlog() {
  const [blogs, setBlogs] = useState(initialBlogs);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  const [activeModal, setActiveModal] = useState(null);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [notice, setNotice] = useState("");

  const categories = [
    "Solar Energy",
    "Solar Guide",
    "Maintenance",
    "Government Schemes",
    "Technology",
    "Company News",
  ];

  const stats = useMemo(
    () => ({
      total: blogs.length,
      published: blogs.filter((blog) => blog.status === "Published").length,
      drafts: blogs.filter((blog) => blog.status === "Draft").length,
      categories: new Set(blogs.map((blog) => blog.category)).size,
    }),
    [blogs]
  );

  const filteredBlogs = useMemo(() => {
    let result = blogs.filter((blog) => {
      const matchesSearch =
        blog.title.toLowerCase().includes(search.toLowerCase()) ||
        blog.category.toLowerCase().includes(search.toLowerCase()) ||
        blog.author.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" || blog.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || blog.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    result.sort((a, b) =>
      sortOrder === "newest"
        ? new Date(b.date) - new Date(a.date)
        : new Date(a.date) - new Date(b.date)
    );

    return result;
  }, [blogs, search, categoryFilter, statusFilter, sortOrder]);

  const updateField = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice("Please select a valid image file.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const closeModal = () => {
    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setActiveModal(null);
    setSelectedBlog(null);
    setFormData(emptyForm);
    setImagePreview("");
    setImageFile(null);
  };

  const openAddModal = () => {
    setFormData({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setImagePreview("");
    setImageFile(null);
    setActiveModal("add");
  };

  const openEditModal = (blog) => {
    setSelectedBlog(blog);
    setFormData({
      title: blog.title,
      category: blog.category,
      author: blog.author,
      date: blog.date,
      status: blog.status,
      image: blog.image,
      excerpt: blog.excerpt,
      content: blog.content,
    });
    setImagePreview(blog.image);
    setImageFile(null);
    setActiveModal("edit");
  };

  const openViewModal = (blog) => {
    setSelectedBlog(blog);
    setActiveModal("view");
  };

  const saveBlog = (e) => {
    e.preventDefault();

    const finishSave = (image) => {
      const blogData = {
        ...formData,
        image: image || formData.image,
      };

      if (activeModal === "edit" && selectedBlog) {
        setBlogs((prev) =>
          prev.map((blog) =>
            blog.id === selectedBlog.id ? { ...blog, ...blogData } : blog
          )
        );
        setNotice("Blog updated successfully!");
      } else {
        setBlogs((prev) => [
          { ...blogData, id: Date.now() },
          ...prev,
        ]);
        setNotice("New blog added successfully!");
      }

      closeModal();
      window.setTimeout(() => setNotice(""), 3000);
    };

    if (imageFile) {
      const reader = new FileReader();
      reader.onload = () => finishSave(reader.result);
      reader.readAsDataURL(imageFile);
    } else {
      finishSave(formData.image);
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    setBlogs((prev) => prev.filter((blog) => blog.id !== deleteTarget.id));
    setDeleteTarget(null);
    setNotice("Blog deleted successfully!");
    window.setTimeout(() => setNotice(""), 3000);
  };

  const toggleStatus = (id) => {
    setBlogs((prev) =>
      prev.map((blog) =>
        blog.id === id
          ? {
              ...blog,
              status:
                blog.status === "Published" ? "Draft" : "Published",
            }
          : blog
      )
    );
  };

  return (
    <div className="sxb-manage">
      <div className="sxb-manage__intro">
        <div>
          <span className="sxb-manage__eyebrow">
            <Newspaper size={15} /> CONTENT MANAGEMENT
          </span>
          <h1>Manage Blogs</h1>
          <p>Create, organize and manage your website articles.</p>
        </div>

        <button className="sxb-btn sxb-btn--primary" onClick={openAddModal}>
          <Plus size={18} /> Add New Blog
        </button>
      </div>

      {notice && (
        <div className="sxb-notice">
          <CheckCircle2 size={18} /> {notice}
          <button onClick={() => setNotice("")} aria-label="Close notification">
            <X size={17} />
          </button>
        </div>
      )}

      <div className="sxb-stats">
        <div className="sxb-stat">
          <span className="sxb-stat__icon sxb-stat__icon--orange">
            <FileText size={21} />
          </span>
          <div>
            <p>Total Blogs</p>
            <h2>{stats.total}</h2>
          </div>
          <span className="sxb-stat__label">All articles</span>
        </div>

        <div className="sxb-stat">
          <span className="sxb-stat__icon sxb-stat__icon--green">
            <Globe size={21} />
          </span>
          <div>
            <p>Published</p>
            <h2>{stats.published}</h2>
          </div>
          <span className="sxb-stat__label">Live articles</span>
        </div>

        <div className="sxb-stat">
          <span className="sxb-stat__icon sxb-stat__icon--blue">
            <Clock size={21} />
          </span>
          <div>
            <p>Drafts</p>
            <h2>{stats.drafts}</h2>
          </div>
          <span className="sxb-stat__label">Unpublished</span>
        </div>

        <div className="sxb-stat">
          <span className="sxb-stat__icon sxb-stat__icon--purple">
            <Tag size={21} />
          </span>
          <div>
            <p>Categories</p>
            <h2>{stats.categories}</h2>
          </div>
          <span className="sxb-stat__label">Content groups</span>
        </div>
      </div>

      <section className="sxb-content">
        <div className="sxb-content__heading">
          <div>
            <h2>All Blog Articles</h2>
            <p>Manage and track your published content</p>
          </div>
          <span className="sxb-count">{filteredBlogs.length} Articles</span>
        </div>

        <div className="sxb-toolbar">
          <div className="sxb-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by title, category or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </div>

          <div className="sxb-filters">
            <label className="sxb-select">
              <Tag size={15} />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>

            <label className="sxb-select">
              <CheckCircle2 size={15} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
              <ChevronDown size={15} />
            </label>

            <button
              className="sxb-sort"
              onClick={() =>
                setSortOrder((prev) =>
                  prev === "newest" ? "oldest" : "newest"
                )
              }
            >
              <ArrowUpDown size={16} />
              {sortOrder === "newest" ? "Newest" : "Oldest"}
            </button>
          </div>
        </div>

        {filteredBlogs.length > 0 ? (
          <div className="sxb-grid">
            {filteredBlogs.map((blog) => (
              <article className="sxb-card" key={blog.id}>
                <div className="sxb-card__image">
                  <img src={blog.image} alt={blog.title} />
                  <span
                    className={`sxb-status ${
                      blog.status === "Published"
                        ? "sxb-status--published"
                        : "sxb-status--draft"
                    }`}
                  >
                    <span />
                    {blog.status}
                  </span>
                  <span className="sxb-card__category">{blog.category}</span>
                </div>

                <div className="sxb-card__body">
                  <div className="sxb-card__meta">
                    <span>
                      <CalendarDays size={14} /> {formatDate(blog.date)}
                    </span>
                    <span>
                      <Globe size={14} /> {blog.author}
                    </span>
                  </div>

                  <h3>{blog.title}</h3>
                  <p className="sxb-card__excerpt">{blog.excerpt}</p>

                  <div className="sxb-card__footer">
                    <button
                      className="sxb-card__view"
                      onClick={() => openViewModal(blog)}
                    >
                      <Eye size={16} /> View Details
                    </button>

                    <div className="sxb-card__actions">
                      <button
                        title="Edit blog"
                        onClick={() => openEditModal(blog)}
                        aria-label="Edit blog"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        className="sxb-delete-icon"
                        title="Delete blog"
                        onClick={() => setDeleteTarget(blog)}
                        aria-label="Delete blog"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <button
                    className={`sxb-publish-toggle ${
                      blog.status === "Published"
                        ? "sxb-publish-toggle--live"
                        : ""
                    }`}
                    onClick={() => toggleStatus(blog.id)}
                  >
                    {blog.status === "Published"
                      ? "Move to Draft"
                      : "Publish Article"}
                    <Globe size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="sxb-empty">
            <span><Newspaper size={32} /></span>
            <h3>No blogs found</h3>
            <p>Try changing your search or filters.</p>
            <button
              className="sxb-btn sxb-btn--primary"
              onClick={openAddModal}
            >
              <Plus size={17} /> Create Your First Blog
            </button>
          </div>
        )}
      </section>

      {activeModal === "view" && selectedBlog && (
        <div className="sxb-overlay" onMouseDown={closeModal}>
          <div
            className="sxb-modal sxb-view-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="sxb-modal__header">
              <div>
                <span className="sxb-modal__eyebrow">BLOG PREVIEW</span>
                <h2>Article Details</h2>
              </div>
              <button onClick={closeModal} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="sxb-view-content">
              <img src={selectedBlog.image} alt={selectedBlog.title} />
              <span className="sxb-view-category">{selectedBlog.category}</span>
              <h2>{selectedBlog.title}</h2>
              <div className="sxb-view-meta">
                <span><CalendarDays size={15} /> {formatDate(selectedBlog.date)}</span>
                <span><Globe size={15} /> {selectedBlog.author}</span>
                <span className="sxb-view-status">{selectedBlog.status}</span>
              </div>
              <h4>Short Description</h4>
              <p>{selectedBlog.excerpt}</p>
              <h4>Article Content</h4>
              <p>{selectedBlog.content}</p>
            </div>

            <div className="sxb-modal__footer">
              <button className="sxb-btn sxb-btn--light" onClick={closeModal}>
                Close
              </button>
              <button
                className="sxb-btn sxb-btn--primary"
                onClick={() => openEditModal(selectedBlog)}
              >
                <Edit3 size={16} /> Edit Article
              </button>
            </div>
          </div>
        </div>
      )}

      {(activeModal === "add" || activeModal === "edit") && (
        <div className="sxb-overlay" onMouseDown={closeModal}>
          <form
            className="sxb-modal sxb-form-modal"
            onSubmit={saveBlog}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="sxb-modal__header">
              <div>
                <span className="sxb-modal__eyebrow">CONTENT MANAGEMENT</span>
                <h2>{activeModal === "edit" ? "Edit Blog" : "Add New Blog"}</h2>
                <p>Enter your article details below.</p>
              </div>
              <button type="button" onClick={closeModal} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="sxb-form-content">
              <div className="sxb-form-section">
                <h3><FileText size={17} /> Basic Information</h3>

                <label className="sxb-field sxb-field--full">
                  Blog Title <span>*</span>
                  <input
                    name="title"
                    value={formData.title}
                    onChange={updateField}
                    placeholder="Enter an attractive blog title"
                    required
                  />
                </label>

                <div className="sxb-form-row">
                  <label className="sxb-field">
                    Category <span>*</span>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={updateField}
                      required
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="sxb-field">
                    Author Name
                    <input
                      name="author"
                      value={formData.author}
                      onChange={updateField}
                      placeholder="Author name"
                    />
                  </label>
                </div>

                <div className="sxb-form-row">
                  <label className="sxb-field">
                    Publish Date <span>*</span>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={updateField}
                      required
                    />
                  </label>

                  <label className="sxb-field">
                    Article Status
                    <select
                      name="status"
                      value={formData.status}
                      onChange={updateField}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Published">Published</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="sxb-form-section">
                <h3><ImageIcon size={17} /> Featured Image</h3>

                <label className="sxb-upload">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Blog preview" />
                  ) : (
                    <div className="sxb-upload__placeholder">
                      <Upload size={25} />
                      <strong>Upload Featured Image</strong>
                      <span>JPG, PNG or WEBP image</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                  <span className="sxb-upload__edit">
                    <Edit3 size={14} /> Change Image
                  </span>
                </label>
              </div>

              <div className="sxb-form-section">
                <h3><FileText size={17} /> Article Content</h3>

                <label className="sxb-field sxb-field--full">
                  Short Description <span>*</span>
                  <textarea
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={updateField}
                    placeholder="Write a short description for the blog card..."
                    rows="3"
                    required
                  />
                </label>

                <label className="sxb-field sxb-field--full">
                  Full Article Content <span>*</span>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={updateField}
                    placeholder="Write your complete blog article here..."
                    rows="7"
                    required
                  />
                </label>
              </div>
            </div>

            <div className="sxb-modal__footer">
              <button
                type="button"
                className="sxb-btn sxb-btn--light"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button type="submit" className="sxb-btn sxb-btn--primary">
                <CheckCircle2 size={17} />
                {activeModal === "edit" ? "Save Changes" : "Create Blog"}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div
          className="sxb-delete-overlay"
          onMouseDown={() => setDeleteTarget(null)}
        >
          <div
            className="sxb-delete-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              className="sxb-delete-close"
              onClick={() => setDeleteTarget(null)}
              aria-label="Close"
            >
              <X size={19} />
            </button>

            <div className="sxb-delete-illustration">
              <span className="sxb-delete-ring sxb-delete-ring--one" />
              <span className="sxb-delete-ring sxb-delete-ring--two" />
              <div className="sxb-delete-icon">
                <Trash2 size={29} />
              </div>
            </div>

            <span className="sxb-delete-eyebrow">DELETE ARTICLE</span>
            <h2>Are you absolutely sure?</h2>
            <p>
              You're about to permanently delete this blog article:
            </p>

            <div className="sxb-delete-preview">
              <div className="sxb-delete-preview__image">
                {deleteTarget.image ? (
                  <img src={deleteTarget.image} alt="" />
                ) : (
                  <FileText size={21} />
                )}
              </div>
              <div>
                <strong>{deleteTarget.title}</strong>
                <span>{deleteTarget.category} · {deleteTarget.status}</span>
              </div>
            </div>

            <div className="sxb-delete-warning">
              <AlertTriangle size={16} />
              This action cannot be undone.
            </div>

            <div className="sxb-delete-actions">
              <button
                className="sxb-btn sxb-btn--light"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                className="sxb-btn sxb-btn--danger"
                onClick={confirmDelete}
              >
                <Trash2 size={16} /> Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
