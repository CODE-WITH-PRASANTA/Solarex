import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Users,
  Search,
  Pencil,
  Trash2,
  X,
  Mail,
  Phone,
  BriefcaseBusiness,
  Camera,
  Upload,
  UserRound,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ImagePlus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import "./Teammanagement.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const TEAM_API = `${API_BASE}/api/team`;

const emptyForm = {
  name: "",
  designation: "",
  phone: "",
  email: "",
};

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http://") || image.startsWith("https://") || image.startsWith("data:")) {
    return image;
  }
  return `${API_BASE}${image}`;
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "SX";

const Teammanagement = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [editingMember, setEditingMember] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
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

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(TEAM_API);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to load team members");
      setMembers(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast("error", err.message || "Unable to connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Lock body scroll & close on Escape when any modal is open
  useEffect(() => {
    const anyModalOpen = showForm || Boolean(deleteTarget);
    if (!anyModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (deleteTarget && !deleting) setDeleteTarget(null);
        else if (showForm && !saving) closeForm();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showForm, deleteTarget, saving, deleting]);

  // Clean up object URL previews
  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const designations = useMemo(() => {
    const set = new Set(members.map((m) => m.designation).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [members]);

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return members.filter((member) => {
      const matchesRole =
        selectedRole === "All" || member.designation === selectedRole;
      const matchesQuery =
        !query ||
        `${member.name} ${member.designation} ${member.email} ${member.phone}`
          .toLowerCase()
          .includes(query);
      return matchesRole && matchesQuery;
    });
  }, [members, search, selectedRole]);

  const stats = useMemo(() => {
    const total = members.length;
    const roles = new Set(members.map((m) => m.designation).filter(Boolean)).size;
    const withPhotos = members.filter((m) => Boolean(m.image)).length;
    return { total, roles, withPhotos };
  }, [members]);

  const applySelectedFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image size must be less than 5 MB.");
      return;
    }

    if (preview && preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setRemoveExistingImage(false);
    setFormError("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    applySelectedFile(file);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    applySelectedFile(file);
  };

  const handleRemoveImage = () => {
    if (preview && preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    setImageFile(null);
    setPreview("");
    if (editingMember?.image) {
      setRemoveExistingImage(true);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError("");
  };

  const openAddForm = () => {
    setEditingMember(null);
    setFormData(emptyForm);
    setImageFile(null);
    setPreview("");
    setRemoveExistingImage(false);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (member) => {
    setEditingMember(member);
    setFormData({
      name: member.name || "",
      designation: member.designation || "",
      phone: member.phone || "",
      email: member.email || "",
    });
    setImageFile(null);
    setPreview(getImageUrl(member.image));
    setRemoveExistingImage(false);
    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    if (preview && preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    setShowForm(false);
    setEditingMember(null);
    setFormData(emptyForm);
    setImageFile(null);
    setPreview("");
    setRemoveExistingImage(false);
    setFormError("");
    setIsDragging(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const designation = formData.designation.trim();
    const phone = formData.phone.trim();
    const email = formData.email.trim();

    if (!name || !designation) {
      setFormError("Please enter the team member name and designation.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setFormError("Please enter a valid 10-digit contact number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    const payload = new FormData();
    payload.append("name", name);
    payload.append("designation", designation);
    payload.append("phone", phone);
    payload.append("email", email);
    if (imageFile) {
      payload.append("image", imageFile);
    } else if (removeExistingImage) {
      payload.append("removeImage", "true");
    }

    try {
      setSaving(true);
      setFormError("");

      const isEdit = Boolean(editingMember?._id);
      const url = isEdit ? `${TEAM_API}/${editingMember._id}` : TEAM_API;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: payload,
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to save team member");
      }

      if (isEdit) {
        setMembers((prev) =>
          prev.map((m) => (m._id === result.data._id ? result.data : m))
        );
        showToast("success", "Team member updated successfully");
      } else {
        setMembers((prev) => [result.data, ...prev]);
        showToast("success", "Team member added successfully");
      }

      closeForm();
    } catch (err) {
      setFormError(err.message || "Could not save team member. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    try {
      setDeleting(true);
      const res = await fetch(`${TEAM_API}/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to delete team member");
      }

      setMembers((prev) => prev.filter((m) => m._id !== deleteTarget._id));
      showToast("success", `${deleteTarget.name} removed from team`);
      setDeleteTarget(null);
    } catch (err) {
      showToast("error", err.message || "Failed to delete team member");
    } finally {
      setDeleting(false);
    }
  };

  const formModal =
    showForm &&
    createPortal(
      <div
        className="sxa-tm-portal-backdrop"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !saving) closeForm();
        }}
      >
        <div
          className="sxa-tm-portal-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sxa-tm-modal-title"
        >
          <div className="sxa-tm-modal-accent" />

          <div className="sxa-tm-modal-head">
            <div>
              <span className="sxa-tm-modal-eyebrow">
                <Sparkles size={12} /> SOLAREX TEAM DIRECTORY
              </span>
              <h2 id="sxa-tm-modal-title">
                {editingMember ? "Update Team Member" : "Add New Team Member"}
              </h2>
              <p>
                {editingMember
                  ? "Refine member details or update their profile portrait."
                  : "Photos are automatically optimized with Sharp and synced live to the website."}
              </p>
            </div>
            <button
              type="button"
              className="sxa-tm-modal-close"
              onClick={closeForm}
              disabled={saving}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="sxa-tm-modal-form">
            <div
              className={`sxa-tm-upload-zone ${isDragging ? "is-dragging" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="sxa-tm-upload-avatar">
                {preview ? (
                  <img src={preview} alt="Profile preview" />
                ) : (
                  <UserRound size={36} />
                )}
                <button
                  type="button"
                  className="sxa-tm-upload-cam"
                  onClick={() => fileInputRef.current?.click()}
                  title="Choose photo"
                >
                  <Camera size={14} />
                </button>
              </div>

              <div className="sxa-tm-upload-copy">
                <h4>Profile Portrait</h4>
                <p>
                  Drag & drop an image here, or browse from your device.
                  <br />
                  <span>JPG, PNG, or WebP • Max 5 MB • Auto-cropped to WebP</span>
                </p>

                <div className="sxa-tm-upload-btns">
                  <button
                    type="button"
                    className="sxa-tm-btn-upload"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={14} />
                    {preview ? "Change Photo" : "Upload Photo"}
                  </button>

                  {preview && (
                    <button
                      type="button"
                      className="sxa-tm-btn-remove-img"
                      onClick={handleRemoveImage}
                    >
                      <X size={14} /> Remove
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageChange}
                />
              </div>
            </div>

            <div className="sxa-tm-form-grid">
              <div className="sxa-tm-field">
                <label htmlFor="tm-name">
                  Full Name <span>*</span>
                </label>
                <div className="sxa-tm-input-wrap">
                  <UserRound size={16} />
                  <input
                    id="tm-name"
                    type="text"
                    name="name"
                    placeholder="e.g. Rahul Sharma"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="sxa-tm-field">
                <label htmlFor="tm-designation">
                  Designation <span>*</span>
                </label>
                <div className="sxa-tm-input-wrap">
                  <BriefcaseBusiness size={16} />
                  <input
                    id="tm-designation"
                    type="text"
                    name="designation"
                    placeholder="e.g. Solar Engineer"
                    value={formData.designation}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="sxa-tm-field">
                <label htmlFor="tm-phone">
                  Contact Number <span>*</span>
                </label>
                <div className="sxa-tm-input-wrap">
                  <Phone size={16} />
                  <input
                    id="tm-phone"
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      }));
                      if (formError) setFormError("");
                    }}
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              <div className="sxa-tm-field">
                <label htmlFor="tm-email">
                  Email Address <span>*</span>
                </label>
                <div className="sxa-tm-input-wrap">
                  <Mail size={16} />
                  <input
                    id="tm-email"
                    type="email"
                    name="email"
                    placeholder="member@solarex.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            {formError && (
              <div className="sxa-tm-form-error" role="alert">
                <AlertCircle size={16} />
                <span>{formError}</span>
              </div>
            )}

            <div className="sxa-tm-modal-footer">
              <button
                type="button"
                className="sxa-tm-btn-cancel"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="sxa-tm-btn-primary"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="sxa-tm-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    {editingMember ? "Update Member" : "Save Team Member"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>,
      document.body
    );

  const deleteModal =
    deleteTarget &&
    createPortal(
      <div
        className="sxa-tm-portal-backdrop"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !deleting) setDeleteTarget(null);
        }}
      >
        <div
          className="sxa-tm-confirm-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sxa-tm-delete-title"
        >
          <div className="sxa-tm-confirm-icon">
            <Trash2 size={24} />
          </div>
          <h3 id="sxa-tm-delete-title">Remove Team Member?</h3>
          <p>
            Are you sure you want to remove <strong>{deleteTarget.name}</strong>? This
            will also delete their profile image from the server.
          </p>
          <div className="sxa-tm-confirm-actions">
            <button
              type="button"
              className="sxa-tm-btn-cancel"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Keep Member
            </button>
            <button
              type="button"
              className="sxa-tm-btn-danger"
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 size={15} className="sxa-tm-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={15} />
                  Yes, Remove
                </>
              )}
            </button>
          </div>
        </div>
      </div>,
      document.body
    );

  return (
    <section className="sxa-tm">
      {toast && (
        <div className={`sxa-tm-toast is-${toast.type}`} role="status">
          {toast.type === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}

      {/* HERO HEADER */}
      <header className="sxa-tm-hero">
        <div className="sxa-tm-hero-copy">
          <span className="sxa-tm-eyebrow">
            <Users size={14} /> SOLAREX TEAM DIRECTORY
          </span>
          <h1>Team Management</h1>
          <p>
            Manage your solar experts, engineers, and leadership profiles. Every update
            syncs instantly to the public Our Team page.
          </p>
        </div>

        <div className="sxa-tm-hero-actions">
          <button
            type="button"
            className="sxa-tm-refresh-btn"
            onClick={fetchMembers}
            disabled={loading}
            title="Refresh team list"
          >
            <RefreshCw size={17} className={loading ? "sxa-tm-spin" : ""} />
          </button>

          <button type="button" className="sxa-tm-add-btn" onClick={openAddForm}>
            <Plus size={18} />
            Add Team Member
          </button>
        </div>
      </header>

      {/* STATS */}
      <div className="sxa-tm-stats">
        <article className="sxa-tm-stat-card">
          <div className="sxa-tm-stat-icon is-gold">
            <Users size={22} />
          </div>
          <div>
            <span>Total Members</span>
            <h2>{stats.total}</h2>
          </div>
        </article>

        <article className="sxa-tm-stat-card">
          <div className="sxa-tm-stat-icon is-copper">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <span>Designations</span>
            <h2>{stats.roles}</h2>
          </div>
        </article>

        <article className="sxa-tm-stat-card">
          <div className="sxa-tm-stat-icon is-emerald">
            <ImagePlus size={22} />
          </div>
          <div>
            <span>Portraits Uploaded</span>
            <h2>{stats.withPhotos}</h2>
          </div>
        </article>

        <article className="sxa-tm-stat-card">
          <div className="sxa-tm-stat-icon is-amber">
            <ShieldCheck size={22} />
          </div>
          <div>
            <span>Live Website Sync</span>
            <h2 className="sxa-tm-live-text">Connected</h2>
          </div>
        </article>
      </div>

      {/* DIRECTORY PANEL */}
      <div className="sxa-tm-panel">
        <div className="sxa-tm-panel-head">
          <div>
            <h2>Team Directory</h2>
            <p>
              Showing {filteredMembers.length} of {members.length} team{" "}
              {members.length === 1 ? "member" : "members"}
            </p>
          </div>

          <div className="sxa-tm-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search name, role, phone or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="sxa-tm-search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {designations.length > 1 && (
          <div className="sxa-tm-filters">
            {designations.map((role) => (
              <button
                key={role}
                type="button"
                className={`sxa-tm-chip ${selectedRole === role ? "is-active" : ""}`}
                onClick={() => setSelectedRole(role)}
              >
                {role}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="sxa-tm-grid">
            {[1, 2, 3].map((n) => (
              <div className="sxa-tm-skeleton" key={n}>
                <div className="sxa-tm-sk-top">
                  <div className="sxa-tm-sk-avatar" />
                  <div className="sxa-tm-sk-line is-short" />
                </div>
                <div className="sxa-tm-sk-line is-lg" />
                <div className="sxa-tm-sk-line is-md" />
                <div className="sxa-tm-sk-line is-full" />
                <div className="sxa-tm-sk-line is-full" />
              </div>
            ))}
          </div>
        ) : filteredMembers.length > 0 ? (
          <div className="sxa-tm-grid">
            {filteredMembers.map((member, index) => {
              const imgSrc = getImageUrl(member.image);
              return (
                <article
                  className="sxa-tm-card"
                  key={member._id}
                  style={{ "--idx": index }}
                >
                  <div className="sxa-tm-card-top">
                    <div className="sxa-tm-avatar-ring">
                      <div className="sxa-tm-avatar">
                        {imgSrc ? (
                          <img src={imgSrc} alt={member.name} />
                        ) : (
                          <span>{getInitials(member.name)}</span>
                        )}
                      </div>
                    </div>

                    <div className="sxa-tm-card-actions">
                      <button
                        type="button"
                        title="Edit member"
                        aria-label={`Edit ${member.name}`}
                        onClick={() => openEditForm(member)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="is-danger"
                        title="Delete member"
                        aria-label={`Delete ${member.name}`}
                        onClick={() => setDeleteTarget(member)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="sxa-tm-card-identity">
                    <h3>{member.name}</h3>
                    <span className="sxa-tm-role-badge">
                      {member.designation}
                    </span>
                  </div>

                  <div className="sxa-tm-contact-list">
                    <a href={`tel:${member.phone}`} className="sxa-tm-contact-row">
                      <span className="sxa-tm-contact-icon">
                        <Phone size={14} />
                      </span>
                      <span>+91 {member.phone}</span>
                    </a>
                    <a href={`mailto:${member.email}`} className="sxa-tm-contact-row">
                      <span className="sxa-tm-contact-icon">
                        <Mail size={14} />
                      </span>
                      <span>{member.email}</span>
                    </a>
                  </div>

                  <div className="sxa-tm-card-foot">
                    <button
                      type="button"
                      className="sxa-tm-card-edit"
                      onClick={() => openEditForm(member)}
                    >
                      Edit Profile <Pencil size={13} />
                    </button>
                    <span className="sxa-tm-card-status">
                      <span className="sxa-tm-dot" /> Live
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="sxa-tm-empty">
            <div className="sxa-tm-empty-icon">
              <Users size={34} />
            </div>
            <h3>
              {members.length === 0
                ? "No team members yet"
                : "No matching team members"}
            </h3>
            <p>
              {members.length === 0
                ? "Add your first team member with a portrait photo to showcase them on the website."
                : "Try clearing your search or selecting a different designation filter."}
            </p>
            {members.length === 0 && (
              <button type="button" className="sxa-tm-add-btn" onClick={openAddForm}>
                <Plus size={17} /> Add First Member
              </button>
            )}
          </div>
        )}
      </div>

      {formModal}
      {deleteModal}
    </section>
  );
};

export default Teammanagement;
