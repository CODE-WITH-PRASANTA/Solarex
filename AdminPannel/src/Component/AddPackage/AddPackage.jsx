
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Sun,
  Zap,
  Layers,
  Package,
  Ruler,
  Landmark,
  IndianRupee,
  Building2,
  ImagePlus,
  Upload,
  CheckCircle2,
  X,
  Save,
  RotateCcw,
} from "lucide-react";

import "./AddPackage.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const PACKAGE_API = `${API_BASE}/api/packages`;
const IMAGE_EXT_REGEX =
  /\.(jpg|jpeg|png|webp|gif|avif|bmp|tif|tiff|svg|heic|heif|ico|jfif)$/i;

const getImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
    return img;
  }
  return `${API_BASE}${img}`;
};

const initialFormData = {
  gridType: "On-Grid",
  packageName: "",
  capacity: "",
  subtitle: "",
  roofArea: "",
  centralSubsidy: "",
  stateSubsidy: "",
  grossEpc: "",
  netCost: "",
  modelAvailability: "",
  companyName: "",
  additionalDetails: "",
  status: "Active",
};

const AddPackage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const editIdFromQuery = searchParams.get("edit");
  const editItemFromState = location.state?.editItem || null;

  const [editingPackage, setEditingPackage] = useState(editItemFromState);
  const [formData, setFormData] = useState(
    editItemFromState
      ? {
          gridType: editItemFromState.gridType || "On-Grid",
          packageName: editItemFromState.packageName || "",
          capacity: editItemFromState.capacity || "",
          subtitle: editItemFromState.subtitle || "",
          roofArea: editItemFromState.roofArea || "",
          centralSubsidy: editItemFromState.centralSubsidy || "",
          stateSubsidy: editItemFromState.stateSubsidy || "",
          grossEpc: editItemFromState.grossEpc || "",
          netCost: editItemFromState.netCost || "",
          modelAvailability: editItemFromState.modelAvailability || "",
          companyName: editItemFromState.companyName || "",
          additionalDetails: editItemFromState.additionalDetails || "",
          status: editItemFromState.status || "Active",
        }
      : initialFormData
  );

  const [packageImage, setPackageImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    editItemFromState ? getImageUrl(editItemFromState.image) : ""
  );
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const loadPkg = (pkg) => {
      setEditingPackage(pkg);
      setFormData({
        gridType: pkg.gridType || "On-Grid",
        packageName: pkg.packageName || "",
        capacity: pkg.capacity || "",
        subtitle: pkg.subtitle || "",
        roofArea: pkg.roofArea || "",
        centralSubsidy: pkg.centralSubsidy || "",
        stateSubsidy: pkg.stateSubsidy || "",
        grossEpc: pkg.grossEpc || "",
        netCost: pkg.netCost || "",
        modelAvailability: pkg.modelAvailability || "",
        companyName: pkg.companyName || "",
        additionalDetails: pkg.additionalDetails || "",
        status: pkg.status || "Active",
      });
      setImagePreview(getImageUrl(pkg.image));
      setPackageImage(null);
      setRemoveExistingImage(false);
    };

    if (editItemFromState) {
      loadPkg(editItemFromState);
      return;
    }

    if (editIdFromQuery) {
      fetch(`${PACKAGE_API}/${editIdFromQuery}`)
        .then((res) => res.json())
        .then((result) => {
          if (result.success && result.data) loadPkg(result.data);
        })
        .catch(() => {});
    }
  }, [editItemFromState, editIdFromQuery]);

  /* HANDLE INPUT CHANGES */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* HANDLE IMAGE UPLOAD */

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const valid =
      (file.type && file.type.startsWith("image/")) ||
      IMAGE_EXT_REGEX.test(file.name || "");
    if (!valid) {
      alert("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setPackageImage(file);
    setRemoveExistingImage(false);
    setImagePreview(URL.createObjectURL(file));
  };

  /* REMOVE IMAGE */

  const removeImage = () => {
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setPackageImage(null);
    setImagePreview("");
    if (editingPackage?.image) setRemoveExistingImage(true);
  };

  /* HANDLE FORM SUBMISSION */

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      payload.append(key, value ?? "");
    });

    if (packageImage) {
      payload.append("image", packageImage);
    } else if (removeExistingImage) {
      payload.append("removeImage", "true");
    }

    try {
      setSaving(true);
      const isEdit = Boolean(editingPackage?._id);
      const url = isEdit ? `${PACKAGE_API}/${editingPackage._id}` : PACKAGE_API;
      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        body: payload,
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to save package");
      }

      setIsSubmitted(true);
      navigate("/admin/package/manage", {
        state: {
          toast: {
            type: "success",
            text: isEdit
              ? "Package updated successfully!"
              : "Package added successfully!",
          },
        },
      });
    } catch (error) {
      console.error("Error saving package:", error);
      alert(error.message || "Could not connect to backend server.");
    } finally {
      setSaving(false);
    }
  };

  /* RESET FORM */

  const handleReset = () => {
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setEditingPackage(null);
    setFormData(initialFormData);
    setPackageImage(null);
    setImagePreview("");
    setRemoveExistingImage(false);
    setIsSubmitted(false);
    if (editIdFromQuery || editItemFromState) {
      navigate("/admin/package/add", { replace: true });
    }
  };

  return (
    <div className="sxa-addpkg">

      {/* FORM */}

      <form
        className="sxa-addpkg__form"
        onSubmit={handleSubmit}
      >

        {/* SECTION 01 - GRID CONFIGURATION */}

        <section className="sxa-addpkg__section">

          <div className="sxa-addpkg__section-header">

            <div className="sxa-addpkg__section-icon">
              <Sun size={21} />
            </div>

            <div>
              <span className="sxa-addpkg__section-number">
                SECTION 01
              </span>

              <h2>Grid Configuration</h2>

              <p>
                Select the solar system configuration.
              </p>
            </div>

          </div>

          <div className="sxa-addpkg__grid-options">

            {[
              {
                name: "On-Grid",
                description: "Connected to the electricity grid",
                icon: <Zap size={24} />,
              },
              {
                name: "Off-Grid",
                description: "Independent solar power system",
                icon: <Sun size={24} />,
              },
              {
                name: "Hybrid",
                description: "Grid connection with battery backup",
                icon: <Layers size={24} />,
              },
            ].map((item) => (

              <label
                key={item.name}
                className={`sxa-addpkg__grid-card ${
                  formData.gridType === item.name
                    ? "is-selected"
                    : ""
                }`}
              >

                <input
                  type="radio"
                  name="gridType"
                  value={item.name}
                  checked={formData.gridType === item.name}
                  onChange={handleChange}
                />

                <div className="sxa-addpkg__grid-card-top">

                  <div className="sxa-addpkg__grid-card-icon">
                    {item.icon}
                  </div>

                  <span className="sxa-addpkg__radio-mark">
                    <CheckCircle2 size={19} />
                  </span>

                </div>

                <h3>{item.name}</h3>

                <p>{item.description}</p>

              </label>

            ))}

          </div>

        </section>


        {/* SECTION 02 - BASIC PACKAGE DETAILS */}

        <section className="sxa-addpkg__section">

          <div className="sxa-addpkg__section-header">

            <div className="sxa-addpkg__section-icon">
              <Package size={21} />
            </div>

            <div>
              <span className="sxa-addpkg__section-number">
                SECTION 02
              </span>

              <h2>Basic Package Details</h2>

              <p>
                Enter the primary information about your package.
              </p>
            </div>

          </div>

          <div className="sxa-addpkg__fields">

            {/* PACKAGE NAME */}

            <div className="sxa-addpkg__field">

              <label>
                Package Name <span>*</span>
              </label>

              <input
                type="text"
                name="packageName"
                placeholder="e.g. Premium Solar Package"
                value={formData.packageName}
                onChange={handleChange}
                required
              />

            </div>


            {/* PACKAGE CAPACITY */}

            <div className="sxa-addpkg__field">

              <label>
                Package Capacity <span>*</span>
              </label>

              <div className="sxa-addpkg__input-unit">

                <input
                  type="number"
                  min="0"
                  step="0.1"
                  name="capacity"
                  placeholder="e.g. 3"
                  value={formData.capacity}
                  onChange={handleChange}
                  required
                />

                <span>kW</span>

              </div>

            </div>


            {/* PACKAGE SUBTITLE */}

            <div className="sxa-addpkg__field sxa-addpkg__field--full">

              <label>
                Package Subtitle
              </label>

              <input
                type="text"
                name="subtitle"
                placeholder="e.g. Ideal solar solution for modern homes"
                value={formData.subtitle}
                onChange={handleChange}
              />

            </div>


            {/* PACKAGE IMAGE */}

            <div className="sxa-addpkg__field sxa-addpkg__field--full">

              <label>
                Package Image <span>*</span>
              </label>

              <div className="sxa-addpkg__upload-area">

                {imagePreview ? (

                  <div className="sxa-addpkg__image-preview">

                    <img
                      src={imagePreview}
                      alt="Package preview"
                    />

                    <div className="sxa-addpkg__image-info">

                      <strong>
                        {packageImage?.name}
                      </strong>

                      <span>
                        {(packageImage?.size / 1024).toFixed(1)} KB
                      </span>

                    </div>

                    <button
                      type="button"
                      className="sxa-addpkg__remove-image"
                      onClick={removeImage}
                      aria-label="Remove image"
                    >
                      <X size={17} />
                    </button>

                  </div>

                ) : (

                  <label className="sxa-addpkg__upload-label">

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      required
                    />

                    <div className="sxa-addpkg__upload-icon">
                      <ImagePlus size={27} />
                    </div>

                    <strong>
                      Upload Package Image
                    </strong>

                    <span>
                      Click to browse or drag and drop your image
                    </span>

                    <small>
                      PNG, JPG, WEBP supported
                    </small>

                    <div className="sxa-addpkg__upload-button">
                      <Upload size={15} />
                      Choose Image
                    </div>

                  </label>

                )}

              </div>

            </div>

          </div>

        </section>


        {/* SECTION 03 - PACKAGE SPECIFICATIONS */}

        <section className="sxa-addpkg__section">

          <div className="sxa-addpkg__section-header">

            <div className="sxa-addpkg__section-icon">
              <Ruler size={21} />
            </div>

            <div>
              <span className="sxa-addpkg__section-number">
                SECTION 03
              </span>

              <h2>Package Specifications</h2>

              <p>
                Define the technical specifications of the system.
              </p>
            </div>

          </div>

          <div className="sxa-addpkg__fields">

            {/* SYSTEM CAPACITY */}

            <div className="sxa-addpkg__field">

              <label>
                System Capacity <span>*</span>
              </label>

              <div className="sxa-addpkg__input-unit">

                <input
                  type="number"
                  min="0"
                  step="0.1"
                  name="capacity"
                  placeholder="Enter capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  required
                />

                <span>kW</span>

              </div>

            </div>


            {/* ROOF AREA */}

            <div className="sxa-addpkg__field">

              <label>
                Required Roof Area <span>*</span>
              </label>

              <div className="sxa-addpkg__input-unit">

                <input
                  type="number"
                  min="0"
                  name="roofArea"
                  placeholder="Enter roof area"
                  value={formData.roofArea}
                  onChange={handleChange}
                  required
                />

                <span>Sq. Ft.</span>

              </div>

            </div>

          </div>

        </section>


        {/* SECTION 04 - SUBSIDY DETAILS */}

        <section className="sxa-addpkg__section">

          <div className="sxa-addpkg__section-header">

            <div className="sxa-addpkg__section-icon">
              <Landmark size={21} />
            </div>

            <div>
              <span className="sxa-addpkg__section-number">
                SECTION 04
              </span>

              <h2>Subsidy Details</h2>

              <p>
                Configure central and state government subsidies.
              </p>
            </div>

          </div>

          <div className="sxa-addpkg__fields">

            {/* CENTRAL SUBSIDY */}

            <div className="sxa-addpkg__field">

              <label>
                Central Subsidy
              </label>

              <div className="sxa-addpkg__input-unit">

                <span className="sxa-addpkg__currency">
                  <IndianRupee size={16} />
                </span>

                <input
                  type="number"
                  min="0"
                  name="centralSubsidy"
                  placeholder="Enter amount"
                  value={formData.centralSubsidy}
                  onChange={handleChange}
                />

              </div>

            </div>


            {/* STATE SUBSIDY */}

            <div className="sxa-addpkg__field">

              <label>
                State Subsidy
              </label>

              <div className="sxa-addpkg__input-unit">

                <span className="sxa-addpkg__currency">
                  <IndianRupee size={16} />
                </span>

                <input
                  type="number"
                  min="0"
                  name="stateSubsidy"
                  placeholder="Enter amount"
                  value={formData.stateSubsidy}
                  onChange={handleChange}
                />

              </div>

            </div>

          </div>

        </section>


        {/* SECTION 05 - PRICING DETAILS */}

        <section className="sxa-addpkg__section sxa-addpkg__pricing-section">

          <div className="sxa-addpkg__section-header">

            <div className="sxa-addpkg__section-icon">
              <IndianRupee size={21} />
            </div>

            <div>
              <span className="sxa-addpkg__section-number">
                SECTION 05
              </span>

              <h2>Pricing Details</h2>

              <p>
                Set package pricing and product availability.
              </p>
            </div>

          </div>

          <div className="sxa-addpkg__fields">

            {/* GROSS EPC COST */}

            <div className="sxa-addpkg__field">

              <label>
                Gross EPC Cost <span>*</span>
              </label>

              <div className="sxa-addpkg__input-unit">

                <span className="sxa-addpkg__currency">
                  <IndianRupee size={17} />
                </span>

                <input
                  type="number"
                  min="0"
                  name="grossEpc"
                  placeholder="Enter gross EPC cost"
                  value={formData.grossEpc}
                  onChange={handleChange}
                  required
                />

              </div>

              <small>
                Total installation cost before subsidy.
              </small>

            </div>


            {/* NET COST */}

            <div className="sxa-addpkg__field">

              <label>
                Net Out-of-Pocket Cost <span>*</span>
              </label>

              <div className="sxa-addpkg__input-unit">

                <span className="sxa-addpkg__currency">
                  <IndianRupee size={17} />
                </span>

                <input
                  type="number"
                  min="0"
                  name="netCost"
                  placeholder="Enter net cost"
                  value={formData.netCost}
                  onChange={handleChange}
                  required
                />

              </div>

              <small>
                Customer payable amount after subsidy.
              </small>

            </div>


            {/* MODEL AVAILABILITY */}

            <div className="sxa-addpkg__field">

              <label>
                Model Availability
              </label>

              <input
                type="text"
                name="modelAvailability"
                placeholder="e.g. Available / Limited Stock"
                value={formData.modelAvailability}
                onChange={handleChange}
              />

            </div>


            {/* COMPANY NAME */}

            <div className="sxa-addpkg__field">

              <label>
                Company / Brand Name
              </label>

              <div className="sxa-addpkg__input-unit">

                <span className="sxa-addpkg__currency">
                  <Building2 size={17} />
                </span>

                <input
                  type="text"
                  name="companyName"
                  placeholder="Enter company name"
                  value={formData.companyName}
                  onChange={handleChange}
                />

              </div>

            </div>


            {/* ADDITIONAL DETAILS */}

            <div className="sxa-addpkg__field sxa-addpkg__field--full">

              <label>
                Additional Pricing / Model Details
              </label>

              <textarea
                name="additionalDetails"
                rows="4"
                placeholder="Enter inverter model, panel brand, warranty, pricing notes or other details..."
                value={formData.additionalDetails}
                onChange={handleChange}
              />

            </div>

          </div>

        </section>


        {/* FORM FOOTER */}

        <div className="sxa-addpkg__form-footer">

          <div className="sxa-addpkg__footer-note">
            <span className="sxa-addpkg__required">*</span>
            Required fields must be completed.
          </div>

          <div className="sxa-addpkg__actions">

            <button
              type="button"
              className="sxa-addpkg__reset-btn"
              onClick={handleReset}
            >
              <RotateCcw size={17} />
              Reset Form
            </button>

            <button
              type="submit"
              className="sxa-addpkg__submit-btn"
              disabled={saving}
            >
              <Save size={18} />
              {saving
                ? "Saving..."
                : editingPackage
                ? "Update Package"
                : "Add Package"}
            </button>

          </div>

        </div>


        {/* SUCCESS MESSAGE */}

        {isSubmitted && (
          <div className="sxa-addpkg__success">
            <CheckCircle2 size={19} />
            Package saved to database successfully!
          </div>
        )}

      </form>
    </div>
  );
};

export default AddPackage;
