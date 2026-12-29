import React, { useCallback, useEffect, useState } from "react";
import {
  Tag,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import "./BlogAdmin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const API_URL = `${API_BASE}/api/categories`;

const emptyForm = {
  name: "",
  description: "",
  status: "Active",
};

const BlogCategory = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, text) => {
    setToast({ type, text, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to load categories");
      setCategories(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast("error", err.message || "Could not connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast("error", "Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
          status: form.status,
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to save category");

      if (editingId) {
        setCategories((prev) =>
          prev.map((c) => (c._id === result.data._id ? result.data : c))
        );
        showToast("success", "Category updated successfully!");
      } else {
        setCategories((prev) => [...prev, result.data]);
        showToast("success", "Category created successfully!");
      }

      setEditingId(null);
      setForm(emptyForm);
    } catch (err) {
      showToast("error", err.message || "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name || "",
      description: cat.description || "",
      status: cat.status || "Active",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleStatus = async (cat) => {
    const nextStatus = cat.status === "Active" ? "Inactive" : "Active";
    try {
      setTogglingId(cat._id);
      const res = await fetch(`${API_URL}/${cat._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      setCategories((prev) =>
        prev.map((c) => (c._id === cat._id ? result.data : c))
      );
      showToast(
        "success",
        `"${cat.name}" marked as ${nextStatus}`
      );
    } catch (err) {
      showToast("error", err.message || "Could not update category status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      const res = await fetch(`${API_URL}/${cat._id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete category");
      setCategories((prev) => prev.filter((c) => c._id !== cat._id));
      if (editingId === cat._id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      showToast("success", `Category "${cat.name}" deleted`);
    } catch (err) {
      showToast("error", err.message || "Failed to delete category");
    }
  };

  const filtered = categories.filter((c) =>
    `${c.name} ${c.slug} ${c.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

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
            <Tag size={13} /> BLOG MANAGEMENT
          </span>
          <h1>Blog Categories</h1>
          <p>
            Create and manage categories. Active categories automatically appear
            inside the Add Blog dropdown.
          </p>
        </div>
        <button
          type="button"
          className="sxa-bl-refresh"
          onClick={fetchCategories}
          disabled={loading}
          title="Refresh categories"
        >
          <RefreshCw size={16} className={loading ? "sxa-bl-spin" : ""} />
        </button>
      </header>

      <div className="sxa-bl-cat-layout">
        {/* Form Card */}
        <div className="sxa-bl-card">
          <div className="sxa-bl-card-head">
            <h2>{editingId ? "Edit Category" : "Add New Category"}</h2>
            <p>
              {editingId
                ? "Update category name, description, or status."
                : "Add a topic to organize your solar energy articles."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="sxa-bl-form">
            <div className="sxa-bl-field">
              <label htmlFor="cat-name">
                Category Name <span>*</span>
              </label>
              <input
                id="cat-name"
                type="text"
                placeholder="e.g. Solar Subsidy"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </div>

            <div className="sxa-bl-field">
              <label htmlFor="cat-desc">Description</label>
              <textarea
                id="cat-desc"
                rows={3}
                placeholder="Short summary for this category..."
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>

            <div className="sxa-bl-status-box">
              <div className="sxa-bl-status-meta">
                <strong>{form.status === "Active" ? "Active" : "Inactive"}</strong>
                <small>
                  {form.status === "Active"
                    ? "Visible in Add Blog dropdown"
                    : "Hidden from Add Blog dropdown"}
                </small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.status === "Active"}
                className={`sxa-bl-switch ${
                  form.status === "Active" ? "is-on" : ""
                }`}
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    status: prev.status === "Active" ? "Inactive" : "Active",
                  }))
                }
              >
                <span className="sxa-bl-switch-thumb" />
              </button>
            </div>

            <div className="sxa-bl-form-actions">
              {editingId && (
                <button
                  type="button"
                  className="sxa-bl-btn-ghost"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  <RotateCcw size={15} /> Cancel
                </button>
              )}
              <button type="submit" className="sxa-bl-btn-primary" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 size={15} className="sxa-bl-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    {editingId ? "Update Category" : "Add Category"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Table Card */}
        <div className="sxa-bl-card">
          <div className="sxa-bl-list-head">
            <div>
              <h2>All Categories ({filtered.length})</h2>
              <p>Click edit to update or delete unused categories.</p>
            </div>
            <div className="sxa-bl-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="sxa-bl-center">
              <Loader2 size={22} className="sxa-bl-spin" /> Loading categories...
            </div>
          ) : filtered.length === 0 ? (
            <div className="sxa-bl-empty">
              <Tag size={34} />
              <h3>No categories yet</h3>
              <p>Create your first blog category using the form on the left.</p>
            </div>
          ) : (
            <div className="sxa-bl-table-wrap">
              <table className="sxa-bl-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((cat) => (
                    <tr key={cat._id}>
                      <td>
                        <strong>{cat.name}</strong>
                        {cat.description && (
                          <small className="sxa-bl-sub">{cat.description}</small>
                        )}
                      </td>
                      <td>
                        <code className="sxa-bl-slug">/{cat.slug}</code>
                      </td>
                      <td>
                        <div className="sxa-bl-toggle-wrap">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={cat.status === "Active"}
                            disabled={togglingId === cat._id}
                            className={`sxa-bl-switch ${
                              cat.status === "Active" ? "is-on" : ""
                            }`}
                            onClick={() => handleToggleStatus(cat)}
                            title={
                              cat.status === "Active"
                                ? "Click to deactivate"
                                : "Click to activate"
                            }
                          >
                            <span className="sxa-bl-switch-thumb" />
                          </button>
                          <span
                            className={
                              cat.status === "Active" ? "is-live" : "is-draft"
                            }
                          >
                            {togglingId === cat._id ? "..." : cat.status}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="sxa-bl-row-actions">
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => handleEdit(cat)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="is-danger"
                            title="Delete"
                            onClick={() => handleDelete(cat)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default BlogCategory;
