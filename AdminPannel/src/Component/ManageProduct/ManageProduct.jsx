import React, { useState } from "react";
import "./ManageProduct.css";

const products = [
  { id: 1, image: "/images/solar-panel.jpg", title: "Adani 550W Mono PERC Solar Panel", description: "High-efficiency mono PERC solar panel designed for residential and commercial solar installations.", price: "14500", discountPercentage: "12", emiPerMonth: "1250", subsidyAmount: "7800", overview: "Premium 550W solar panel with excellent energy generation, durable construction and high conversion efficiency.", category: "Solar Panel", type: "On-Grid", powerCapacity: "550W", areaRequired: "28 sq. ft.", installationSupport: "Available", warranty: "25 Years", netMeteringReady: "Yes", installationDetails: "Professional installation support is available. Site inspection and mounting guidance included.", warrantyDetails: "25-year performance warranty and 12-year product warranty, subject to manufacturer terms.", status: "Active" },
  { id: 2, image: "/images/solar-inverter.jpg", title: "Luminous 5kW Hybrid Solar Inverter", description: "A reliable hybrid inverter suitable for homes and small commercial solar systems.", price: "68500", discountPercentage: "8", emiPerMonth: "3200", subsidyAmount: "0", overview: "Smart hybrid inverter with grid and battery compatibility, intelligent energy management and reliable output.", category: "Solar Inverter", type: "Hybrid", powerCapacity: "5kW", areaRequired: "Wall mounted", installationSupport: "Available", warranty: "5 Years", netMeteringReady: "Yes", installationDetails: "Installation assistance and system configuration support are available.", warrantyDetails: "5-year manufacturer warranty. Warranty claims are subject to product terms.", status: "Active" },
  { id: 3, image: "/images/solar-battery.jpg", title: "Exide Solar Battery 200Ah", description: "Heavy-duty solar battery designed for dependable backup and off-grid solar applications.", price: "22500", discountPercentage: "5", emiPerMonth: "1900", subsidyAmount: "0", overview: "A dependable solar battery solution with robust construction and reliable backup performance.", category: "Solar Battery", type: "Off-Grid", powerCapacity: "200Ah", areaRequired: "Floor space", installationSupport: "Not Available", warranty: "3 Years", netMeteringReady: "No", installationDetails: "Customer-arranged installation. Please follow the manufacturer's installation guidelines.", warrantyDetails: "3-year manufacturer warranty, subject to applicable terms and conditions.", status: "Active" },
];

const CATEGORIES = ["Solar Panel", "Solar Inverter", "Solar Battery", "Solar Kit", "Solar Accessories", "Other"];

const money = (v) => `₹${(Number(v) || 0).toLocaleString("en-IN")}`;

export default function ManageProduct({ onEdit }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All Categories");

  const q = search.trim().toLowerCase();
  const list = products.filter(
    (p) =>
      (filter === "All Categories" || p.category === filter) &&
      [p.title, p.category, p.type, p.powerCapacity].some((v) => v.toLowerCase().includes(q))
  );

  const clearFilters = () => {
    setSearch("");
    setFilter("All Categories");
  };

  return (
    <div className="solar-manage-product">
      <header className="mp-header">
        <div>
          <span className="mp-breadcrumb">Products / <strong>Manage Products</strong></span>
          <h1>Manage Products</h1>
          <p>View, organise and manage your solar product inventory.</p>
        </div>
        <div className="mp-count"><strong>{products.length}</strong> Total Products</div>
      </header>

      <div className="mp-toolbar">
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select aria-label="Category" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {["All Categories", ...CATEGORIES].map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <p className="mp-results">
        Showing <strong>{list.length}</strong> of <strong>{products.length}</strong> products
      </p>

      {list.length === 0 ? (
        <div className="mp-empty">
          <h3>No products found</h3>
          <button type="button" className="mp-edit-btn" onClick={clearFilters}>Clear Filters</button>
        </div>
      ) : (
        <div className="mp-grid">
          {list.map((p) => (
            <article className="mp-card" key={p.id}>
              <div className="mp-visual">
                <span className="mp-no-image">No image</span>
                <img
                  src={p.image}
                  alt={p.title}
                  loading="lazy"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
                <span className="mp-tag">{p.category}</span>
              </div>

              <div className="mp-content">
                <span className="mp-status">● {p.status}</span>
                <h3>{p.title}</h3>
                <p className="mp-desc">{p.description}</p>

                <div className="mp-price">
                  <div><span>Selling Price</span><strong>{money(p.price)}</strong></div>
                  <div><span>Discount</span><strong>{p.discountPercentage || 0}%</strong></div>
                </div>

                <dl className="mp-details">
                  {[
                    ["Power / Capacity", p.powerCapacity],
                    ["System Type", p.type],
                    ["EMI / Month", money(p.emiPerMonth)],
                    ["Subsidy", money(p.subsidyAmount)],
                    ["Area Required", p.areaRequired],
                    ["Warranty", p.warranty],
                  ].map(([k, v]) => (
                    <div key={k}><dt>{k}</dt><dd>{v || "—"}</dd></div>
                  ))}
                </dl>

                <p className="mp-flags">
                  Installation: {p.installationSupport} · Net Metering: {p.netMeteringReady}
                </p>

                <button type="button" className="mp-edit-btn" onClick={() => onEdit?.(p)}>
                  ✎ Edit Product
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}