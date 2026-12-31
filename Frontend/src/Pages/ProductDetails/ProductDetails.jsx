import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaHeart,
  FaRegHeart,
  FaShoppingCart,
  FaMinus,
  FaPlus,
  FaBolt,
  FaRulerCombined,
  FaShieldAlt,
  FaSolarPanel,
  FaArrowRight,
} from "react-icons/fa";
import { slugifyProduct } from "../../data/productsData";
import { resolveMediaUrl } from "../../utils/resolveMediaUrl";
import { useShop } from "../../context/ShopContext";
import "./ProductDetails.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const formatINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const toNum = (v) => Number(String(v ?? "").replace(/[^\d.]/g, "")) || 0;
const stripHtml = (html = "") =>
  String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

const normalize = (p) => {
  const mrp = toNum(p.price);
  const discount = Math.min(100, Math.max(0, toNum(p.discountPercentage)));
  const finalPrice =
    toNum(p.finalPrice) > 0
      ? toNum(p.finalPrice)
      : Math.round(mrp - (mrp * discount) / 100);
  const photos = Array.isArray(p.photos)
    ? p.photos.map(resolveMediaUrl).filter(Boolean)
    : [];

  return {
    ...p,
    id: p._id || p.id,
    slug: p.slug || slugifyProduct(p.title || p.name),
    name: p.title || p.name || "Solar Product",
    mrp,
    discount,
    price: finalPrice || mrp,
    photos,
    image: photos[0] || "",
  };
};

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("specs");
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [activePhoto, setActivePhoto] = useState("");
  const [loading, setLoading] = useState(true);

  const {
    getItemQty,
    isWishlisted,
    addToCart,
    incrementQty,
    decrementQty,
    toggleWishlist,
  } = useShop();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [detailRes, listRes] = await Promise.all([
          fetch(`${API_BASE}/api/products/${encodeURIComponent(slug || "")}`),
          fetch(`${API_BASE}/api/products?active=true`),
        ]);

        if (detailRes.ok) {
          const detailJson = await detailRes.json();
          if (detailJson.data) {
            const norm = normalize(detailJson.data);
            setProduct(norm);
            setActivePhoto(norm.photos[0] || "");
          } else {
            setProduct(null);
          }
        } else {
          setProduct(null);
        }

        if (listRes.ok) {
          const listJson = await listRes.json();
          setAllProducts(
            Array.isArray(listJson.data) ? listJson.data.map(normalize) : []
          );
        }
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const related = useMemo(() => {
    if (!product) return [];
    const sameCat = allProducts.filter(
      (p) => p.category === product.category && p.id !== product.id
    );
    if (sameCat.length >= 4) return sameCat.slice(0, 4);
    const others = allProducts.filter(
      (p) => p.category !== product.category && p.id !== product.id
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [product, allProducts]);

  if (loading) {
    return (
      <section className="pd-page">
        <div className="pd-notfound">
          <p>Loading product details…</p>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="pd-page">
        <div className="pd-notfound">
          <div className="pd-notfound-icon">
            <FaSolarPanel />
          </div>
          <h1>Product Not Found</h1>
          <p>We couldn&apos;t find the solar product you&apos;re looking for.</p>
          <Link to="/product" className="pd-btn-primary">
            <FaArrowLeft /> Back to Products
          </Link>
        </div>
      </section>
    );
  }

  const image = activePhoto || product.image || "";
  const qty = getItemQty(product.id);
  const liked = isWishlisted(product.id);
  const estEmi = toNum(product.emiPerMonth) || Math.round(product.price / 36);
  const subsidy = toNum(product.subsidyAmount);

  const handleBuyNow = () => {
    if (qty === 0) {
      addToCart({ ...product, image: product.image }, 1);
    }
    navigate("/cart");
  };

  const specs = [
    { label: "Category", value: product.category },
    product.type ? { label: "System Type", value: product.type } : null,
    product.powerCapacity ? { label: "Power / Capacity", value: product.powerCapacity } : null,
    product.areaRequired ? { label: "Area Required", value: `${product.areaRequired} sq.ft` } : null,
    product.warranty ? { label: "Warranty", value: product.warranty } : null,
    product.installationSupport
      ? { label: "Installation Support", value: product.installationSupport }
      : null,
    product.netMeteringReady
      ? { label: "Net Metering Ready", value: product.netMeteringReady }
      : null,
    subsidy > 0 ? { label: "Subsidy Amount", value: formatINR(subsidy) } : null,
  ].filter(Boolean);

  return (
    <section className="pd-page">
      {/* Top Breadcrumb Bar (matches URL: /product/:slug) */}
      <div className="pd-breadcrumb-wrap">
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/product">Product</Link>
          <span>/</span>
          <strong>{product.name}</strong>
        </nav>

        <button
          type="button"
          className="pd-back-link"
          onClick={() => navigate("/product")}
        >
          <FaArrowLeft /> All Products
        </button>
      </div>

      {/* Main Split Hero */}
      <div className="pd-hero">
        {/* Left: Product Gallery */}
        <div className="pd-media-col">
          <div className="pd-image-card">
            <span className="pd-category-pill">{product.type || product.category}</span>
            <button
              type="button"
              className={`pd-media-heart ${liked ? "is-liked" : ""}`}
              onClick={() => toggleWishlist({ ...product, image: product.image })}
              aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={liked}
            >
              {liked ? <FaHeart /> : <FaRegHeart />}
            </button>

            <div className="pd-image-frame">
              {image ? (
                <img src={image} alt={product.name} />
              ) : (
                <FaSolarPanel className="pd-image-fallback" />
              )}
            </div>

            {product.photos.length > 1 && (
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "12px",
                  overflowX: "auto",
                  paddingBottom: "4px",
                }}
              >
                {product.photos.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActivePhoto(url)}
                    style={{
                      width: "68px",
                      height: "60px",
                      flexShrink: 0,
                      borderRadius: "10px",
                      overflow: "hidden",
                      border:
                        url === image ? "2px solid #B34F05" : "1px solid #F0DFC9",
                      background: "#fff",
                      padding: "2px",
                      cursor: "pointer",
                    }}
                  >
                    <img
                      src={url}
                      alt={`${product.name} ${idx + 1}`}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Product Info & Actions */}
        <div className="pd-info-col">
          <p className="pd-eyebrow">
            {product.category} {product.type ? `• ${product.type}` : ""}
          </p>
          <h1 className="pd-title">{product.name}</h1>

          <div className="pd-price-box">
            <div style={{ display: "flex", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
              <div className="pd-price-main">{formatINR(product.price)}</div>
              {product.discount > 0 && (
                <>
                  <span style={{ fontSize: "17px", color: "#8C6D60", textDecoration: "line-through" }}>
                    {formatINR(product.mrp)}
                  </span>
                  <span
                    style={{
                      padding: "3px 10px",
                      borderRadius: "999px",
                      background: "#EAF7EF",
                      border: "1px solid #B6E0C5",
                      color: "#18794E",
                      fontSize: "12.5px",
                      fontWeight: 800,
                    }}
                  >
                    {product.discount}% OFF
                  </span>
                </>
              )}
            </div>
            <div className="pd-price-meta">
              <span className="pd-emi-pill">EMI from {formatINR(estEmi)}/mo*</span>
              {subsidy > 0 && (
                <span className="pd-emi-pill">Subsidy {formatINR(subsidy)}</span>
              )}
            </div>
          </div>

          {product.description ? (
            <div
              className="pd-desc"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          ) : null}

          <div className="pd-metrics">
            {product.powerCapacity && (
              <div className="pd-metric">
                <FaBolt className="pd-metric-icon" />
                <div>
                  <span>Capacity</span>
                  <strong>{product.powerCapacity}</strong>
                </div>
              </div>
            )}
            {product.areaRequired && (
              <div className="pd-metric">
                <FaRulerCombined className="pd-metric-icon" />
                <div>
                  <span>Space Needed</span>
                  <strong>{product.areaRequired} sq.ft</strong>
                </div>
              </div>
            )}
            {product.warranty && (
              <div className="pd-metric">
                <FaShieldAlt className="pd-metric-icon" />
                <div>
                  <span>Warranty</span>
                  <strong>{product.warranty}</strong>
                </div>
              </div>
            )}
          </div>

          <div className="pd-actions">
            {qty > 0 ? (
              <div className="pd-counter" role="group" aria-label={`Quantity for ${product.name}`}>
                <button
                  type="button"
                  onClick={() => decrementQty(product.id)}
                  aria-label="Decrease quantity"
                >
                  <FaMinus />
                </button>
                <div className="pd-counter-center">
                  <strong>{qty}</strong>
                  <span>in cart</span>
                </div>
                <button
                  type="button"
                  onClick={() => incrementQty(product.id)}
                  aria-label="Increase quantity"
                >
                  <FaPlus />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="pd-btn-outline"
                onClick={() => addToCart({ ...product, image: product.image }, 1)}
              >
                <FaShoppingCart /> Add to Cart
              </button>
            )}

            <button
              type="button"
              className="pd-btn-primary"
              onClick={handleBuyNow}
            >
              Buy Now <FaArrowRight />
            </button>
          </div>
        </div>
      </div>

      {/* Details Tabs */}
      <div className="pd-tabs-section">
        <div className="pd-tabs-bar" role="tablist">
          {[
            { id: "specs", label: "Technical Specifications" },
            { id: "overview", label: "Overview" },
            { id: "warranty", label: "Installation & Warranty" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`pd-tab-btn ${activeTab === tab.id ? "is-active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="pd-tab-panel">
          {activeTab === "overview" && (
            <div className="pd-overview-card">
              {product.overview ? (
                <div dangerouslySetInnerHTML={{ __html: product.overview }} />
              ) : (
                <p>{stripHtml(product.description) || "Premium Solarex product built for reliable performance."}</p>
              )}
            </div>
          )}

          {activeTab === "specs" && (
            <div className="pd-spec-grid">
              {specs.map((row) => (
                <div className="pd-spec-row" key={row.label}>
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                </div>
              ))}
            </div>
          )}

          {activeTab === "warranty" && (
            <div className="pd-overview-grid">
              <div className="pd-overview-card">
                <h3>Installation Details</h3>
                {product.installationDetails ? (
                  <div dangerouslySetInnerHTML={{ __html: product.installationDetails }} />
                ) : (
                  <p>Professional installation support by certified Solarex engineers.</p>
                )}
              </div>
              <div className="pd-overview-card">
                <h3>Warranty Details</h3>
                {product.warrantyDetails ? (
                  <div dangerouslySetInnerHTML={{ __html: product.warrantyDetails }} />
                ) : (
                  <p>Backed by manufacturer and Solarex performance warranty support.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="pd-related">
          <div className="pd-related-head">
            <div>
              <p className="pd-eyebrow">You May Also Like</p>
              <h2>Related Solar Products</h2>
            </div>
            <Link to="/product" className="pd-view-all">
              View All <FaArrowRight />
            </Link>
          </div>

          <div className="pd-related-grid">
            {related.map((item) => {
              const rImg = item.image || "";
              const rQty = getItemQty(item.id);
              const rLiked = isWishlisted(item.id);
              return (
                <article className="pd-rel-card" key={item.id}>
                  <button
                    type="button"
                    className={`pd-rel-heart ${rLiked ? "is-liked" : ""}`}
                    onClick={() => toggleWishlist({ ...item, image: rImg })}
                    aria-label={rLiked ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    {rLiked ? <FaHeart /> : <FaRegHeart />}
                  </button>

                  <Link to={`/product/${item.slug}`} className="pd-rel-link">
                    <div className="pd-rel-img">
                      {rImg ? <img src={rImg} alt={item.name} loading="lazy" /> : <FaSolarPanel />}
                    </div>
                    <span className="pd-rel-cat">{item.type || item.category}</span>
                    <h3>{item.name}</h3>
                    <p className="pd-rel-price">{formatINR(item.price)}</p>
                  </Link>

                  {rQty > 0 ? (
                    <div className="pd-rel-counter">
                      <button type="button" onClick={() => decrementQty(item.id)} aria-label="Decrease">
                        <FaMinus />
                      </button>
                      <span>{rQty}</span>
                      <button type="button" onClick={() => incrementQty(item.id)} aria-label="Increase">
                        <FaPlus />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="pd-rel-add"
                      onClick={() => addToCart({ ...item, image: rImg }, 1)}
                    >
                      <FaShoppingCart /> Add to Cart
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
