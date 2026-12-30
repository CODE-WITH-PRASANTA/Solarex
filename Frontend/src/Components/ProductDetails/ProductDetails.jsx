
import { useState, useEffect } from "react";
import "./ProductDetails.css";

const rupee = (value) =>
  "₹" + Number(value || 0).toLocaleString("en-IN");

const formatValue = (value, suffix) =>
  value ? `${value} ${suffix}` : "Not specified";

function ProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div className="pd-image">
      {failed || !src ? (
        <div className="pd-image-fallback">☀</div>
      ) : (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function ProductActionButton({
  type,
  product,
  onAction,
  status,
}) {
  const key = `${type}-${product.id}`;
  const state = status?.[key] || "idle";

  const labels = {
    cart: {
      idle: "Add to Cart",
      busy: "Adding...",
      done: "✓ Added to Cart",
    },
    buy: {
      idle: "Buy Now",
      busy: "Please wait...",
      done: "✓ Done",
    },
  };

  return (
    <button
      type="button"
      className={`pd-action-btn ${
        type === "cart" ? "pd-cart-btn" : "pd-buy-btn"
      } is-${state}`}
      disabled={state !== "idle"}
      onClick={() => onAction?.(type, product)}
    >
      {state === "busy" && <span className="pd-spinner" />}
      {labels[type][state] || labels[type].idle}
    </button>
  );
}

export default function ProductDetails({
  product,
  products = [],
  onBack,
  onSelectProduct,
  onAction,
  status = {},
  likes = [],
  onToggleLike,
}) {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setActiveImage(0);
  }, [product?.id]);

  if (!product) {
    return (
      <div className="pd-not-found">
        <h2>Product not found</h2>
        <button type="button" onClick={onBack}>
          Back to Products
        </button>
      </div>
    );
  }

  const images =
    product.images?.length > 0
      ? product.images
      : [product.image].filter(Boolean);

  const currentImage = images[activeImage] || product.image;

  const liked = likes.includes(String(product.id));

  const toggleLike = () => {
    onToggleLike?.(product);
  };

  const similarProducts = products
    .filter((item) => String(item.id) !== String(product.id))
    .sort((a, b) => {
      const aSub =
        String(a.subCategory || "") ===
        String(product.subCategory || "");

      const bSub =
        String(b.subCategory || "") ===
        String(product.subCategory || "");

      if (aSub && !bSub) return -1;
      if (!aSub && bSub) return 1;

      const aCat =
        String(a.category || "") === String(product.category || "");

      const bCat =
        String(b.category || "") === String(product.category || "");

      if (aCat && !bCat) return -1;
      if (!aCat && bCat) return 1;

      return 0;
    })
    .slice(0, 8);

  const specifications = [
    {
      label: "Category",
      value: product.category || "Not specified",
    },
    {
      label: "Subcategory",
      value: product.subCategory || "Not specified",
    },
    {
      label: "Power / Capacity",
      value: formatValue(product.power, "kW"),
    },
    {
      label: "Area Required",
      value: formatValue(product.area, "sqft"),
    },
    {
      label: "Battery Backup",
      value: formatValue(product.backup, "Hours"),
    },
  ];

  const selectProduct = (item) => {
    setActiveImage(0);
    onSelectProduct?.(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="pd-page">

      {/* MAIN PRODUCT */}

      <div className="pd-product-layout">

        {/* PRODUCT GALLERY */}

        <div className="pd-gallery">
          <div className="pd-main-image-wrap">

            <ProductImage
              src={currentImage}
              alt={product.name}
            />

            <button
              type="button"
              className={`pd-wishlist-btn${
                liked ? " is-liked" : ""
              }`}
              aria-label={
                liked ? "Remove from wishlist" : "Add to wishlist"
              }
              aria-pressed={liked}
              onClick={toggleLike}
            >
              {liked ? "♥" : "♡"}
            </button>

          </div>

          {images.length > 1 && (
            <div className="pd-thumbnails">
              {images.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={`pd-thumbnail${
                    activeImage === index ? " active" : ""
                  }`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* PRODUCT INFORMATION */}

        <div className="pd-information">

          <div className="pd-category-label">
            {product.category}
            {product.subCategory
              ? ` / ${product.subCategory}`
              : ""}
          </div>

          <h1>{product.name}</h1>

          <div className="pd-price-block">
            <span className="pd-price">
              {rupee(product.price)}
            </span>

            <span className="pd-price-note">
              Inclusive of listed product price
            </span>
          </div>

          <p className="pd-description">
            {product.description ||
              "Contact our team for more information about this product."}
          </p>

          {/* HIGHLIGHTS */}

          <div className="pd-highlights">

            <div className="pd-highlight">
              <span className="pd-highlight-icon">⚡</span>
              <div>
                <small>Power / Capacity</small>
                <strong>
                  {formatValue(product.power, "kW")}
                </strong>
              </div>
            </div>

            <div className="pd-highlight">
              <span className="pd-highlight-icon">⌂</span>
              <div>
                <small>Area Required</small>
                <strong>
                  {formatValue(product.area, "sqft")}
                </strong>
              </div>
            </div>

            <div className="pd-highlight">
              <span className="pd-highlight-icon">◷</span>
              <div>
                <small>Battery Backup</small>
                <strong>
                  {formatValue(product.backup, "Hours")}
                </strong>
              </div>
            </div>

          </div>

          {/* CART AND BUY BUTTONS */}

          <div className="pd-main-actions">

            <ProductActionButton
              type="cart"
              product={product}
              onAction={onAction}
              status={status}
            />

            <ProductActionButton
              type="buy"
              product={product}
              onAction={onAction}
              status={status}
            />

          </div>

          {/* SERVICE INFORMATION */}

          <div className="pd-service-info">

            <div>
              <span>✓</span>
              <p>Quality solar products</p>
            </div>

            <div>
              <span>✓</span>
              <p>Professional assistance</p>
            </div>

            <div>
              <span>✓</span>
              <p>Installation support available</p>
            </div>

          </div>

        </div>
      </div>

      {/* SPECIFICATIONS */}

      <div className="pd-specification-section">

        <div className="pd-section-heading">
          <div>
            <span className="pd-section-eyebrow">
              Product information
            </span>
            <h2>Specifications</h2>
          </div>
        </div>

        <div className="pd-specification-table">
          {specifications.map((item) => (
            <div className="pd-spec-row" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>

        {product.description && (
          <div className="pd-about-product">
            <h3>About this product</h3>
            <p>{product.description}</p>
          </div>
        )}

      </div>

      {/* SIMILAR PRODUCTS */}

      {similarProducts.length > 0 && (
        <section className="pd-similar-section">

          <div className="pd-section-heading">
            <div>
              <span className="pd-section-eyebrow">
                You may also like
              </span>
              <h2>Similar Products</h2>
            </div>
          </div>

          <div className="pd-similar-grid">

            {similarProducts.map((item) => {
              const itemLiked = likes.includes(String(item.id));

              return (
                <article
                  className="pd-similar-card"
                  key={item.id}
                >

                  <button
                    type="button"
                    className="pd-similar-image-btn"
                    onClick={() => selectProduct(item)}
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                    />
                  </button>

                  <div className="pd-similar-content">

                    <span className="pd-similar-category">
                      {item.subCategory || item.category}
                    </span>

                    <button
                      type="button"
                      className="pd-similar-name"
                      onClick={() => selectProduct(item)}
                    >
                      {item.name}
                    </button>

                    <strong className="pd-similar-price">
                      {rupee(item.price)}
                    </strong>

                    <div className="pd-similar-actions">

                      <button
                        type="button"
                        className="pd-similar-view"
                        onClick={() => selectProduct(item)}
                      >
                        View Details
                      </button>

                      <button
                        type="button"
                        className={`pd-similar-heart${
                          itemLiked ? " is-liked" : ""
                        }`}
                        aria-label={
                          itemLiked
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                        onClick={() => onToggleLike?.(item)}
                      >
                        {itemLiked ? "♥" : "♡"}
                      </button>

                    </div>
                  </div>
                </article>
              );
            })}

          </div>
        </section>
      )}

    </section>
  );
}
