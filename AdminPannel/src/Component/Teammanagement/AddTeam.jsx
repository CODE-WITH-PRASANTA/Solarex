import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Users,
  UserRound,
  BriefcaseBusiness,
  Phone,
  Mail,
  Upload,
  Camera,
  X,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Globe,
  EyeOff,
} from "lucide-react";
import "./Teammanagement.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const TEAM_API = `${API_BASE}/api/team`;

const ACCEPTED_IMAGE_TYPES =
  "image/*,.jpg,.jpeg,.png,.webp,.gif,.avif,.bmp,.tif,.tiff,.svg,.heic,.heif,.ico,.jfif";
const IMAGE_EXT_REGEX =
  /\.(jpg|jpeg|png|webp|gif|avif|bmp|tif|tiff|svg|heic|heif|ico|jfif)$/i;

const emptyForm = {
  name: "",
  designation: "",
  phone: "",
  email: "",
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

const AddTeam = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const editIdFromQuery = searchParams.get("edit");
  const editItemFromState = location.state?.editItem || null;

  const [editingMember, setEditingMember] = useState(editItemFromState);
  const [loadingEdit, setLoadingEdit] = useState(false);

  const [formData, setFormData] = useState(
    editItemFromState
      ? {
          name: editItemFromState.name || "",
          designation: editItemFromState.designation || "",
          phone: editItemFromState.phone || "",
          email: editItemFromState.email || "",
          status: editItemFromState.status || "Published",
        }
      : emptyForm
  );

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(
    editItemFromState ? getImageUrl(editItemFromState.image) : ""
  );
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (editItemFromState) {
      setEditingMember(editItemFromState);
      setFormData({
        name: editItemFromState.name || "",
        designation: editItemFromState.designation || "",
        phone: editItemFromState.phone || "",
        email: editItemFromState.email || "",
        status: editItemFromState.status || "Published",
      });
      setPreview(getImageUrl(editItemFromState.image));
      setImageFile(null);
      setRemoveExistingImage(false);
      setFeedback(null);
      return;
    }

    if (editIdFromQuery) {
      setLoadingEdit(true);
      fetch(`${TEAM_API}/${editIdFromQuery}`)
        .then((res) => res.json())
        .then((result) => {
          if (result.success && result.data) {
            setEditingMember(result.data);
            setFormData({
              name: result.data.name || "",
              designation: result.data.designation || "",
              phone: result.data.phone || "",
              email: result.data.email || "",
              status: result.data.status || "Published",
            });
            setPreview(getImageUrl(result.data.image));
          } else {
            setFeedback({
              type: "error",
              text: "Could not load team member for editing.",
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
      setEditingMember(null);
      setFormData(emptyForm);
      setPreview("");
      setImageFile(null);
      setRemoveExistingImage(false);
    }
  }, [editItemFromState, editIdFromQuery]);

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const applySelectedFile = (file) => {
    if (!file) return;
    const isValidImage =
      (file.type && file.type.startsWith("image/")) ||
      IMAGE_EXT_REGEX.test(file.name || "");
    if (!isValidImage) {
      setFeedback({
        type: "error",
        text: "Please select a valid image file.",
      });
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setFeedback({
        type: "error",
        text: "Image size must be less than 15 MB.",
      });
      return;
    }
    if (preview && preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setRemoveExistingImage(false);
    setFeedback(null);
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
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (feedback) setFeedback(null);
  };

  const handleReset = () => {
    if (preview && preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    setEditingMember(null);
    setFormData(emptyForm);
    setImageFile(null);
    setPreview("");
    setRemoveExistingImage(false);
    setFeedback(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (editIdFromQuery || editItemFromState) {
      navigate("/admin/team/add", { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const designation = formData.designation.trim();
    const phone = formData.phone.trim();
    const email = formData.email.trim();

    if (!name || !designation) {
      setFeedback({
        type: "error",
        text: "Please enter the team member name and designation.",
      });
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setFeedback({
        type: "error",
        text: "Please enter a valid 10-digit contact number.",
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFeedback({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    const payload = new FormData();
    payload.append("name", name);
    payload.append("designation", designation);
    payload.append("phone", phone);
    payload.append("email", email);
    payload.append("status", formData.status);
    if (imageFile) {
      payload.append("image", imageFile);
    } else if (removeExistingImage) {
      payload.append("removeImage", "true");
    }

    try {
      setSaving(true);
      setFeedback(null);

      const isEdit = Boolean(editingMember?._id);
      const url = isEdit ? `${TEAM_API}/${editingMember._id}` : TEAM_API;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, body: payload });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to save team member");
      }

      navigate("/admin/team/manage", {
        state: {
          toast: {
            type: "success",
            text: isEdit
              ? "Team member updated successfully!"
              : "Team member added successfully!",
          },
        },
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not save team member. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="sxa-tm">
      <header className="sxa-tm-hero">
        <div className="sxa-tm-hero-copy">
          <span className="sxa-tm-eyebrow">
            <Users size={13} /> SOLAREX TEAM DIRECTORY
          </span>
          <h1>{editingMember ? "Edit Team Member" : "Add Team Member"}</h1>
          <p>
            {editingMember
              ? "Update member profile, contact details, portrait photo, or publish status."
              : "Add a solar expert or staff profile. Photos are optimized with Sharp and saved to Backend/uploads."}
          </p>
        </div>

        <div className="sxa-tm-hero-actions">
          <button
            type="button"
            className="sxa-tm-btn-outline"
            onClick={() => navigate("/admin/team/manage")}
          >
            <ArrowLeft size={16} /> Manage Team
          </button>
        </div>
      </header>

      <div className="sxa-tm-panel">
        {loadingEdit ? (
          <div className="sxa-tm-page-loading">
            <Loader2 size={26} className="sxa-tm-spin" />
            <span>Loading member details...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="sxa-tm-page-form-layout">
              {/* Left: Photo & Status */}
              <div className="sxa-tm-form-side">
                <div
                  className={`sxa-tm-upload-card ${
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
                    applySelectedFile(e.dataTransfer.files?.[0]);
                  }}
                >
                  <div className="sxa-tm-upload-avatar sxa-tm-upload-avatar-lg">
                    {preview ? (
                      <img src={preview} alt="Profile preview" />
                    ) : (
                      <UserRound size={42} />
                    )}
                    <button
                      type="button"
                      className="sxa-tm-upload-cam"
                      onClick={() => fileInputRef.current?.click()}
                      title="Choose photo"
                    >
                      <Camera size={15} />
                    </button>
                  </div>

                  <h4>Profile Portrait</h4>
                  <p>
                    Drag & drop or browse a photo.
                    <br />
                    JPG, PNG, or WebP • Max 5 MB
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
                    accept={ACCEPTED_IMAGE_TYPES}
                    hidden
                    onChange={(e) => {
                      applySelectedFile(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </div>

                <div className="sxa-tm-status-box">
                  <div className="sxa-tm-status-meta">
                    <span className="sxa-tm-status-icon">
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
                          ? "Visible live on /our-team"
                          : "Hidden from public website"}
                      </small>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.status === "Published"}
                    className={`sxa-tm-switch ${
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
                    <span className="sxa-tm-switch-thumb" />
                  </button>
                </div>
              </div>

              {/* Right: Form Fields */}
              <div className="sxa-tm-form-main">
                <div className="sxa-tm-form-grid">
                  <div className="sxa-tm-field">
                    <label htmlFor="at-name">
                      Full Name <span>*</span>
                    </label>
                    <div className="sxa-tm-input-wrap">
                      <UserRound size={16} />
                      <input
                        id="at-name"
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
                    <label htmlFor="at-designation">
                      Designation <span>*</span>
                    </label>
                    <div className="sxa-tm-input-wrap">
                      <BriefcaseBusiness size={16} />
                      <input
                        id="at-designation"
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
                    <label htmlFor="at-phone">
                      Contact Number <span>*</span>
                    </label>
                    <div className="sxa-tm-input-wrap">
                      <Phone size={16} />
                      <input
                        id="at-phone"
                        type="tel"
                        name="phone"
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            phone: e.target.value
                              .replace(/\D/g, "")
                              .slice(0, 10),
                          }));
                          if (feedback) setFeedback(null);
                        }}
                        maxLength={10}
                        required
                      />
                    </div>
                  </div>

                  <div className="sxa-tm-field">
                    <label htmlFor="at-email">
                      Email Address <span>*</span>
                    </label>
                    <div className="sxa-tm-input-wrap">
                      <Mail size={16} />
                      <input
                        id="at-email"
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

                {feedback && (
                  <div className="sxa-tm-form-error" role="alert">
                    <AlertCircle size={16} />
                    <span>{feedback.text}</span>
                  </div>
                )}

                <div className="sxa-tm-modal-footer">
                  <button
                    type="button"
                    className="sxa-tm-btn-cancel"
                    onClick={handleReset}
                    disabled={saving}
                  >
                    <RotateCcw size={15} /> Reset
                  </button>
                  <button
                    type="submit"
                    className="sxa-tm-btn-primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <Loader2 size={16} className="sxa-tm-spin" />
                        {editingMember ? "Updating..." : "Saving..."}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} />
                        {editingMember
                          ? "Update Member"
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

export default AddTeam;
