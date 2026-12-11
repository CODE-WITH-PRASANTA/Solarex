
import React, { useMemo, useState } from "react";
import {
  Search,
  Package,
  Sun,
  Zap,
  Layers,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  IndianRupee,
  Ruler,
  Building2,
  Filter,
  ChevronDown,
  ImagePlus,
  Save,
  Power,
  RotateCcw,
} from "lucide-react";

import "./ManagePackage.css";

/* SAMPLE PACKAGE DATA */

const initialPackages = [
  {
    id: 1,
    gridType: "On-Grid",
    packageName: "Residential Solar Basic",
    capacity: "3",
    subtitle: "Affordable solar solution for modern homes",
    roofArea: "300",
    centralSubsidy: "78000",
    stateSubsidy: "0",
    grossEpc: "195000",
    netCost: "117000",
    modelAvailability: "Available",
    companyName: "Solarex Energy",
    additionalDetails: "High-efficiency solar panels with 25-year performance warranty.",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=900&q=85",
    status: "Active",
  },
  {
    id: 2,
    gridType: "Hybrid",
    packageName: "Premium Hybrid Solar",
    capacity: "5",
    subtitle: "Solar power with reliable battery backup",
    roofArea: "500",
    centralSubsidy: "78000",
    stateSubsidy: "0",
    grossEpc: "325000",
    netCost: "247000",
    modelAvailability: "Available",
    companyName: "Solarex Energy",
    additionalDetails: "Hybrid inverter with battery backup and smart monitoring.",
    image:
      "https://images.unsplash.com/photo-1497440001374-f26997328c1b?w=900&q=85",
    status: "Active",
  },
  {
    id: 3,
    gridType: "Off-Grid",
    packageName: "Independent Power System",
    capacity: "2",
    subtitle: "Independent electricity for remote locations",
    roofArea: "220",
    centralSubsidy: "0",
    stateSubsidy: "0",
    grossEpc: "185000",
    netCost: "185000",
    modelAvailability: "Limited Stock",
    companyName: "SunPower Solutions",
    additionalDetails: "Battery storage system with off-grid inverter.",
    image:
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=900&q=85",
    status: "Active",
  },
  {
    id: 4,
    gridType: "On-Grid",
    packageName: "Commercial Solar Pro",
    capacity: "10",
    subtitle: "Powerful solar setup for commercial buildings",
    roofArea: "1000",
    centralSubsidy: "0",
    stateSubsidy: "0",
    grossEpc: "650000",
    netCost: "650000",
    modelAvailability: "Available",
    companyName: "Solarex Energy",
    additionalDetails: "Commercial-grade panels and three-phase inverter.",
    image:
      "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=900&q=85",
    status: "Inactive",
  },
];

const emptyForm = {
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
};

const formatPrice = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "₹0";

  return `₹${amount.toLocaleString("en-IN")}`;
};

