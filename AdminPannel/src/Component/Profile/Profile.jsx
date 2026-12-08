import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Mail,
  Phone,
  MapPin,
  Building2,
  User,
  Save,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Package,
  FileText,
  Users,
  Trash2,
  Calendar,
} from "lucide-react";
import "../Settings/Settings.css";
import "./Profile.css";

const STORAGE_KEY = "solarex_admin_profile";
const MAX_IMAGE_MB = 2;

const defaultProfile = {
  firstName: "Golden",
  lastName: "Admin",
  role: "Super Admin",
  email: "admin@solarex.in",
  phone: "+91 98765 43210",
  bio: "Managing Solarex solar packages, blogs and team.",
  company: "Golden Sparx",
  designation: "Administrator",
  address: "",
  city: "Bhubaneswar",
  state: "Odisha",
  pincode: "",
  avatar: "",
  joined: "January 2025",
};

const loadProfile = () => {
  try {
    return { ...defaultProfile, ...(JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}) };
  } catch {
    return defaultProfile;
  }
};

const getStrength = (pw) => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};

const strengthLabels = ["Too weak", "Weak", "Okay", "Good", "Strong"];

const Profile = () => {
  const fileRef = useRef(null);

  const [profile, setProfile] = useState(loadProfile);
  const [saved, setSaved] = useState(loadProfile);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [pwErrors, setPwErrors] = useState({});

  const dirty = JSON.stringify(profile) !== JSON.stringify(saved);
  const strength = getStrength(pw.next);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const update = (key, value) => {
    setProfile((p) => ({ ...p, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  /* AVATAR */

  const handleAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      return showToast("Please choose an image file", "error");
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      return showToast(`Image must be under ${MAX_IMAGE_MB} MB`, "error");
    }

    const reader = new FileReader();
    reader.onload = () => update("avatar", reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  /* PROFILE SAVE */

  const validate = () => {
    const err = {};
    if (!profile.firstName.trim()) err.firstName = "First name is required";
    if (!/^\S+@\S+\.\S+$/.test(profile.email)) err.email = "Enter a valid email";
    if (profile.phone && !/^[+()\d\s-]{8,16}$/.test(profile.phone)) {
      err.phone = "Enter a valid phone number";
    }
    if (profile.pincode && !/^\d{6}$/.test(profile.pincode)) {
      err.pincode = "Pincode must be 6 digits";
    }
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return showToast("Please fix the highlighted fields", "error");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      return showToast("Could not save, image may be too large", "error");
    }
    setSaved(profile);
    showToast("Profile updated successfully");
  };

  const handleDiscard = () => {
    setProfile(saved);
    setErrors({});
  };

  /* PASSWORD */

  const handlePassword = (e) => {
    e.preventDefault();
    const err = {};
    if (!pw.current) err.current = "Enter your current password";
    if (pw.next.length < 8) err.next = "Use at least 8 characters";
    else if (strength < 3) err.next = "Password is too weak";
    if (pw.confirm !== pw.next) err.confirm = "Passwords do not match";
    setPwErrors(err);
    if (Object.keys(err).length) return;

    /* TODO: call your change password API here */
    setPw({ current: "", next: "", confirm: "" });
    showToast("Password changed successfully");
  };

  const initials =
    `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase() || "A";

  const stats = [
    { label: "Packages", value: "24", icon: Package },
    { label: "Blogs", value: "18", icon: FileText },
    { label: "Team", value: "9", icon: Users },
  ];

  const PwField = ({ id, label, error }) => (
    <label className="sxa-field">
      <span className="sxa-field-label">{label}</span>
      <div className="sxa-pw">
        <Lock size={16} className="sxa-pw-lock" />
        <input
          type={show[id] ? "text" : "password"}
          className={`sxa-input sxa-pw-input ${error ? "has-error" : ""}`}
          value={pw[id]}
          autoComplete={id === "current" ? "current-password" : "new-password"}
          onChange={(e) => {
            setPw((p) => ({ ...p, [id]: e.target.value }));
            if (pwErrors[id]) setPwErrors((x) => ({ ...x, [id]: "" }));
          }}
        />
        <button
          type="button"
          className="sxa-pw-eye"
          onClick={() => setShow((s) => ({ ...s, [id]: !s[id] }))}
          aria-label={show[id] ? "Hide password" : "Show password"}
        >
          {show[id] ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error && <span className="sxa-field-error">{error}</span>}
    </label>
  );

  return (
    <div className="sxa-page">
      <div className="sxa-page-head">
        <div>
          <h1 className="sxa-page-title">My Profile</h1>
          <p className="sxa-page-sub">Update your personal details and password.</p>
        </div>
      </div>

      {/* HERO */}
      <section className="sxa-profile-hero">
        <div className="sxa-hero-banner" />

        <div className="sxa-hero-body">
          <div className="sxa-avatar-wrap">
            <div className="sxa-avatar">
              {profile.avatar ? (
                <img src={profile.avatar} alt="Profile" />
              ) : (
                <span>{initials}</span>
              )}
            </div>

            <button
              type="button"
              className="sxa-avatar-btn"
              onClick={() => fileRef.current?.click()}
              aria-label="Change photo"
            >
              <Camera size={16} />
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleAvatar}
            />
          </div>

          <div className="sxa-hero-info">
            <h2>
              {profile.firstName} {profile.lastName}
            </h2>
            <div className="sxa-hero-meta">
              <span className="sxa-badge sxa-badge-role">
                <ShieldCheck size={12} /> {profile.role}
              </span>
              <span><Mail size={14} /> {profile.email}</span>
              <span><MapPin size={14} /> {profile.city}, {profile.state}</span>
              <span><Calendar size={14} /> Joined {profile.joined}</span>
            </div>
          </div>

          {profile.avatar && (
            <button
              type="button"
              className="sxa-btn sxa-btn-ghost sxa-btn-sm sxa-remove-photo"
              onClick={() => update("avatar", "")}
            >
              <Trash2 size={14} /> Remove photo
            </button>
          )}
        </div>

        <div className="sxa-stats">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div className="sxa-stat" key={s.label}>
                <span className="sxa-stat-icon"><Icon size={18} /></span>
                <strong>{s.value}</strong>
                <small>{s.label}</small>
              </div>
            );
          })}
        </div>
      </section>

      <div className="sxa-profile-layout">
        {/* LEFT: DETAILS FORM */}
        <form className="sxa-profile-main" onSubmit={handleSave} noValidate>
          <section className="sxa-card">
            <header className="sxa-card-head">
              <h3><User size={16} /> Personal information</h3>
            </header>
            <div className="sxa-card-body">
              <div className="sxa-grid-2">
                <label className="sxa-field">
                  <span className="sxa-field-label">First name</span>
                  <input
                    className={`sxa-input ${errors.firstName ? "has-error" : ""}`}
                    value={profile.firstName}
                    onChange={(e) => update("firstName", e.target.value)}
                  />
                  {errors.firstName && <span className="sxa-field-error">{errors.firstName}</span>}
                </label>

                <label className="sxa-field">
                  <span className="sxa-field-label">Last name</span>
                  <input
                    className="sxa-input"
                    value={profile.lastName}
                    onChange={(e) => update("lastName", e.target.value)}
                  />
                </label>

                <label className="sxa-field">
                  <span className="sxa-field-label">Email</span>
                  <input
                    type="email"
                    className={`sxa-input ${errors.email ? "has-error" : ""}`}
                    value={profile.email}
                    onChange={(e) => update("email", e.target.value)}
                  />
                  {errors.email && <span className="sxa-field-error">{errors.email}</span>}
                </label>

                <label className="sxa-field">
                  <span className="sxa-field-label">Phone</span>
                  <input
                    type="tel"
                    className={`sxa-input ${errors.phone ? "has-error" : ""}`}
                    value={profile.phone}
                    onChange={(e) => update("phone", e.target.value)}
                  />
                  {errors.phone && <span className="sxa-field-error">{errors.phone}</span>}
                </label>
              </div>

              <label className="sxa-field" style={{ marginTop: 16 }}>
                <span className="sxa-field-label">About you</span>
                <textarea
                  className="sxa-input sxa-textarea"
                  rows={3}
                  maxLength={200}
                  value={profile.bio}
                  onChange={(e) => update("bio", e.target.value)}
                />
                <small className="sxa-field-hint">{profile.bio.length}/200</small>
              </label>
            </div>
          </section>

          <section className="sxa-card">
            <header className="sxa-card-head">
              <h3><Building2 size={16} /> Company and address</h3>
            </header>
            <div className="sxa-card-body">
              <div className="sxa-grid-2">
                <label className="sxa-field">
                  <span className="sxa-field-label">Company</span>
                  <input className="sxa-input" value={profile.company} onChange={(e) => update("company", e.target.value)} />
                </label>
                <label className="sxa-field">
                  <span className="sxa-field-label">Designation</span>
                  <input className="sxa-input" value={profile.designation} onChange={(e) => update("designation", e.target.value)} />
                </label>
              </div>

              <label className="sxa-field" style={{ margin: "16px 0" }}>
                <span className="sxa-field-label">Street address</span>
                <input className="sxa-input" value={profile.address} onChange={(e) => update("address", e.target.value)} />
              </label>

              <div className="sxa-grid-3">
                <label className="sxa-field">
                  <span className="sxa-field-label">City</span>
                  <input className="sxa-input" value={profile.city} onChange={(e) => update("city", e.target.value)} />
                </label>
                <label className="sxa-field">
                  <span className="sxa-field-label">State</span>
                  <input className="sxa-input" value={profile.state} onChange={(e) => update("state", e.target.value)} />
                </label>
                <label className="sxa-field">
                  <span className="sxa-field-label">Pincode</span>
                  <input
                    inputMode="numeric"
                    maxLength={6}
                    className={`sxa-input ${errors.pincode ? "has-error" : ""}`}
                    value={profile.pincode}
                    onChange={(e) => update("pincode", e.target.value.replace(/\D/g, ""))}
                  />
                  {errors.pincode && <span className="sxa-field-error">{errors.pincode}</span>}
                </label>
              </div>

              <div className="sxa-form-actions">
                <button type="button" className="sxa-btn sxa-btn-ghost" onClick={handleDiscard} disabled={!dirty}>
                  Discard
                </button>
                <button type="submit" className="sxa-btn sxa-btn-primary" disabled={!dirty}>
                  <Save size={16} /> Save profile
                </button>
              </div>
            </div>
          </section>
        </form>

        {/* RIGHT: PASSWORD */}
        <aside className="sxa-profile-side">
          <form className="sxa-card" onSubmit={handlePassword} noValidate>
            <header className="sxa-card-head">
              <h3><Lock size={16} /> Change password</h3>
              <p>Use a strong password you do not use anywhere else.</p>
            </header>
            <div className="sxa-card-body sxa-stack">
              <PwField id="current" label="Current password" error={pwErrors.current} />
              <PwField id="next" label="New password" error={pwErrors.next} />

              {pw.next && (
                <div className="sxa-meter" aria-live="polite">
                  <div className="sxa-meter-bars">
                    {[1, 2, 3, 4].map((n) => (
                      <span key={n} className={n <= strength ? `on s${strength}` : ""} />
                    ))}
                  </div>
                  <small>{strengthLabels[strength]}</small>
                </div>
              )}

              <PwField id="confirm" label="Confirm new password" error={pwErrors.confirm} />

              <button type="submit" className="sxa-btn sxa-btn-primary sxa-btn-block">
                Update password
              </button>
            </div>
          </form>
        </aside>
      </div>

      {toast && (
        <div className={`sxa-toast is-${toast.type}`} role="status">
          {toast.msg}
        </div>
      )}
    </div>
  );
};

export default Profile;