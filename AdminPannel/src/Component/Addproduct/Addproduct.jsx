
import React, { useRef, useState } from "react";
import { Editor } from "@tinymce/tinymce-react";
import "./AddProduct.css";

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
};

const AddProduct = () => {
  const [formData, setFormData] = useState(initialForm);
  const [photos, setPhotos] = useState([]);
  const fileInputRef = useRef(null);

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
        apiKey="YOUR_TINYMCE_API_KEY"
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

  const removePhoto = (id) => {
    setPhotos((prev) => {
      const selectedPhoto = prev.find((photo) => photo.id === id);

      if (selectedPhoto) {
        URL.revokeObjectURL(selectedPhoto.preview);
      }

      return prev.filter((photo) => photo.id !== id);
    });
  };

  const handleReset = () => {
    photos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    setPhotos([]);
    setFormData(initialForm);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const productData = {
      ...formData,
      photos: photos.map((photo) => photo.file),
    };

    console.log("Product Data:", productData);
    alert("Product details are ready. Connect your API to save the product.");
  };

  return (
    <div className="solar-add-product">
      <div className="sap-page">

        {/* PAGE HEADER */}
        <div className="sap-header">
          <div className="sap-header-content">
            <div className="sap-breadcrumb">
              <span>Product Management</span>
              <span className="sap-breadcrumb-arrow">/</span>
              <span className="sap-current-page">Add Product</span>
            </div>

            <h1>Add New Product</h1>
            <p>
              Add product information, pricing and technical specifications
              to your SolarX product catalogue.
            </p>
          </div>

          <div className="sap-header-icon">
            <span>+</span>
          </div>
        </div>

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
                <label>Description <span>*</span></label>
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
                  <option value="Solar Panel">Solar Panel</option>
                  <option value="Solar Inverter">Solar Inverter</option>
                  <option value="Solar Battery">Solar Battery</option>
                  <option value="Solar Kit">Solar Kit</option>
                  <option value="Solar Accessories">Solar Accessories</option>
                  <option value="Other">Other</option>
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
                  type="number"
                  name="areaRequired"
                  min="0"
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
                  <option value="Yes">Available</option>
                  <option value="No">Not Available</option>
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
                <p>Upload multiple product images for your catalogue.</p>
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
              <small>Supported formats: JPG, JPEG, PNG, WEBP</small>
            </div>

            {photos.length > 0 && (
              <div className="sap-photo-area">
                <div className="sap-photo-heading">
                  <h3>Uploaded Photos</h3>
                  <span>{photos.length} photo(s)</span>
                </div>

                <div className="sap-photo-grid">
                  {photos.map((photo) => (
                    <div className="sap-photo-card" key={photo.id}>
                      <img src={photo.preview} alt={photo.file.name} />

                      <div className="sap-photo-info">
                        <span title={photo.file.name}>
                          {photo.file.name}
                        </span>
                        <small>
                          {(photo.file.size / (1024 * 1024)).toFixed(2)} MB
                        </small>
                      </div>

                      <button
                        type="button"
                        className="sap-remove-photo"
                        onClick={() => removePhoto(photo.id)}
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
            >
              Reset Form
            </button>

            <button type="submit" className="sap-submit-btn">
              <span>+</span>
              Add Product
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default AddProduct;
