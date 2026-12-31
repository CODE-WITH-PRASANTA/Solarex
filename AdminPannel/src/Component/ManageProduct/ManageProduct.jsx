import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { resolveMediaUrl } from "../../utils/resolveMediaUrl";
import "./ManageProduct.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const API_URL = `${API_BASE}/api/products`;

const CATEGORIES = [
  "Solar Panel",
  "Solar Inverter",
  "Solar Battery",
  "Solar Kit",
  "Solar Accessories",
  "Other",
];

const money = (v) => `₹${(Number(v) || 0).toLocaleString("en-IN")}`;
const stripHtml = (html = "") =>
  String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export default function ManageProduct() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All Categories");
  const [notice, setNotice] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to fetch products");
      setProducts(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setNotice({ type: "error", text: err.message || "Could not load products." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const handleEdit = (product) => {
    navigate("/admin/product/add", { state: { editProduct: product } });
  };

  const handleToggleStatus = async (product) => {
    const nextStatus = product.status === "Active" ? "Inactive" : "Active";
    try {
      const res = await fetch(`${API_URL}/${product._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      setProducts((prev) =>
        prev.map((item) => (item._id === product._id ? result.data : item))
      );
      setNotice({
        type: "success",
        text: `"${product.title}" marked as ${nextStatus}.`,
      });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete product "${product.title}"?`)) return;
    try {
      const res = await fetch(`${API_URL}/${product._id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete product");
      setProducts((prev) => prev.filter((item) => item._id !== product._id));
      setNotice({
        type: "success",
        text: `"${product.title}" deleted successfully.`,
      });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const q = search.trim().toLowerCase();
  const list = products.filter(
    (p) =>
      (filter === "All Categories" || p.category === filter) &&
      [p.title, p.category, p.type, p.powerCapacity].some((v) =>
        String(v || "").toLowerCase().includes(q)
      )
  );

  const clearFilters = () => {
    setSearch("");
    setFilter("All Categories");
  };

  return (
    <div className="solar-manage-product">
      <header className="mp-header">
        <div>
          <span className="mp-breadcrumb">
            Products / <strong>Manage Products</strong>
          </span>
          <h1>Manage Products</h1>
          <p>View, organise and manage your solar product inventory.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div className="mp-count">
            <strong>{products.length}</strong> Total Products
          </div>
          <button
            type="button"
            className="mp-edit-btn"
            style={{ width: "auto", padding: "10px 18px" }}
            onClick={() => navigate("/admin/product/add")}
          >
            + Add Product
          </button>
        </div>
      </header>

      {notice && (
        <div
          role="status"
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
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

      <div className="mp-toolbar">
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Category"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {["All Categories", ...CATEGORIES].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <p className="mp-results">
        Showing <strong>{list.length}</strong> of <strong>{products.length}</strong> products
      </p>

      {loading ? (
        <div className="mp-empty">
          <h3>Loading products…</h3>
        </div>
      ) : list.length === 0 ? (
        <div className="mp-empty">
          <h3>No products found</h3>
          {products.length > 0 ? (
            <button type="button" className="mp-edit-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          ) : (
            <button
              type="button"
              className="mp-edit-btn"
              onClick={() => navigate("/admin/product/add")}
            >
              + Add Your First Product
            </button>
          )}
        </div>
      ) : (
        <div className="mp-grid">
          {list.map((p) => {
            const cover = Array.isArray(p.photos) && p.photos.length > 0
              ? resolveMediaUrl(p.photos[0])
              : "";
            const isActive = p.status !== "Inactive";

            return (
              <article className="mp-card" key={p._id}>
                <div className="mp-visual" style={{ background: "#FFF8EF" }}>
                  {cover ? (
                    <img
                      src={cover}
                      alt={p.title}
                      loading="lazy"
                      style={{ objectFit: "contain", padding: "6px" }}
                    />
                  ) : (
                    <span className="mp-no-image">No image</span>
                  )}
                  <span className="mp-tag">{p.category}</span>
                </div>

                <div className="mp-content">
                  <button
                    type="button"
                    className="mp-status"
                    onClick={() => handleToggleStatus(p)}
                    title="Click to toggle status"
                    style={{
                      border: 0,
                      background: "transparent",
                      padding: 0,
                      cursor: "pointer",
                      color: isActive ? "#18794E" : "#C0392B",
                      fontWeight: 700,
                    }}
                  >
                    ● {isActive ? "Active" : "Inactive"}
                  </button>
                  <h3>{p.title}</h3>
                  <p className="mp-desc">{stripHtml(p.description) || "—"}</p>

                  <div className="mp-price">
                    <div>
                      <span>Selling Price</span>
                      <strong>
                        {money(
                          p.finalPrice > 0
                            ? p.finalPrice
                            : Math.round(
                                (Number(p.price) || 0) -
                                  ((Number(p.price) || 0) * (Number(p.discountPercentage) || 0)) / 100
                              )
                        )}
                      </strong>
                      {Number(p.discountPercentage) > 0 && (
                        <small
                          style={{
                            display: "block",
                            fontSize: "12px",
                            color: "#8C6D60",
                            textDecoration: "line-through",
                          }}
                        >
                          {money(p.price)}
                        </small>
                      )}
                    </div>
                    <div>
                      <span>Discount</span>
                      <strong>{p.discountPercentage || 0}%</strong>
                    </div>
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
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v || "—"}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="mp-flags">
                    Installation: {p.installationSupport || "—"} · Net Metering:{" "}
                    {p.netMeteringReady || "—"}
                  </p>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "8px" }}>
                    <button
                      type="button"
                      className="mp-edit-btn"
                      onClick={() => handleEdit(p)}
                    >
                      ✎ Edit Product
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      title="Delete product"
                      style={{
                        padding: "0 14px",
                        borderRadius: "10px",
                        border: "1px solid #F2CBC7",
                        background: "#FFF7F6",
                        color: "#C0392B",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
