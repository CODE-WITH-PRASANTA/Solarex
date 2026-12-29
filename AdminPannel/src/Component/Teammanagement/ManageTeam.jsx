import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Users,
  Search,
  Pencil,
  Trash2,
  X,
  Mail,
  Phone,
  BriefcaseBusiness,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Globe,
  EyeOff,
} from "lucide-react";
import "./Teammanagement.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const TEAM_API = `${API_BASE}/api/team`;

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

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "SX";

const ManageTeam = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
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

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(TEAM_API);
      const result = await res.json();
      if (!res.ok)
        throw new Error(result.message || "Failed to load team members");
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
    const published = members.filter(
      (m) => (m.status || "Published") === "Published"
    ).length;
    const drafts = total - published;
    const roles = new Set(members.map((m) => m.designation).filter(Boolean))
      .size;
    return { total, published, drafts, roles };
  }, [members]);

  const handleEdit = (member) => {
    navigate("/admin/team/add", { state: { editItem: member } });
  };

  const handleTogglePublish = async (member) => {
    const currentStatus = member.status || "Published";
    const nextStatus = currentStatus === "Published" ? "Draft" : "Published";

    try {
      setTogglingId(member._id);
      const res = await fetch(`${TEAM_API}/${member._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");

      setMembers((prev) =>
        prev.map((m) => (m._id === member._id ? result.data : m))
      );
      showToast(
        "success",
        nextStatus === "Published"
          ? `${member.name} published to /our-team`
          : `${member.name} moved to Draft`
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
      const res = await fetch(`${TEAM_API}/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (!res.ok)
        throw new Error(result.message || "Failed to delete team member");

      setMembers((prev) => prev.filter((m) => m._id !== deleteTarget._id));
      showToast("success", `${deleteTarget.name} removed from team`);
      setDeleteTarget(null);
    } catch (err) {
      showToast("error", err.message || "Failed to delete team member");
    } finally {
      setDeleting(false);
    }
  };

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
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <header className="sxa-tm-hero">
        <div className="sxa-tm-hero-copy">
          <span className="sxa-tm-eyebrow">
            <Users size={13} /> SOLAREX TEAM DIRECTORY
          </span>
          <h1>Manage Team</h1>
          <p>
            Toggle publish visibility, edit profiles in Add Team, or remove
            team members from your directory.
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
            <RefreshCw size={16} className={loading ? "sxa-tm-spin" : ""} />
          </button>

          <button
            type="button"
            className="sxa-tm-add-btn"
            onClick={() => navigate("/admin/team/add")}
          >
            <Plus size={17} /> Add Team
          </button>
        </div>
      </header>

      <div className="sxa-tm-stats">
        <article className="sxa-tm-stat-card">
          <div className="sxa-tm-stat-icon is-gold">
            <Users size={21} />
          </div>
          <div>
            <span>Total Members</span>
            <h2>{stats.total}</h2>
          </div>
        </article>

        <article className="sxa-tm-stat-card">
          <div className="sxa-tm-stat-icon is-emerald">
            <Globe size={21} />
          </div>
          <div>
            <span>Published Live</span>
            <h2>{stats.published}</h2>
          </div>
        </article>

        <article className="sxa-tm-stat-card">
          <div className="sxa-tm-stat-icon is-amber">
            <EyeOff size={21} />
          </div>
          <div>
            <span>Drafts Hidden</span>
            <h2>{stats.drafts}</h2>
          </div>
        </article>

        <article className="sxa-tm-stat-card">
          <div className="sxa-tm-stat-icon is-copper">
            <BriefcaseBusiness size={21} />
          </div>
          <div>
            <span>Designations</span>
            <h2>{stats.roles}</h2>
          </div>
        </article>
      </div>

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
                className={`sxa-tm-chip ${
                  selectedRole === role ? "is-active" : ""
                }`}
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
              </div>
            ))}
          </div>
        ) : filteredMembers.length > 0 ? (
          <div className="sxa-tm-grid">
            {filteredMembers.map((member, index) => {
              const imgSrc = getImageUrl(member.image);
              const isPublished = (member.status || "Published") === "Published";
              const isToggling = togglingId === member._id;

              return (
                <article
                  className={`sxa-tm-card ${!isPublished ? "is-draft" : ""}`}
                  key={member._id}
                  style={{ "--idx": index }}
                >
                  <div className="sxa-tm-card-top">
                    <div className="sxa-tm-card-head-left">
                      <div className="sxa-tm-avatar-ring">
                        <div className="sxa-tm-avatar">
                          {imgSrc ? (
                            <img src={imgSrc} alt={member.name} />
                          ) : (
                            <span>{getInitials(member.name)}</span>
                          )}
                        </div>
                      </div>

                      <div className="sxa-tm-card-identity">
                        <h3>{member.name}</h3>
                        <span className="sxa-tm-role-badge">
                          {member.designation}
                        </span>
                      </div>
                    </div>

                    <div className="sxa-tm-card-actions">
                      <button
                        type="button"
                        title="Edit member"
                        aria-label={`Edit ${member.name}`}
                        onClick={() => handleEdit(member)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="is-danger"
                        title="Delete member"
                        aria-label={`Delete ${member.name}`}
                        onClick={() => setDeleteTarget(member)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="sxa-tm-contact-list">
                    <a
                      href={`tel:${member.phone}`}
                      className="sxa-tm-contact-row"
                    >
                      <span className="sxa-tm-contact-icon">
                        <Phone size={13} />
                      </span>
                      <span>+91 {member.phone}</span>
                    </a>
                    <a
                      href={`mailto:${member.email}`}
                      className="sxa-tm-contact-row"
                    >
                      <span className="sxa-tm-contact-icon">
                        <Mail size={13} />
                      </span>
                      <span>{member.email}</span>
                    </a>
                  </div>

                  <div className="sxa-tm-card-foot">
                    <div className="sxa-tm-publish-toggle">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isPublished}
                        disabled={isToggling}
                        className={`sxa-tm-switch ${isPublished ? "is-on" : ""}`}
                        onClick={() => handleTogglePublish(member)}
                        title={
                          isPublished
                            ? "Click to unpublish"
                            : "Click to publish"
                        }
                      >
                        <span className="sxa-tm-switch-thumb" />
                      </button>
                      <span
                        className={`sxa-tm-publish-label ${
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

                    <button
                      type="button"
                      className="sxa-tm-card-edit"
                      onClick={() => handleEdit(member)}
                    >
                      Edit <Pencil size={12} />
                    </button>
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
                ? "Click Add Team to add your first solar specialist."
                : "Try clearing your search or selecting a different designation filter."}
            </p>
            {members.length === 0 && (
              <button
                type="button"
                className="sxa-tm-add-btn"
                onClick={() => navigate("/admin/team/add")}
              >
                <Plus size={17} /> Add Team
              </button>
            )}
          </div>
        )}
      </div>

      {deleteTarget &&
        createPortal(
          <div
            className="sxa-tm-portal-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !deleting)
                setDeleteTarget(null);
            }}
          >
            <div
              className="sxa-tm-confirm-modal"
              role="dialog"
              aria-modal="true"
            >
              <div className="sxa-tm-confirm-icon">
                <Trash2 size={24} />
              </div>
              <h3>Remove Team Member?</h3>
              <p>
                Are you sure you want to remove{" "}
                <strong>{deleteTarget.name}</strong>? Their profile image will
                also be deleted from the server.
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
        )}
    </section>
  );
};

export default ManageTeam;
