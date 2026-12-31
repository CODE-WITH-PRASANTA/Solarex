import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import { resolveMediaUrl } from "../../utils/resolveMediaUrl";
import "./AddProduct.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const API_URL = `${API_BASE}/api/products`;
const CATEGORY_API = `${API_BASE}/api/categories`;
const TINYMCE_API_KEY =
  import.meta.env.VITE_TINYMCE_API_KEY || "no-api-key";

const DEFAULT_CATEGORIES = [
  "Solar Panel",
  "Solar Inverter",
  "Solar Battery",
  "Solar Kit",
  "Solar Accessories",
  "Other",
];

const initialForm = {
  title: "",
  description: "",
  price: "",
  discountPercentage: "",
  emiPerMonth: "",
  subsidyAmount: "",
  overview: "",
  category: "",
  type: "",
  powerCapacity: "",
  areaRequired: "",
  installationSupport: "",
  warranty: "",
  netMeteringReady: "",
  installationDetails: "",
  warrantyDetails: "",
  status: "Active",
};

const AddProduct = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const editProduct = location.state?.editProduct || null;
  const isEditing = Boolean(editProduct?._id);

  const [formData, setFormData] = useState(initialForm);
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'success'|'error', text }
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch(CATEGORY_API);
        if (!res.ok) return;
        const result = await res.json();
        const dbNames = (Array.isArray(result.data) ? result.data : [])
          .filter((c) => (c.status || "Active") === "Active" && c.name)
          .map((c) => String(c.name).trim());
        const merged = Array.from(new Set([...dbNames, ...DEFAULT_CATEGORIES]));
        setCategories(merged);
      } catch {
        // Keep default solar categories if backend is temporarily unreachable
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    if (editProduct?._id) {
      setFormData({
        title: editProduct.title || "",
        description: editProduct.description || "",
        price: editProduct.price ?? "",
        discountPercentage: editProduct.discountPercentage ?? "",
        emiPerMonth: editProduct.emiPerMonth ?? "",
        subsidyAmount: editProduct.subsidyAmount ?? "",
        overview: editProduct.overview || "",
        category: editProduct.category || "",
        type: editProduct.type || "",
        powerCapacity: editProduct.powerCapacity || "",
        areaRequired: editProduct.areaRequired || "",
        installationSupport: editProduct.installationSupport || "",
        warranty: editProduct.warranty || "",
        netMeteringReady: editProduct.netMeteringReady || "",
        installationDetails: editProduct.installationDetails || "",
        warrantyDetails: editProduct.warrantyDetails || "",
        status: editProduct.status === "Inactive" ? "Inactive" : "Active",
      });
      setExistingPhotos(Array.isArray(editProduct.photos) ? editProduct.photos : []);
      setPhotos([]);
      setNotice(null);
    } else {
      setFormData(initialForm);
      setExistingPhotos([]);
      setPhotos([]);
    }
  }, [editProduct]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditorChange = (name, content) => {
    setFormData((prev) => ({
      ...prev,
      [name]: content,
    }));
  };

  const editorConfig = {
    height: 260,
    menubar: false,
    branding: false,
    promotion: false,
    statusbar: true,
    resize: true,
    plugins: [
      "advlist",
      "autolink",
      "lists",
      "link",
      "charmap",
      "preview",
      "searchreplace",
      "visualblocks",
      "code",
      "fullscreen",
      "insertdatetime",
      "table",
      "wordcount",
    ],
    toolbar:
      "undo redo | blocks | bold italic underline | " +
      "forecolor backcolor | alignleft aligncenter alignright | " +
      "bullist numlist | link table | removeformat | code fullscreen",
    toolbar_mode: "sliding",
    content_style:
      "body { font-family: Arial, sans-serif; font-size: 14px; line-height: 1.65; color: #302725; padding: 8px; }",
    block_formats:
      "Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4",
    link_default_target: "_blank",
    link_assume_external_targets: true,
    convert_urls: false,
    paste_data_images: false,
    setup: (editor) => {
      editor.on("init", () => {
        editor.getContainer()?.classList.add("sap-tinymce-ready");
      });
    },
  };

  const renderEditor = (name, placeholder, height = 260) => (
    <div className="sap-editor-wrapper">
      <Editor
        apiKey={TINYMCE_API_KEY}
        value={formData[name]}
        onEditorChange={(content) => handleEditorChange(name, content)}
        init={{
          ...editorConfig,
          height,
          placeholder,
        }}
      />
    </div>
  );

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const newPhotos = files.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...newPhotos]);
    e.target.value = "";
  };

  const removeNewPhoto = (id) => {
    setPhotos((prev) => {
      const selectedPhoto = prev.find((photo) => photo.id === id);
      if (selectedPhoto) URL.revokeObjectURL(selectedPhoto.preview);
      return prev.filter((photo) => photo.id !== id);
    });
  };

  const removeExistingPhoto = (url) => {
    setExistingPhotos((prev) => prev.filter((u) => u !== url));
  };

  const handleReset = () => {
    photos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    setPhotos([]);
    if (isEditing) {
      navigate("/admin/product/add", { replace: true, state: null });
    }
    setExistingPhotos([]);
    setFormData(initialForm);
    setNotice(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        payload.append(key, value ?? "");
      });

      if (isEditing) {
        payload.append("existingPhotos", JSON.stringify(existingPhotos));
      }

      photos.forEach((photo) => {
        payload.append("photos", photo.file);
      });

      const url = isEditing ? `${API_URL}/${editProduct._id}` : API_URL;
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: payload,
      });
      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result.message || `Failed to ${isEditing ? "update" : "add"} product.`
        );
      }

      setNotice({
        type: "success",
        text: isEditing
          ? "Product updated successfully! Redirecting…"
          : "Product saved successfully! Redirecting…",
      });

      photos.forEach((photo) => URL.revokeObjectURL(photo.preview));
      setPhotos([]);
      setTimeout(() => navigate("/admin/product/manage"), 900);
    } catch (err) {
      setNotice({
        type: "error",
        text: err.message || "Could not save product. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const totalPhotoCount = existingPhotos.length + photos.length;

  const numericPrice = Math.max(0, Number(formData.price) || 0);
  const numericDiscount = Math.min(100, Math.max(0, Number(formData.discountPercentage) || 0));
  const discountAmount = Math.round((numericPrice * numericDiscount) / 100);
  const finalPrice = Math.max(0, numericPrice - discountAmount);

  return (
    <div className="solar-add-product">
      <div className="sap-page">
        {/* PAGE HEADER */}
        <div className="sap-header">
          <div className="sap-header-content">
            <div className="sap-breadcrumb">
              <span>Product Management</span>
              <span className="sap-breadcrumb-arrow">/</span>
              <span className="sap-current-page">
                {isEditing ? "Edit Product" : "Add Product"}
              </span>
            </div>

            <h1>{isEditing ? "Edit Product" : "Add New Product"}</h1>
            <p>
              {isEditing
                ? "Update product details, pricing, specifications and photos."
                : "Add product information, pricing and technical specifications to your SolarX product catalogue."}
            </p>
          </div>

          <button
            type="button"
            className="sap-reset-btn"
            onClick={() => navigate("/admin/product/manage")}
          >
            Manage Products
          </button>
        </div>

        {notice && (
          <div
            role="status"
            style={{
              padding: "12px 16px",
              marginBottom: "18px",
              borderRadius: "12px",
              fontWeight: 600,
              fontSize: "14px",
              background: notice.type === "success" ? "#EAF7EF" : "#FDECEA",
              border: `1px solid ${notice.type === "success" ? "#B6E0C5" : "#F2B8B2"}`,
              color: notice.type === "success" ? "#18794E" : "#A93226",
            }}
          >
            {notice.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* SECTION 01 - PRODUCT INFORMATION */}
          <section className="sap-section">
            <div className="sap-section-heading">
              <div className="sap-section-icon">01</div>
              <div>
                <h2>Product Information</h2>
                <p>Enter the basic information and pricing details.</p>
              </div>
            </div>

            <div className="sap-form-grid">
              <div className="sap-field sap-full-width">
                <label htmlFor="sap-title">
                  Product Title <span>*</span>
                </label>
                <input
                  id="sap-title"
                  type="text"
                  name="title"
                  placeholder="Enter product title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="sap-field sap-full-width">
                <label>
                  Description <span>*</span>
                </label>
                {renderEditor(
                  "description",
                  "Write a detailed product description...",
                  280
                )}
              </div>

              <div className="sap-field">
                <label htmlFor="sap-price">
                  Price (₹) <span>*</span>
                </label>
                <div className="sap-input-prefix">
                  <span>₹</span>
                  <input
                    id="sap-price"
                    type="number"
                    name="price"
                    min="0"
                    placeholder="Enter product price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="sap-field">
                <label htmlFor="sap-discount">
                  Discount Percentage (%)
                </label>
                <div className="sap-input-suffix">
                  <input
                    id="sap-discount"
                    type="number"
                    name="discountPercentage"
                    min="0"
                    max="100"
                    placeholder="Enter discount"
                    value={formData.discountPercentage}
                    onChange={handleChange}
                  />
                  <span>%</span>
                </div>
              </div>

              {numericPrice > 0 && (
                <div
                  className="sap-field sap-full-width"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                    padding: "14px 18px",
                    borderRadius: "12px",
                    background: "linear-gradient(135deg, #FFFBF4 0%, #FFF2E0 100%)",
                    border: "1px solid #F0D9BC",
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        color: "#9C4210",
                        marginBottom: "4px",
                      }}
                    >
                      Price After Discount
                    </span>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "24px", color: "#7D1204", fontWeight: 800 }}>
                        ₹{finalPrice.toLocaleString("en-IN")}
                      </strong>
                      {numericDiscount > 0 && (
                        <>
                          <span
                            style={{
                              fontSize: "14px",
                              color: "#8C6D60",
                              textDecoration: "line-through",
                            }}
                          >
                            ₹{numericPrice.toLocaleString("en-IN")}
                          </span>
                          <span
                            style={{
                              padding: "2px 9px",
                              borderRadius: "999px",
                              background: "#EAF7EF",
                              border: "1px solid #B6E0C5",
                              color: "#18794E",
                              fontSize: "12px",
                              fontWeight: 800,
                            }}
                          >
                            {numericDiscount}% OFF
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  {numericDiscount > 0 && (
                    <span style={{ fontSize: "13.5px", fontWeight: 700, color: "#18794E" }}>
                      Customer saves ₹{discountAmount.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              )}

              <div className="sap-field">
                <label htmlFor="sap-emi">EMI Per Month (₹)</label>
                <div className="sap-input-prefix">
                  <span>₹</span>
                  <input
                    id="sap-emi"
                    type="number"
                    name="emiPerMonth"
                    min="0"
                    placeholder="Enter monthly EMI"
                    value={formData.emiPerMonth}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="sap-field">
                <label htmlFor="sap-subsidy">Subsidy Amount (₹)</label>
                <div className="sap-input-prefix">
                  <span>₹</span>
                  <input
                    id="sap-subsidy"
                    type="number"
                    name="subsidyAmount"
                    min="0"
                    placeholder="Enter subsidy amount"
                    value={formData.subsidyAmount}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="sap-field sap-full-width">
                <label>Overview Details</label>
                {renderEditor(
                  "overview",
                  "Write detailed product overview...",
                  300
                )}
              </div>
            </div>
          </section>

          {/* SECTION 02 - TECHNICAL DETAILS */}
          <section className="sap-section">
            <div className="sap-section-heading">
              <div className="sap-section-icon">02</div>
              <div>
                <h2>Technical Details</h2>
                <p>
                  Provide product specifications and installation information.
                </p>
              </div>
            </div>

            <div className="sap-form-grid">
              <div className="sap-field">
                <label htmlFor="sap-category">
                  Category <span>*</span>
                </label>
                <select
                  id="sap-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((catName) => (
                    <option key={catName} value={catName}>
                      {catName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sap-field">
                <label htmlFor="sap-type">
                  Type <span>*</span>
                </label>
                <select
                  id="sap-type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select type</option>
                  <option value="On-Grid">On-Grid</option>
                  <option value="Off-Grid">Off-Grid</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div className="sap-field">
                <label htmlFor="sap-capacity">
                  Power / Capacity <span>*</span>
                </label>
                <input
                  id="sap-capacity"
                  type="text"
                  name="powerCapacity"
                  placeholder="Example: 5 KW / 550 W"
                  value={formData.powerCapacity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="sap-field">
                <label htmlFor="sap-area">Area Required (sq. ft.)</label>
                <input
                  id="sap-area"
                  type="text"
                  name="areaRequired"
                  placeholder="Enter required area"
                  value={formData.areaRequired}
                  onChange={handleChange}
                />
              </div>

              <div className="sap-field">
                <label htmlFor="sap-installation-support">
                  Installation Support
                </label>
                <select
                  id="sap-installation-support"
                  name="installationSupport"
                  value={formData.installationSupport}
                  onChange={handleChange}
                >
                  <option value="">Select option</option>
                  <option value="Available">Available</option>
                  <option value="Not Available">Not Available</option>
                </select>
              </div>

              <div className="sap-field">
                <label htmlFor="sap-warranty">Warranty</label>
                <input
                  id="sap-warranty"
                  type="text"
                  name="warranty"
                  placeholder="Example: 5 Years"
                  value={formData.warranty}
                  onChange={handleChange}
                />
              </div>

              <div className="sap-field">
                <label htmlFor="sap-net-metering">
                  Net Metering Ready
                </label>
                <select
                  id="sap-net-metering"
                  name="netMeteringReady"
                  value={formData.netMeteringReady}
                  onChange={handleChange}
                >
                  <option value="">Select option</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div className="sap-field">
                <label htmlFor="sap-status">Status</label>
                <select
                  id="sap-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="sap-field sap-full-width">
                <label>Installation Details</label>
                {renderEditor(
                  "installationDetails",
                  "Write installation details and instructions...",
                  260
                )}
              </div>

              <div className="sap-field sap-full-width">
                <label>Warranty Details</label>
                {renderEditor(
                  "warrantyDetails",
                  "Write warranty coverage, terms and conditions...",
                  260
                )}
              </div>
            </div>
          </section>

          {/* SECTION 03 - PRODUCT PHOTOS */}
          <section className="sap-section">
            <div className="sap-section-heading">
              <div className="sap-section-icon">03</div>
              <div>
                <h2>Product Photos</h2>
                <p>Upload multiple product images — stored directly in Cloudflare R2.</p>
              </div>
            </div>

            <div
              className="sap-upload-area"
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              role="button"
              tabIndex={0}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                hidden
              />

              <div className="sap-upload-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h3>Click to upload product photos</h3>
              <p>Choose multiple images from your device</p>
              <span className="sap-upload-button">Browse Photos</span>
              <small>Any image format supported — auto-optimized to WebP</small>
            </div>

            {totalPhotoCount > 0 && (
              <div className="sap-photo-area">
                <div className="sap-photo-heading">
                  <h3>Product Photos</h3>
                  <span>{totalPhotoCount} photo(s)</span>
                </div>

                <div className="sap-photo-grid">
                  {existingPhotos.map((url, idx) => (
                    <div className="sap-photo-card" key={url}>
                      <img src={resolveMediaUrl(url)} alt={`Product ${idx + 1}`} />
                      <div className="sap-photo-info">
                        <span>Saved photo #{idx + 1}</span>
                        <small>Cloudflare R2</small>
                      </div>
                      <button
                        type="button"
                        className="sap-remove-photo"
                        onClick={() => removeExistingPhoto(url)}
                        aria-label={`Remove saved photo ${idx + 1}`}
                        title="Remove photo"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  {photos.map((photo) => (
                    <div className="sap-photo-card" key={photo.id}>
                      <img src={photo.preview} alt={photo.file.name} />
                      <div className="sap-photo-info">
                        <span title={photo.file.name}>{photo.file.name}</span>
                        <small>
                          {(photo.file.size / (1024 * 1024)).toFixed(2)} MB
                        </small>
                      </div>
                      <button
                        type="button"
                        className="sap-remove-photo"
                        onClick={() => removeNewPhoto(photo.id)}
                        aria-label={`Remove ${photo.file.name}`}
                        title="Remove photo"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* FORM ACTIONS */}
          <div className="sap-form-actions">
            <button
              type="button"
              className="sap-reset-btn"
              onClick={handleReset}
              disabled={submitting}
            >
              {isEditing ? "Cancel Edit" : "Reset Form"}
            </button>

            <button
              type="submit"
              className="sap-submit-btn"
              disabled={submitting}
            >
              <span>{isEditing ? "✓" : "+"}</span>
              {submitting
                ? isEditing
                  ? "Updating…"
                  : "Saving…"
                : isEditing
                  ? "Update Product"
                  : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
