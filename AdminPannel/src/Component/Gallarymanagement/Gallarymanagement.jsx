
import React, { useMemo, useRef, useState } from "react";
import {
  Images,
  ImagePlus,
  Upload,
  X,
  Search,
  Pencil,
  Trash2,
  MapPin,
  FileText,
  Plus,
  Eye,
  CheckCircle2,
  Camera,
} from "lucide-react";
import "./Gallarymanagement.css";

const initialGallery = [
  {
    id: 1,
    title: "Residential Solar Installation",
    location: "Bhubaneswar, Odisha",
    post: "A successful residential rooftop solar installation by our expert team.",
    image: "",
  },
  {
    id: 2,
    title: "Commercial Solar Project",
    location: "Cuttack, Odisha",
    post: "A large-scale solar project designed for improved energy efficiency.",
    image: "",
  },
  {
    id: 3,
    title: "Solar Panel Maintenance",
    location: "Puri, Odisha",
    post: "Professional solar panel maintenance and inspection service.",
    image: "",
  },
];

const emptyForm = {
  title: "",
  location: "",
  post: "",
  image: "",
};

const Gallarymanagement = () => {
  const [gallery, setGallery] = useState(initialGallery);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const fileInputRef = useRef(null);

  const filteredGallery = useMemo(() => {
    return gallery.filter((item) =>
      `${item.title} ${item.location} ${item.post}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [gallery, search]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      setMessageType("error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      setMessageType("error");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        image: reader.result,
      }));
      setMessage("");
    };

    reader.readAsDataURL(file);
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setShowForm(true);
    setMessage("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.image) {
      setMessage("Please upload a gallery image.");
      setMessageType("error");
      return;
    }

    if (!formData.title.trim()) {
      setMessage("Please enter the gallery title.");
      setMessageType("error");
      return;
    }

    if (!formData.location.trim()) {
      setMessage("Please enter the location.");
      setMessageType("error");
      return;
    }

    if (!formData.post.trim()) {
      setMessage("Please enter the post description.");
      setMessageType("error");
      return;
    }

    if (editingId) {
      setGallery((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...formData, id: editingId }
            : item
        )
      );
      setMessage("Gallery item updated successfully!");
    } else {
      setGallery((prev) => [
        ...prev,
        {
          ...formData,
          id: Date.now(),
        },
      ]);
    }

    closeForm();
  };

  const deleteGalleryItem = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this gallery item?"
    );

    if (confirmed) {
      setGallery((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <section className="sxa-gallery">

      {/* HEADER */}
      <div className="sxa-gallery__top">
        <div>
          <span className="sxa-gallery__eyebrow">
            <Images size={15} />
            GALLERY MANAGEMENT
          </span>

          <h1>Gallery Management</h1>

          <p>
            Manage your project photos, gallery titles and locations.
          </p>
        </div>

        <button
          type="button"
          className="sxa-gallery__add-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Gallery Image
        </button>
      </div>

      {/* ALERT */}
      {message && !showForm && (
        <div
          className={`sxa-gallery__alert ${
            messageType === "error" ? "is-error" : "is-success"
          }`}
        >
          <CheckCircle2 size={18} />
          <span>{message}</span>
          <button type="button" onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATS */}
      <div className="sxa-gallery__stats">
        <div className="sxa-gallery__stat-card">
          <div className="sxa-gallery__stat-icon">
            <Images size={22} />
          </div>
          <div>
            <span>Total Gallery Images</span>
            <h2>{gallery.length}</h2>
          </div>
        </div>

        <div className="sxa-gallery__stat-card">
          <div className="sxa-gallery__stat-icon sxa-gallery__stat-icon--orange">
            <MapPin size={22} />
          </div>
          <div>
            <span>Project Locations</span>
            <h2>
              {new Set(gallery.map((item) => item.location)).size}
            </h2>
          </div>
        </div>
      </div>

      {/* GALLERY DIRECTORY */}
      <div className="sxa-gallery__directory">
        <div className="sxa-gallery__directory-head">
          <div>
            <h2>Gallery Collection</h2>
            <p>View, edit and manage your uploaded gallery images.</p>
          </div>

          <div className="sxa-gallery__search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search gallery..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="sxa-gallery__grid">
          {filteredGallery.map((item) => (
            <article className="sxa-gallery__card" key={item.id}>

              <div className="sxa-gallery__card-image">
                {item.image ? (
                  <img src={item.image} alt={item.title} />
                ) : (
                  <div className="sxa-gallery__no-image">
                    <ImagePlus size={35} />
                    <span>Gallery Image</span>
                  </div>
                )}

                <div className="sxa-gallery__image-actions">
                  <button
                    type="button"
                    title="View image"
                    onClick={() => setShowPreview(item)}
                  >
                    <Eye size={17} />
                  </button>

                  <button
                    type="button"
                    title="Edit gallery"
                    onClick={() => openEditForm(item)}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    title="Delete gallery"
                    onClick={() => deleteGalleryItem(item.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>

              <div className="sxa-gallery__card-content">
                <h3>{item.title}</h3>

                <div className="sxa-gallery__location">
                  <MapPin size={15} />
                  <span>{item.location}</span>
                </div>

                <p>{item.post}</p>

                <div className="sxa-gallery__card-footer">
                  <button
                    type="button"
                    onClick={() => setShowPreview(item)}
                  >
                    View Details <Eye size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                  >
                    Edit <Pencil size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}

          {filteredGallery.length === 0 && (
            <div className="sxa-gallery__empty">
              <Images size={40} />
              <h3>No gallery images found</h3>
              <p>Try another search or add a new gallery image.</p>
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div
          className="sxa-gallery__overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div
            className="sxa-gallery__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sxa-gallery-form-title"
          >
            <div className="sxa-gallery__modal-head">
              <div>
                <span>GALLERY COLLECTION</span>
                <h2 id="sxa-gallery-form-title">
                  {editingId ? "Update Gallery Image" : "Add Gallery Image"}
                </h2>
                <p>Add your gallery image and project information.</p>
              </div>

              <button
                type="button"
                className="sxa-gallery__close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              {/* IMAGE UPLOAD */}
              <div className="sxa-gallery__upload-section">
                <div
                  className={`sxa-gallery__upload-box ${
                    formData.image ? "has-image" : ""
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {formData.image ? (
                    <>
                      <img
                        src={formData.image}
                        alt="Gallery preview"
                      />
                      <div className="sxa-gallery__upload-overlay">
                        <Camera size={20} />
                        <span>Change Image</span>
                      </div>
                    </>
                  ) : (
                    <div className="sxa-gallery__upload-placeholder">
                      <ImagePlus size={32} />
                      <span>Upload Image</span>
                    </div>
                  )}
                </div>

                <div className="sxa-gallery__upload-content">
                  <h3>Gallery Image <span>*</span></h3>
                  <p>
                    Upload a high-quality project or gallery image.
                  </p>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={15} />
                    Choose Image
                  </button>

                  <small>JPG, PNG, WEBP · Maximum 5 MB</small>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  onChange={handleImage}
                />
              </div>

              {/* FORM FIELDS */}
              <div className="sxa-gallery__form-grid">

                <div className="sxa-gallery__field sxa-gallery__field--full">
                  <label>
                    Gallery Title <span>*</span>
                  </label>

                  <div className="sxa-gallery__input-icon">
                    <Images size={17} />
                    <input
                      type="text"
                      name="title"
                      placeholder="Enter gallery title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="sxa-gallery__field sxa-gallery__field--full">
                  <label>
                    Location <span>*</span>
                  </label>

                  <div className="sxa-gallery__input-icon">
                    <MapPin size={17} />
                    <input
                      type="text"
                      name="location"
                      placeholder="Enter project location"
                      value={formData.location}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="sxa-gallery__field sxa-gallery__field--full">
                  <label>
                    Post / Description <span>*</span>
                  </label>

                  <div className="sxa-gallery__textarea-wrap">
                    <FileText size={17} />
                    <textarea
                      name="post"
                      rows="5"
                      placeholder="Write something about this gallery image or project..."
                      value={formData.post}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <small>
                    Add a short description explaining the image or project.
                  </small>
                </div>

              </div>

              {message && showForm && (
                <div className="sxa-gallery__form-message">
                  <X size={16} />
                  {message}
                </div>
              )}

              {/* FOOTER */}
              <div className="sxa-gallery__form-footer">
                <button
                  type="button"
                  className="sxa-gallery__cancel"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="sxa-gallery__save"
                >
                  <CheckCircle2 size={17} />
                  {editingId ? "Update Gallery" : "Save Gallery"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* IMAGE / DETAILS PREVIEW */}
      {showPreview && (
        <div
          className="sxa-gallery__preview-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowPreview(null);
          }}
        >
          <div className="sxa-gallery__preview-modal">
            <div className="sxa-gallery__preview-head">
              <div>
                <span>GALLERY PREVIEW</span>
                <h2>Gallery Details</h2>
              </div>

              <button
                type="button"
                onClick={() => setShowPreview(null)}
                aria-label="Close preview"
              >
                <X size={21} />
              </button>
            </div>

            {showPreview.image ? (
              <img
                className="sxa-gallery__preview-image"
                src={showPreview.image}
                alt={showPreview.title}
              />
            ) : (
              <div className="sxa-gallery__preview-no-image">
                <ImagePlus size={45} />
                <span>No image uploaded</span>
              </div>
            )}

            <div className="sxa-gallery__preview-body">
              <h2>{showPreview.title}</h2>

              <div className="sxa-gallery__location">
                <MapPin size={16} />
                {showPreview.location}
              </div>

              <p>{showPreview.post}</p>

              <button
                type="button"
                onClick={() => {
                  const item = showPreview;
                  setShowPreview(null);
                  openEditForm(item);
                }}
              >
                <Pencil size={15} /> Edit Gallery
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
};

export default Gallarymanagement;
