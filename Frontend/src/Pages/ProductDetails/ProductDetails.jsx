import React, { useState, useMemo } from "react";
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
  FaBatteryFull,
  FaShieldAlt,
  FaTools,
  FaCheckCircle,
  FaPhoneAlt,
  FaSolarPanel,
  FaSun,
  FaArrowRight,
} from "react-icons/fa";
import { DUMMY_PRODUCTS, findProductBySlug, slugifyProduct } from "../../data/productsData";
import { useShop } from "../../context/ShopContext";
import "./ProductDetails.css";

const formatINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

const TRUST_BADGES = [
  { icon: <FaShieldAlt />, title: "MNRE Approved", sub: "Govt. subsidy eligible" },
  { icon: <FaCheckCircle />, title: "25-Yr Warranty", sub: "Performance assured" },
  { icon: <FaTools />, title: "Free Site Survey", sub: "Expert engineering" },
  { icon: <FaSun />, title: "Net Metering", sub: "End-to-end support" },
];

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const {
    getItemQty,
    isWishlisted,
    addToCart,
    incrementQty,
    decrementQty,
    toggleWishlist,
  } = useShop();

  const product = useMemo(() => findProductBySlug(slug, DUMMY_PRODUCTS), [slug]);

  const related = useMemo(() => {
    if (!product) return [];
    const sameCat = DUMMY_PRODUCTS.filter(
      (p) => p.category === product.category && p.id !== product.id
    );
    if (sameCat.length >= 4) return sameCat.slice(0, 4);
    const others = DUMMY_PRODUCTS.filter(
      (p) => p.category !== product.category && p.id !== product.id
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <section className="pd-page">
        <div className="pd-notfound">
          <div className="pd-notfound-icon">
            <FaSolarPanel />
          </div>
          <h1>Product Not Found</h1>
          <p>We couldn't find the solar product you're looking for.</p>
          <Link to="/product" className="pd-btn-primary">
            <FaArrowLeft /> Back to Products
          </Link>
        </div>
      </section>
    );
  }

  const image = product.images?.[0] || product.image || "";
  const qty = getItemQty(product.id);
  const liked = isWishlisted(product.id);
  const estEmi = Math.round(product.price / 36);

  const handleBuyNow = () => {
    if (qty === 0) {
      addToCart({ ...product, image }, 1);
    }
    navigate("/cart");
  };

  const specs = [
    { label: "Category", value: product.category },
    { label: "Type / Sub-category", value: product.subCategory },
    product.power ? { label: "Power / Capacity", value: `${product.power} kW` } : null,
    product.area ? { label: "Area Required", value: `${product.area} sq.ft` } : null,
    product.backup ? { label: "Battery Backup", value: `${product.backup} Hours` } : null,
    { label: "Warranty", value: "Up to 25 Years Performance" },
    { label: "Installation Support", value: "PAN-Odisha Certified Team" },
    { label: "Net Metering Ready", value: "Yes (Discom Support Included)" },
  ].filter(Boolean);

  return (
    <section className="pd-page">
      {/* Top Breadcrumb Bar */}
      <div className="pd-breadcrumb-wrap">
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/product">Products</Link>
          <span>/</span>
          <span>{product.category}</span>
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
        {/* Left: Product Visual */}
        <div className="pd-media-col">
          <div className="pd-image-card">
            <span className="pd-category-pill">{product.subCategory || product.category}</span>
            <button
              type="button"
              className={`pd-media-heart ${liked ? "is-liked" : ""}`}
              onClick={() => toggleWishlist({ ...product, image })}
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
          </div>

          <div className="pd-trust-grid">
            {TRUST_BADGES.map((b) => (
              <div className="pd-trust-item" key={b.title}>
                <div className="pd-trust-icon">{b.icon}</div>
                <div>
                  <strong>{b.title}</strong>
                  <span>{b.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Product Info & Actions */}
        <div className="pd-info-col">
          <p className="pd-eyebrow">
            {product.category} {product.subCategory ? `• ${product.subCategory}` : ""}
          </p>
          <h1 className="pd-title">{product.name}</h1>

          <div className="pd-price-box">
            <div className="pd-price-main">{formatINR(product.price)}</div>
            <div className="pd-price-meta">
              <span className="pd-emi-pill">EMI from {formatINR(estEmi)}/mo*</span>
              <span className="pd-tax-note">Subsidy applicable for residential orders</span>
            </div>
          </div>

          <p className="pd-desc">
            {product.description} Engineered for high Indian ambient temperatures with
            reliable efficiency, durable build quality, and dedicated Solarex after-sales support.
          </p>

          {/* Key Metric Pills */}
          <div className="pd-metrics">
            {product.power > 0 && (
              <div className="pd-metric">
                <FaBolt className="pd-metric-icon" />
                <div>
                  <span>Capacity</span>
                  <strong>{product.power} kW</strong>
                </div>
              </div>
            )}
            {product.area > 0 && (
              <div className="pd-metric">
                <FaRulerCombined className="pd-metric-icon" />
                <div>
                  <span>Space Needed</span>
                  <strong>{product.area} sq.ft</strong>
                </div>
              </div>
            )}
            {product.backup > 0 && (
              <div className="pd-metric">
                <FaBatteryFull className="pd-metric-icon" />
                <div>
                  <span>Backup</span>
                  <strong>{product.backup} Hr</strong>
                </div>
              </div>
            )}
          </div>

          {/* Primary Actions */}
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
                onClick={() => addToCart({ ...product, image }, 1)}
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

          {/* Secondary Utility Actions */}
          <div className="pd-secondary-actions">
            <button
              type="button"
              className={`pd-wishlist-btn ${liked ? "is-liked" : ""}`}
              onClick={() => toggleWishlist({ ...product, image })}
            >
              {liked ? <FaHeart /> : <FaRegHeart />}
              {liked ? "Saved in Wishlist" : "Save to Wishlist"}
            </button>

            <Link to="/contact" className="pd-consult-btn">
              <FaPhoneAlt /> Free Consultation
            </Link>
          </div>

          {/* Highlights List */}
          <ul className="pd-highlights">
            <li><FaCheckCircle /> High-efficiency components built for Indian weather</li>
            <li><FaCheckCircle /> Complete subsidy documentation &amp; net metering help</li>
            <li><FaCheckCircle /> Fast installation by Solarex certified engineers</li>
            <li><FaCheckCircle /> Dedicated post-installation maintenance support</li>
          </ul>
        </div>
      </div>

      {/* Details Tabs */}
      <div className="pd-tabs-section">
        <div className="pd-tabs-bar" role="tablist">
          {[
            { id: "overview", label: "Overview" },
            { id: "specs", label: "Technical Specifications" },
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
            <div className="pd-overview-grid">
              <div className="pd-overview-card">
                <h3>Designed for Maximum Solar Savings</h3>
                <p>
                  The <strong>{product.name}</strong> is tailored to deliver dependable,
                  clean energy generation with minimal upkeep. Whether upgrading a residential
                  rooftop or powering a commercial facility, Solarex ensures optimal sizing,
                  safe wiring, and high return on investment.
                </p>
              </div>
              <div className="pd-overview-card">
                <h3>Why Choose Solarex?</h3>
                <ul>
                  <li>Transparent pricing with zero hidden installation charges</li>
                  <li>Government-approved MNRE &amp; DISCOM compliant hardware</li>
                  <li>Real-time monitoring options for effortless tracking</li>
                </ul>
              </div>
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
                <h3>End-to-End Installation</h3>
                <p>
                  Our team handles site inspection, structural layout design, earthing,
                  lightning protection, and net metering approvals so your transition to
                  solar is smooth and stress-free.
                </p>
              </div>
              <div className="pd-overview-card">
                <h3>Comprehensive Warranty</h3>
                <p>
                  Backed by industry-leading performance warranties and responsive local
                  service support from Solarex to keep your system running at peak output
                  year after year.
                </p>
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
              const rImg = item.images?.[0] || "";
              const rQty = getItemQty(item.id);
              const rLiked = isWishlisted(item.id);
              const rSlug = item.slug || slugifyProduct(item.name);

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

                  <Link to={`/product/${rSlug}`} className="pd-rel-link">
                    <div className="pd-rel-img">
                      {rImg ? <img src={rImg} alt={item.name} loading="lazy" /> : <FaSolarPanel />}
                    </div>
                    <span className="pd-rel-cat">{item.subCategory || item.category}</span>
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
