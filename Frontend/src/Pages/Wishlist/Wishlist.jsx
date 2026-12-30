import React from "react";
import { Link } from "react-router-dom";
import {
  FaHeart,
  FaShoppingCart,
  FaTrashAlt,
  FaArrowRight,
  FaArrowLeft,
  FaSolarPanel,
} from "react-icons/fa";
import { useShop } from "../../context/ShopContext";
import { slugifyProduct } from "../../data/productsData";
import "./Wishlist.css";

const formatINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export default function Wishlist() {
  const {
    wishlist,
    wishlistCount,
    moveWishlistToCart,
    removeFromWishlist,
    clearWishlist,
  } = useShop();

  return (
    <section className="wl-page">
      <div className="wl-header">
        <div>
          <nav className="wl-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <strong>Wishlist</strong>
          </nav>
          <h1>
            Your Wishlist{" "}
            {wishlistCount > 0 && (
              <span className="wl-count-pill">{wishlistCount} saved</span>
            )}
          </h1>
        </div>

        <div className="wl-header-actions">
          {wishlist.length > 0 && (
            <button type="button" className="wl-clear-btn" onClick={clearWishlist}>
              <FaTrashAlt /> Clear Wishlist
            </button>
          )}
          <Link to="/product" className="wl-continue-btn">
            <FaArrowLeft /> Browse Products
          </Link>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div className="wl-empty">
          <div className="wl-empty-icon">
            <FaHeart />
          </div>
          <h2>Your wishlist is empty</h2>
          <p>
            Save your favorite solar panels, inverters, batteries, and EV chargers here
            to compare and add to your cart anytime.
          </p>
          <Link to="/product" className="wl-btn-primary">
            Explore Products <FaArrowRight />
          </Link>
        </div>
      ) : (
        <div className="wl-grid">
          {wishlist.map((item) => {
            const slug = slugifyProduct(item.name);
            return (
              <article className="wl-card" key={item.id}>
                <button
                  type="button"
                  className="wl-remove-icon"
                  onClick={() => removeFromWishlist(item.id)}
                  aria-label={`Remove ${item.name} from wishlist`}
                  title="Remove"
                >
                  <FaTrashAlt />
                </button>

                <Link to={`/product/${slug}`} className="wl-link">
                  <div className="wl-thumb">
                    {item.image ? (
                      <img src={item.image} alt={item.name} loading="lazy" />
                    ) : (
                      <FaSolarPanel />
                    )}
                  </div>

                  {item.category && (
                    <span className="wl-cat">{item.category}</span>
                  )}
                  <h3>{item.name}</h3>
                  <p className="wl-price">{formatINR(item.price)}</p>
                </Link>

                <div className="wl-card-actions">
                  <button
                    type="button"
                    className="wl-btn-primary wl-btn-card"
                    onClick={() => moveWishlistToCart(item)}
                  >
                    <FaShoppingCart /> Move to Cart
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