const ManagePackage = () => {
  const [packages, setPackages] = useState(initialPackages);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  const [editingPackage, setEditingPackage] = useState(null);
  const [viewingPackage, setViewingPackage] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [editImage, setEditImage] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");
  const [imageChanged, setImageChanged] = useState(false);

  /* FILTER AND SEARCH */

  const filteredPackages = useMemo(() => {
    let result = [...packages];

    if (activeFilter !== "All") {
      result = result.filter(
        (item) => item.gridType === activeFilter
      );
    }

    if (statusFilter !== "All") {
      result = result.filter(
        (item) => item.status === statusFilter
      );
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(
        (item) =>
          item.packageName.toLowerCase().includes(query) ||
          item.companyName.toLowerCase().includes(query) ||
          item.gridType.toLowerCase().includes(query) ||
          item.capacity.toString().includes(query)
      );
    }

    result.sort((a, b) =>
      sortOrder === "newest"
        ? b.id - a.id
        : a.id - b.id
    );

    return result;
  }, [packages, activeFilter, statusFilter, search, sortOrder]);

  /* STATISTICS */

  const totalPackages = packages.length;

  const onGridCount = packages.filter(
    (item) => item.gridType === "On-Grid"
  ).length;

  const offGridCount = packages.filter(
    (item) => item.gridType === "Off-Grid"
  ).length;

  const hybridCount = packages.filter(
    (item) => item.gridType === "Hybrid"
  ).length;

  /* OPEN EDIT MODAL */

  const handleEdit = (item) => {
    setEditingPackage(item);

    setFormData({
      gridType: item.gridType,
      packageName: item.packageName,
      capacity: item.capacity,
      subtitle: item.subtitle,
      roofArea: item.roofArea,
      centralSubsidy: item.centralSubsidy,
      stateSubsidy: item.stateSubsidy,
      grossEpc: item.grossEpc,
      netCost: item.netCost,
      modelAvailability: item.modelAvailability,
      companyName: item.companyName,
      additionalDetails: item.additionalDetails,
    });

    setEditImage(null);
    setEditImagePreview(item.image);
    setImageChanged(false);
  };

  /* INPUT CHANGE */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* EDIT IMAGE UPLOAD */

  const handleEditImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (editImagePreview && editImage) {
      URL.revokeObjectURL(editImagePreview);
    }

    setEditImage(file);
    setEditImagePreview(URL.createObjectURL(file));
    setImageChanged(true);
  };

  /* SAVE EDITED PACKAGE */

  const handleSave = (e) => {
    e.preventDefault();

    setPackages((prev) =>
      prev.map((item) =>
        item.id === editingPackage.id
          ? {
              ...item,
              ...formData,
              image: imageChanged
                ? editImagePreview
                : item.image,
            }
          : item
      )
    );

    closeEditModal();
  };

  /* CLOSE EDIT MODAL */

  const closeEditModal = () => {
    if (editImagePreview && editImage) {
      URL.revokeObjectURL(editImagePreview);
    }

    setEditingPackage(null);
    setFormData(emptyForm);
    setEditImage(null);
    setEditImagePreview("");
    setImageChanged(false);
  };

  /* DELETE PACKAGE */

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this solar package?"
    );

    if (!confirmed) return;

    setPackages((prev) =>
      prev.filter((item) => item.id !== id)
    );

    if (viewingPackage?.id === id) {
      setViewingPackage(null);
    }
  };

  /* TOGGLE PACKAGE STATUS */

  const toggleStatus = (id) => {
    setPackages((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === "Active"
                  ? "Inactive"
                  : "Active",
            }
          : item
      )
    );
  };

  /* GRID ICON */

  const getGridIcon = (type) => {
    if (type === "On-Grid") return <Zap size={15} />;
    if (type === "Off-Grid") return <Sun size={15} />;
    return <Layers size={15} />;
  };

  return (
    <div className="sxa-managepkg">

      {/* PAGE INTRO */}

      <div className="sxa-managepkg__intro">
        <div>
          <span className="sxa-managepkg__eyebrow">
            SOLAR PACKAGE MANAGEMENT
          </span>

          <h1>Manage Packages</h1>

          <p>
            View, update and organize all your solar installation packages.
          </p>
        </div>

        <div className="sxa-managepkg__intro-icon">
          <Package size={28} />
        </div>
      </div>


      {/* STATISTICS */}

      <div className="sxa-managepkg__stats">

        <div className="sxa-managepkg__stat-card">
          <div className="sxa-managepkg__stat-icon total">
            <Package size={21} />
          </div>

          <div>
            <span>Total Packages</span>
            <strong>{totalPackages}</strong>
            <small>All configurations</small>
          </div>
        </div>

        <div className="sxa-managepkg__stat-card">
          <div className="sxa-managepkg__stat-icon ongrid">
            <Zap size={21} />
          </div>

          <div>
            <span>On-Grid</span>
            <strong>{onGridCount}</strong>
            <small>Grid-connected systems</small>
          </div>
        </div>

        <div className="sxa-managepkg__stat-card">
          <div className="sxa-managepkg__stat-icon offgrid">
            <Sun size={21} />
          </div>

          <div>
            <span>Off-Grid</span>
            <strong>{offGridCount}</strong>
            <small>Independent systems</small>
          </div>
        </div>

        <div className="sxa-managepkg__stat-card">
          <div className="sxa-managepkg__stat-icon hybrid">
            <Layers size={21} />
          </div>

          <div>
            <span>Hybrid</span>
            <strong>{hybridCount}</strong>
            <small>Backup-enabled systems</small>
          </div>
        </div>

      </div>


      {/* PACKAGE MANAGEMENT AREA */}

      <section className="sxa-managepkg__content">

        {/* TOOLBAR */}

        <div className="sxa-managepkg__toolbar">

          <div className="sxa-managepkg__toolbar-title">
            <h2>All Solar Packages</h2>
            <span>{filteredPackages.length} packages found</span>
          </div>

          <div className="sxa-managepkg__toolbar-controls">

            <div className="sxa-managepkg__search">
              <Search size={18} />

              <input
                type="search"
                placeholder="Search packages..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <label className="sxa-managepkg__select-wrap">
              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <ChevronDown size={15} />
            </label>

            <label className="sxa-managepkg__select-wrap">
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

              <ChevronDown size={15} />
            </label>

          </div>

        </div>


        {/* GRID TYPE FILTERS */}

        <div className="sxa-managepkg__filters">

          {["All", "On-Grid", "Off-Grid", "Hybrid"].map(
            (filter) => (
              <button
                key={filter}
                type="button"
                className={
                  activeFilter === filter ? "is-active" : ""
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter === "All" ? (
                  <Package size={15} />
                ) : (
                  getGridIcon(filter)
                )}

                {filter}
              </button>
            )
          )}

        </div>


        {/* PACKAGE CARDS */}

        {filteredPackages.length > 0 ? (

          <div className="sxa-managepkg__grid">

            {filteredPackages.map((item) => (

              <article
                className="sxa-managepkg__card"
                key={item.id}
              >

                {/* IMAGE */}

                <div className="sxa-managepkg__card-image">

                  <img
                    src={item.image}
                    alt={item.packageName}
                  />

                  <span
                    className={`sxa-managepkg__grid-badge ${item.gridType
                      .toLowerCase()
                      .replace("-", "")}`}
                  >
                    {getGridIcon(item.gridType)}
                    {item.gridType}
                  </span>

                  <span
                    className={`sxa-managepkg__status ${
                      item.status === "Active"
                        ? "active"
                        : "inactive"
                    }`}
                  >
                    <span />
                    {item.status}
                  </span>

                </div>


                {/* CARD DETAILS */}

                <div className="sxa-managepkg__card-body">

                  <div className="sxa-managepkg__card-heading">
                    <div>
                      <span className="sxa-managepkg__capacity">
                        {item.capacity} kW SOLAR SYSTEM
                      </span>

                      <h3>{item.packageName}</h3>

                      <p>{item.subtitle}</p>
                    </div>
                  </div>


                  {/* SPECIFICATIONS */}

                  <div className="sxa-managepkg__specs">

                    <div>
                      <Ruler size={16} />
                      <span>Roof Area</span>
                      <strong>{item.roofArea} sq.ft.</strong>
                    </div>

                    <div>
                      <Building2 size={16} />
                      <span>Company</span>
                      <strong>{item.companyName}</strong>
                    </div>

                  </div>


                  {/* PRICING */}

                  <div className="sxa-managepkg__pricing">

                    <span>Package Price</span>

                    <strong>
                      {formatPrice(item.netCost)}
                    </strong>

                    <small>
                      Gross EPC: {formatPrice(item.grossEpc)}
                    </small>

                  </div>


                  {/* ACTIONS */}

                  <div className="sxa-managepkg__card-actions">

                    <button
                      type="button"
                      className="sxa-managepkg__view-btn"
                      onClick={() => setViewingPackage(item)}
                    >
                      <Eye size={16} />
                      View
                    </button>

                    <button
                      type="button"
                      className="sxa-managepkg__edit-btn"
                      onClick={() => handleEdit(item)}
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className="sxa-managepkg__delete-btn"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete ${item.packageName}`}
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>


                  {/* STATUS CONTROL */}

                  <button
                    type="button"
                    className={`sxa-managepkg__status-toggle ${
                      item.status === "Active"
                        ? "is-active"
                        : ""
                    }`}
                    onClick={() => toggleStatus(item.id)}
                  >
                    <Power size={14} />

                    {item.status === "Active"
                      ? "Deactivate Package"
                      : "Activate Package"}
                  </button>

                </div>

              </article>

            ))}

          </div>

        ) : (

          <div className="sxa-managepkg__empty">

            <div>
              <Package size={32} />
            </div>

            <h3>No packages found</h3>

            <p>
              Try changing your search or filter to find packages.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveFilter("All");
                setStatusFilter("All");
              }}
            >
              <RotateCcw size={15} />
              Clear Filters
            </button>

          </div>

        )}

      </section>


      {/* VIEW PACKAGE MODAL */}

      {viewingPackage && (

        <div
          className="sxa-managepkg__modal-overlay"
          onClick={() => setViewingPackage(null)}
        >

          <div
            className="sxa-managepkg__modal sxa-managepkg__view-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="sxa-managepkg__modal-header">

              <div>
                <span>PACKAGE INFORMATION</span>
                <h2>Package Overview</h2>
              </div>

              <button
                type="button"
                onClick={() => setViewingPackage(null)}
                aria-label="Close"
              >
                <X size={21} />
              </button>

            </div>

            <div className="sxa-managepkg__view-content">

              <img
                src={viewingPackage.image}
                alt={viewingPackage.packageName}
              />

              <div className="sxa-managepkg__view-title">

                <span>{viewingPackage.gridType}</span>

                <h3>{viewingPackage.packageName}</h3>

                <p>{viewingPackage.subtitle}</p>

              </div>

              <div className="sxa-managepkg__view-grid">

                <div>
                  <span>Capacity</span>
                  <strong>{viewingPackage.capacity} kW</strong>
                </div>

                <div>
                  <span>Roof Area</span>
                  <strong>{viewingPackage.roofArea} sq.ft.</strong>
                </div>

                <div>
                  <span>Central Subsidy</span>
                  <strong>{formatPrice(viewingPackage.centralSubsidy)}</strong>
                </div>

                <div>
                  <span>State Subsidy</span>
                  <strong>{formatPrice(viewingPackage.stateSubsidy)}</strong>
                </div>

                <div>
                  <span>Gross EPC</span>
                  <strong>{formatPrice(viewingPackage.grossEpc)}</strong>
                </div>

                <div>
                  <span>Net Cost</span>
                  <strong>{formatPrice(viewingPackage.netCost)}</strong>
                </div>

                <div>
                  <span>Availability</span>
                  <strong>{viewingPackage.modelAvailability || "Not specified"}</strong>
                </div>

                <div>
                  <span>Company</span>
                  <strong>{viewingPackage.companyName || "Not specified"}</strong>
                </div>

              </div>

              <div className="sxa-managepkg__view-extra">
                <span>Additional Details</span>
                <p>
                  {viewingPackage.additionalDetails ||
                    "No additional details provided."}
                </p>
              </div>

            </div>

            <div className="sxa-managepkg__modal-footer">

              <button
                type="button"
                onClick={() => setViewingPackage(null)}
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  const selected = viewingPackage;
                  setViewingPackage(null);
                  handleEdit(selected);
                }}
              >
                <Pencil size={16} />
                Edit Package
              </button>

            </div>

          </div>

        </div>

      )}


      {/* EDIT PACKAGE MODAL */}

      {editingPackage && (

        <div
          className="sxa-managepkg__modal-overlay"
          onClick={closeEditModal}
        >

          <div
            className="sxa-managepkg__modal sxa-managepkg__edit-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="sxa-managepkg__modal-header">

              <div>
                <span>PACKAGE MANAGEMENT</span>
                <h2>Edit Solar Package</h2>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Close"
              >
                <X size={21} />
              </button>

            </div>

            <form onSubmit={handleSave}>

              <div className="sxa-managepkg__edit-content">

                {/* GRID TYPE */}

                <div className="sxa-managepkg__edit-field full">
                  <label>Grid Configuration</label>

                  <select
                    name="gridType"
                    value={formData.gridType}
                    onChange={handleChange}
                  >
                    <option>On-Grid</option>
                    <option>Off-Grid</option>
                    <option>Hybrid</option>
                  </select>
                </div>


                {/* BASIC DETAILS */}

                <div className="sxa-managepkg__edit-field">
                  <label>Package Name *</label>

                  <input
                    name="packageName"
                    value={formData.packageName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sxa-managepkg__edit-field">
                  <label>Package Capacity (kW) *</label>

                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sxa-managepkg__edit-field full">
                  <label>Package Subtitle</label>

                  <input
                    name="subtitle"
                    value={formData.subtitle}
                    onChange={handleChange}
                  />
                </div>


                {/* IMAGE */}

                <div className="sxa-managepkg__edit-field full">
                  <label>Package Image</label>

                  <div className="sxa-managepkg__edit-image">

                    <img
                      src={editImagePreview}
                      alt="Package preview"
                    />

                    <label>
                      <ImagePlus size={16} />
                      Change Image

                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleEditImage}
                      />
                    </label>

                  </div>
                </div>


                {/* SPECIFICATIONS */}

                <div className="sxa-managepkg__edit-field">
                  <label>System Capacity (kW)</label>

                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                  />
                </div>

                <div className="sxa-managepkg__edit-field">
                  <label>Roof Area (Sq. Ft.)</label>

                  <input
                    type="number"
                    min="0"
                    name="roofArea"
                    value={formData.roofArea}
                    onChange={handleChange}
                  />
                </div>


                {/* SUBSIDY */}

                <div className="sxa-managepkg__edit-field">
                  <label>Central Subsidy (₹)</label>

                  <input
                    type="number"
                    min="0"
                    name="centralSubsidy"
                    value={formData.centralSubsidy}
                    onChange={handleChange}
                  />
                </div>

                <div className="sxa-managepkg__edit-field">
                  <label>State Subsidy (₹)</label>

                  <input
                    type="number"
                    min="0"
                    name="stateSubsidy"
                    value={formData.stateSubsidy}
                    onChange={handleChange}
                  />
                </div>


                {/* PRICING */}

                <div className="sxa-managepkg__edit-field">
                  <label>Gross EPC Cost (₹) *</label>

                  <input
                    type="number"
                    min="0"
                    name="grossEpc"
                    value={formData.grossEpc}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sxa-managepkg__edit-field">
                  <label>Net Cost (₹) *</label>

                  <input
                    type="number"
                    min="0"
                    name="netCost"
                    value={formData.netCost}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sxa-managepkg__edit-field">
                  <label>Model Availability</label>

                  <input
                    name="modelAvailability"
                    value={formData.modelAvailability}
                    onChange={handleChange}
                  />
                </div>

                <div className="sxa-managepkg__edit-field">
                  <label>Company / Brand Name</label>

                  <input
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                  />
                </div>

                <div className="sxa-managepkg__edit-field full">
                  <label>Additional Details</label>

                  <textarea
                    rows="3"
                    name="additionalDetails"
                    value={formData.additionalDetails}
                    onChange={handleChange}
                  />
                </div>

              </div>

              <div className="sxa-managepkg__modal-footer">

                <button
                  type="button"
                  onClick={closeEditModal}
                >
                  Cancel
                </button>

                <button type="submit">
                  <Save size={16} />
                  Save Changes
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
};

export default ManagePackage;
