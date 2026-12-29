import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  Building2,
  MapPin,
  BriefcaseBusiness,
  Camera,
  Upload,
  X,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import "./Profile.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const PROFILE_API = `${API_BASE}/api/profile`;

const ACCEPTED_IMAGE_TYPES =
  "image/*,.jpg,.jpeg,.png,.webp,.gif,.avif,.bmp,.tif,.tiff,.svg,.heic,.heif,.ico,.jfif";
const IMAGE_EXT_REGEX =
  /\.(jpg|jpeg|png|webp|gif|avif|bmp|tif|tiff|svg|heic|heif|ico|jfif)$/i;

const getImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
    return img;
  }
  return `${API_BASE}${img}`;
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "SX";

const Profile = () => {
  const [form, setForm] = useState({
    fullName: "",
    role: "Administrator",
    email: "",
    phone: "",
    company: "",
    location: "",
    bio: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeAvatar, setRemoveAvatar] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);

  const showToast = useCallback((type, text) => {
    setToast({ type, text, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const token = localStorage.getItem("sxa_token");
    fetch(PROFILE_API, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => {
        if (res.status === 401) {
          localStorage.removeItem("sxa_token");
          window.location.href = "/login";
          return null;
        }
        return res.json();
      })
      .then((result) => {
        if (result?.success && result.data) {
          const d = result.data;
          setForm({
            fullName: d.fullName || "",
            role: d.role || "Administrator",
            email: d.email || "",
            phone: d.phone || "",
            company: d.company || "",
            location: d.location || "",
            bio: d.bio || "",
          });
          setPreview(getImageUrl(d.avatar));
        }
      })
      .catch(() => showToast("error", "Could not load profile from server"))
      .finally(() => setLoading(false));
  }, [showToast]);

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const valid =
      (file.type && file.type.startsWith("image/")) ||
      IMAGE_EXT_REGEX.test(file.name || "");
    if (!valid) {
      showToast("error", "Please select a valid image file.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      showToast("error", "Image size must be less than 15 MB.");
      return;
    }

    if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
    setRemoveAvatar(false);
  };

  const handleRemoveAvatar = () => {
    if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setAvatarFile(null);
    setPreview("");
    setRemoveAvatar(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      showToast("error", "Full name is required.");
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([k, v]) => payload.append(k, v));
    if (avatarFile) {
      payload.append("avatar", avatarFile);
    } else if (removeAvatar) {
      payload.append("removeAvatar", "true");
    }

    try {
      setSaving(true);
      const token = localStorage.getItem("sxa_token");
      const res = await fetch(PROFILE_API, {
        method: "PUT",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: payload,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update profile");

      setAvatarFile(null);
      setRemoveAvatar(false);
      setPreview(getImageUrl(result.data.avatar));
      localStorage.setItem(
        "sxa_admin_user",
        JSON.stringify({
          email: result.data.email,
          fullName: result.data.fullName,
          role: result.data.role,
          avatar: result.data.avatar,
        })
      );
      window.dispatchEvent(
        new CustomEvent("sxa-profile-updated", { detail: result.data })
      );
      showToast("success", "Profile saved successfully!");
    } catch (err) {
      showToast("error", err.message || "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="sxa-pf">
      {toast && (
        <div className={`sxa-pf-toast is-${toast.type}`} role="status">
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

      {/* BANNER HERO */}
      <div className="sxa-pf-hero">
        <div className="sxa-pf-cover" />
        <div className="sxa-pf-hero-body">
          <div className="sxa-pf-avatar-block">
            <div className="sxa-pf-avatar-ring">
              <div className="sxa-pf-avatar">
                {preview ? (
                  <img src={preview} alt={form.fullName || "Admin"} />
                ) : (
                  <span>{getInitials(form.fullName)}</span>
                )}
              </div>
              <button
                type="button"
                className="sxa-pf-avatar-cam"
                onClick={() => fileInputRef.current?.click()}
                title="Change avatar"
              >
                <Camera size={15} />
              </button>
            </div>
          </div>

          <div className="sxa-pf-hero-meta">
            <h1>{form.fullName || "Solarex Admin"}</h1>
            <div className="sxa-pf-badges">
              <span className="sxa-pf-role">
                <ShieldCheck size={13} /> {form.role || "Administrator"}
              </span>
              {form.location && (
                <span className="sxa-pf-loc">
                  <MapPin size={13} /> {form.location}
                </span>
              )}
            </div>
          </div>

          <div className="sxa-pf-hero-btns">
            <button
              type="button"
              className="sxa-pf-btn-ghost"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} /> Upload Photo
            </button>
            {preview && (
              <button
                type="button"
                className="sxa-pf-btn-remove"
                onClick={handleRemoveAvatar}
              >
                <X size={15} /> Remove
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES}
              hidden
              onChange={handleAvatarChange}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="sxa-pf-card sxa-pf-loading">
          <Loader2 size={24} className="sxa-pf-spin" /> Loading profile...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="sxa-pf-grid">
          {/* Left: Account Info */}
          <div className="sxa-pf-card">
            <div className="sxa-pf-card-head">
              <h2>Personal Information</h2>
              <p>Update your display name, role, and contact details.</p>
            </div>

            <div className="sxa-pf-fields">
              <div className="sxa-pf-field">
                <label htmlFor="pf-name">Full Name *</label>
                <div className="sxa-pf-input">
                  <UserRound size={16} />
                  <input
                    id="pf-name"
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="sxa-pf-field">
                <label htmlFor="pf-role">Role / Title</label>
                <div className="sxa-pf-input">
                  <BriefcaseBusiness size={16} />
                  <input
                    id="pf-role"
                    type="text"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="sxa-pf-field">
                <label htmlFor="pf-email">Email Address</label>
                <div className="sxa-pf-input">
                  <Mail size={16} />
                  <input
                    id="pf-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="sxa-pf-field">
                <label htmlFor="pf-phone">Phone Number</label>
                <div className="sxa-pf-input">
                  <Phone size={16} />
                  <input
                    id="pf-phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      }))
                    }
                    maxLength={10}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Business Details */}
          <div className="sxa-pf-card">
            <div className="sxa-pf-card-head">
              <h2>Organization & Bio</h2>
              <p>Business identity details displayed in the admin console.</p>
            </div>

            <div className="sxa-pf-fields sxa-pf-fields-single">
              <div className="sxa-pf-field">
                <label htmlFor="pf-company">Company Name</label>
                <div className="sxa-pf-input">
                  <Building2 size={16} />
                  <input
                    id="pf-company"
                    type="text"
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="sxa-pf-field">
                <label htmlFor="pf-location">Location</label>
                <div className="sxa-pf-input">
                  <MapPin size={16} />
                  <input
                    id="pf-location"
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="sxa-pf-field">
                <label htmlFor="pf-bio">Short Bio</label>
                <textarea
                  id="pf-bio"
                  name="bio"
                  rows={3}
                  className="sxa-pf-textarea"
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Write a brief bio..."
                />
              </div>
            </div>
          </div>

          {/* Footer Save Bar */}
          <div className="sxa-pf-savebar">
            <span>Changes are saved securely to MongoDB.</span>
            <button type="submit" className="sxa-pf-btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="sxa-pf-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save size={16} /> Save Profile Changes
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
};

export default Profile;
