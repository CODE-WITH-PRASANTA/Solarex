
import React, { useMemo, useRef, useState } from "react";
import {
  Users,
  UserPlus,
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
} from "lucide-react";
import "./Teammanagement.css";

const initialMembers = [
  {
    id: 1,
    name: "Rahul Sharma",
    designation: "Solar Project Manager",
    phone: "9876543210",
    email: "rahul@Solarex.com",
    image: "",
  },
  {
    id: 2,
    name: "Priya Das",
    designation: "Technical Engineer",
    phone: "9876543211",
    email: "priya@Solarex.com",
    image: "",
  },
  {
    id: 3,
    name: "Amit Kumar",
    designation: "Sales Executive",
    phone: "9876543212",
    email: "amit@Solarex.com",
    image: "",
  },
];

const emptyForm = {
  name: "",
  designation: "",
  phone: "",
  email: "",
  image: "",
};

const Teammanagement = () => {
  const [members, setMembers] = useState(initialMembers);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const fileInputRef = useRef(null);

  const filteredMembers = useMemo(() => {
    return members.filter((member) =>
      `${member.name} ${member.designation} ${member.email}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [members, search]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, image: reader.result }));
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setPreview("");
    setShowForm(true);
    setMessage("");
  };

  const openEditForm = (member) => {
    setEditingId(member.id);
    setFormData({ ...member });
    setPreview(member.image || "");
    setShowForm(true);
    setMessage("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setPreview("");
    setMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.designation.trim()) {
      setMessage("Please enter the team member name and designation.");
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.phone)) {
      setMessage("Please enter a valid 10-digit contact number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (editingId) {
      setMembers((prev) =>
        prev.map((member) =>
          member.id === editingId
            ? { ...formData, id: editingId }
            : member
        )
      );
      setMessage("Team member updated successfully!");
    } else {
      setMembers((prev) => [
        ...prev,
        { ...formData, id: Date.now() },
      ]);
    }

    setShowForm(false);
    setFormData(emptyForm);
    setPreview("");
    setEditingId(null);
  };

  const deleteMember = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this team member?"
    );

    if (confirmed) {
      setMembers((prev) => prev.filter((member) => member.id !== id));
    }
  };

  return (
    <section className="sxa-team">
      <div className="sxa-team__top">
        <div>
          <span className="sxa-team__eyebrow">
            <Users size={15} /> TEAM DIRECTORY
          </span>
          <h1>Team Management</h1>
          <p>Manage your team members and their contact information.</p>
        </div>

        <button className="sxa-team__add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Team Member
        </button>
      </div>

      <div className="sxa-team__stats">
        <div className="sxa-team__stat-card">
          <div className="sxa-team__stat-icon">
            <Users size={22} />
          </div>
          <div>
            <span>Total Team Members</span>
            <h2>{members.length}</h2>
          </div>
        </div>

        <div className="sxa-team__stat-card">
          <div className="sxa-team__stat-icon sxa-team__stat-icon--orange">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <span>Designations</span>
            <h2>{new Set(members.map((m) => m.designation)).size}</h2>
          </div>
        </div>
      </div>

      <div className="sxa-team__directory">
        <div className="sxa-team__directory-head">
          <div>
            <h2>Team Directory</h2>
            <p>View and manage all registered team members.</p>
          </div>

          <div className="sxa-team__search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search team members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="sxa-team__grid">
          {filteredMembers.map((member) => (
            <article className="sxa-team__card" key={member.id}>
              <div className="sxa-team__card-top">
                <div className="sxa-team__avatar">
                  {member.image ? (
                    <img src={member.image} alt={member.name} />
                  ) : (
                    <UserRound size={34} />
                  )}
                </div>

                <div className="sxa-team__card-actions">
                  <button
                    type="button"
                    title="Edit member"
                    onClick={() => openEditForm(member)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    title="Delete member"
                    onClick={() => deleteMember(member.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="sxa-team__member-info">
                <h3>{member.name}</h3>
                <span className="sxa-team__designation">
                  {member.designation}
                </span>
              </div>

              <div className="sxa-team__contact">
                <div>
                  <Phone size={15} />
                  <span>{member.phone}</span>
                </div>
                <div>
                  <Mail size={15} />
                  <span>{member.email}</span>
                </div>
              </div>

              <button
                className="sxa-team__edit-link"
                onClick={() => openEditForm(member)}
              >
                Edit Profile <Pencil size={14} />
              </button>
            </article>
          ))}

          {filteredMembers.length === 0 && (
            <div className="sxa-team__empty">
              <Users size={38} />
              <h3>No team members found</h3>
              <p>Try another search or add a new team member.</p>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div
          className="sxa-team__overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div
            className="sxa-team__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sxa-team-form-title"
          >
            <div className="sxa-team__modal-head">
              <div>
                <span>TEAM DIRECTORY</span>
                <h2 id="sxa-team-form-title">
                  {editingId ? "Update Team Member" : "Add Team Member"}
                </h2>
                <p>Enter the team member's details below.</p>
              </div>
              <button
                type="button"
                className="sxa-team__close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="sxa-team__upload-section">
                <div className="sxa-team__upload-preview">
                  {preview ? (
                    <img src={preview} alt="Profile preview" />
                  ) : (
                    <UserRound size={38} />
                  )}
                  <span><Camera size={14} /></span>
                </div>

                <div className="sxa-team__upload-content">
                  <h3>Profile Photo</h3>
                  <p>Upload a professional profile image (max 5 MB).</p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={15} /> Upload Photo
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImage}
                  />
                </div>
              </div>

              <div className="sxa-team__form-grid">
                <div className="sxa-team__field">
                  <label>Team Member Name <span>*</span></label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sxa-team__field">
                  <label>Designation <span>*</span></label>
                  <input
                    type="text"
                    name="designation"
                    placeholder="e.g. Solar Project Manager"
                    value={formData.designation}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sxa-team__field">
                  <label>Contact Number <span>*</span></label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter 10-digit mobile number"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      }))
                    }
                    maxLength={10}
                    required
                  />
                </div>

                <div className="sxa-team__field">
                  <label>Email Address <span>*</span></label>
                  <input
                    type="email"
                    name="email"
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {message && (
                <div className="sxa-team__message">
                  {message}
                </div>
              )}

              <div className="sxa-team__form-footer">
                <button
                  type="button"
                  className="sxa-team__cancel"
                  onClick={closeForm}
                >
                  Cancel
                </button>
                <button type="submit" className="sxa-team__save">
                  <CheckCircle2 size={17} />
                  {editingId ? "Update Member" : "Save Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default Teammanagement;
