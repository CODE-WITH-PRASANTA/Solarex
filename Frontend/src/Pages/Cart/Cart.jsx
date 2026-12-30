import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import {
  FaShoppingCart,
  FaTrashAlt,
  FaMinus,
  FaPlus,
  FaArrowRight,
  FaArrowLeft,
  FaHeart,
  FaShieldAlt,
  FaTruck,
  FaCheckCircle,
  FaSolarPanel,
  FaMapMarkerAlt,
  FaExchangeAlt,
  FaTimes,
  FaExclamationCircle,
} from "react-icons/fa";
import { useShop } from "../../context/ShopContext";
import { slugifyProduct } from "../../data/productsData";
import { loadRazorpayScript } from "../../utils/razorpay";
import "./Cart.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const formatINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export default function Cart() {
  const navigate = useNavigate();
  const {
    cart,
    cartCount,
    cartTotal,
    incrementQty,
    decrementQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    showToast,
  } = useShop();

  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("solarex_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [addresses, setAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState(null);
  const [draftAddrId, setDraftAddrId] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [addrWarning, setAddrWarning] = useState("");

  useEffect(() => {
    const syncUser = () => {
      try {
        const raw = localStorage.getItem("solarex_user");
        setUser(raw ? JSON.parse(raw) : null);
      } catch {
        setUser(null);
      }
    };
    window.addEventListener("solarex-user-updated", syncUser);
    return () => window.removeEventListener("solarex-user-updated", syncUser);
  }, []);

  useEffect(() => {
    if (!user?._id) {
      setAddresses([]);
      setSelectedAddrId(null);
      return;
    }
    const loadAddresses = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/addresses`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const result = await res.json();
        const list = Array.isArray(result.data) ? result.data : [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) setSelectedAddrId(def._id);
      } catch {
        // ignore network error
      }
    };
    loadAddresses();
  }, [user?._id]);

  useEffect(() => {
    if (!showPicker) return;
    const onKey = (e) => {
      if (e.key === "Escape") setShowPicker(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [showPicker]);

  const selectedAddress =
    addresses.find((a) => a._id === selectedAddrId) ||
    addresses.find((a) => a.isDefault) ||
    addresses[0] ||
    null;

  const openPicker = () => {
    setDraftAddrId(selectedAddress?._id || null);
    setShowPicker(true);
  };

  const confirmAddress = () => {
    if (draftAddrId) {
      setSelectedAddrId(draftAddrId);
      setAddrWarning("");
    }
    setShowPicker(false);
  };

  const moveToWishlist = (item) => {
    if (!isWishlisted(item.id)) {
      toggleWishlist(item);
    }
    removeFromCart(item.id);
  };

  const markFailed = async (orderId) => {
    try {
      await fetch(`${API_BASE}/api/orders/${orderId}/mark-failed`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore network error
    }
  };

  const handleCheckout = async () => {
    setAddrWarning("");

    // Require login first
    if (!user) {
      setAddrWarning("Please sign in to select a delivery address and complete checkout.");
      showToast("Please sign in to checkout", "info");
      navigate("/login");
      return;
    }

    // Require delivery address selection
    if (!selectedAddress) {
      setAddrWarning("Please add and select a delivery address before proceeding to checkout.");
      showToast("Select a delivery address first", "info");
      return;
    }

    setCheckoutBusy(true);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error("Could not load Razorpay Checkout. Check your internet connection.");
      }

      const res = await fetch(`${API_BASE}/api/orders/create-razorpay-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          items: cart,
          shippingAddress: selectedAddress,
        }),
      });
      const result = await res.json();

      if (res.status === 401) {
        localStorage.removeItem("solarex_user");
        window.dispatchEvent(new Event("solarex-user-updated"));
        navigate("/login");
        return;
      }

      if (!res.ok) {
        throw new Error(result.message || "Failed to start payment.");
      }

      const { keyId, razorpayOrder, data: dbOrder } = result;
      let paymentHandled = false;

      const options = {
        key: keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || "INR",
        name: "Solarex Golden Sparx",
        description: `Order ${dbOrder.orderNumber}`,
        order_id: razorpayOrder.id,
        prefill: {
          name: user.name || selectedAddress.fullName || "",
          email: user.email || "",
          contact: selectedAddress.phone || user.phone || "",
        },
        theme: { color: "#B34F05" },
        handler: async (response) => {
          paymentHandled = true;
          try {
            const verifyRes = await fetch(`${API_BASE}/api/orders/verify-payment`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                orderId: dbOrder._id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData.message || "Payment verification failed.");
            }
            clearCart();
            showToast("Payment successful! Order confirmed.", "success");
            navigate("/account?tab=orders");
          } catch (err) {
            await markFailed(dbOrder._id);
            clearCart();
            showToast(err.message || "Payment failed. Retry from My Orders.", "info");
            navigate("/account?tab=orders");
          }
        },
        modal: {
          ondismiss: async () => {
            if (!paymentHandled) {
              await markFailed(dbOrder._id);
              clearCart();
              showToast("Payment cancelled. Complete it anytime from My Orders.", "info");
              navigate("/account?tab=orders");
            }
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async () => {
        paymentHandled = true;
        await markFailed(dbOrder._id);
        clearCart();
        showToast("Payment failed. Click Pay Now in My Orders to retry.", "info");
        navigate("/account?tab=orders");
      });
      rzp.open();
    } catch (err) {
      setAddrWarning(err.message || "Checkout failed. Please try again.");
      showToast(err.message || "Checkout failed", "info");
    } finally {
      setCheckoutBusy(false);
    }
  };

  return (
    <section className="cp-page">
      <div className="cp-header">
        <div>
          <nav className="cp-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <strong>Shopping Cart</strong>
          </nav>
          <h1>
            Shopping Cart{" "}
            {cartCount > 0 && <span className="cp-count-pill">{cartCount} items</span>}
          </h1>
        </div>

        <Link to="/product" className="cp-continue-btn">
          <FaArrowLeft /> Continue Shopping
        </Link>
      </div>

      {cart.length === 0 ? (
        <div className="cp-empty">
          <div className="cp-empty-icon">
            <FaShoppingCart />
          </div>
          <h2>Your cart is empty</h2>
          <p>
            Looks like you haven&apos;t added any products to your cart yet.
          </p>
          <Link to="/product" className="cp-btn-primary">
            Browse Products <FaArrowRight />
          </Link>
        </div>
      ) : (
        <div className="cp-layout">
          {/* Left Column: Delivery Address + Cart Items */}
          <div className="cp-items">
            {/* Top Saved Address Card */}
            <div className={`cp-addr-card ${!selectedAddress && addrWarning ? "has-warning" : ""}`}>
              <div className="cp-addr-head">
                <div className="cp-addr-title">
                  <span className="cp-addr-pin">
                    <FaMapMarkerAlt />
                  </span>
                  {selectedAddress ? (
                    <div>
                      <span className="cp-addr-kicker">
                        Deliver to{" "}
                        <strong>{selectedAddress.fullName}</strong>
                        <span className="cp-addr-badge">{selectedAddress.label}</span>
                      </span>
                      <p className="cp-addr-line">
                        {selectedAddress.street}, {selectedAddress.city},{" "}
                        {selectedAddress.state}
                        {selectedAddress.pincode ? ` - ${selectedAddress.pincode}` : ""}
                        {selectedAddress.phone ? ` • ${selectedAddress.phone}` : ""}
                      </p>
                    </div>
                  ) : user ? (
                    <div>
                      <span className="cp-addr-kicker">
                        <strong>Delivery Address Required</strong>
                      </span>
                      <p className="cp-addr-line">
                        Add a saved address to proceed to checkout.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <span className="cp-addr-kicker">
                        <strong>Delivery Address</strong>
                      </span>
                      <p className="cp-addr-line">
                        Sign in to choose from your saved addresses.
                      </p>
                    </div>
                  )}
                </div>

                {selectedAddress ? (
                  <button
                    type="button"
                    className="cp-addr-change-btn"
                    onClick={openPicker}
                  >
                    <FaExchangeAlt /> Change
                  </button>
                ) : user ? (
                  <Link to="/account?tab=address" className="cp-addr-change-btn">
                    + Add Address
                  </Link>
                ) : (
                  <Link to="/login" className="cp-addr-change-btn">
                    Sign In
                  </Link>
                )}
              </div>
            </div>

            {addrWarning && (
              <div className="cp-warning-banner" role="alert">
                <FaExclamationCircle />
                <span>{addrWarning}</span>
              </div>
            )}

            <div className="cp-items-head">
              <span>{cart.length} product{cart.length > 1 ? "s" : ""} in your cart</span>
              <button type="button" className="cp-clear-link" onClick={clearCart}>
                <FaTrashAlt /> Clear Cart
              </button>
            </div>

            {cart.map((item) => {
              const slug = slugifyProduct(item.name);
              return (
                <article className="cp-card" key={item.id}>
                  <Link to={`/product/${slug}`} className="cp-thumb">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <FaSolarPanel />
                    )}
                  </Link>

                  <div className="cp-info">
                    <div className="cp-info-top">
                      <div>
                        {item.category && (
                          <span className="cp-cat">{item.category}</span>
                        )}
                        <Link to={`/product/${slug}`} className="cp-title">
                          {item.name}
                        </Link>
                      </div>

                      <div className="cp-price-col">
                        <strong className="cp-subtotal">
                          {formatINR(item.price * item.quantity)}
                        </strong>
                        {item.quantity > 1 && (
                          <span className="cp-unit">
                            {formatINR(item.price)} each
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="cp-info-bottom">
                      <div className="cp-stepper" role="group" aria-label={`Quantity for ${item.name}`}>
                        <button
                          type="button"
                          onClick={() => decrementQty(item.id)}
                          aria-label="Decrease quantity"
                        >
                          <FaMinus />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => incrementQty(item.id)}
                          aria-label="Increase quantity"
                        >
                          <FaPlus />
                        </button>
                      </div>

                      <div className="cp-item-actions">
                        <button
                          type="button"
                          className="cp-action-btn"
                          onClick={() => moveToWishlist(item)}
                        >
                          <FaHeart /> Move to Wishlist
                        </button>
                        <button
                          type="button"
                          className="cp-action-btn is-danger"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <FaTrashAlt /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right: E-Commerce Price Summary */}
          <aside className="cp-summary">
            <h2>Price Details</h2>

            <div className="cp-summary-rows">
              <div className="cp-sum-row">
                <span>Price ({cartCount} item{cartCount > 1 ? "s" : ""})</span>
                <strong>{formatINR(cartTotal)}</strong>
              </div>
              <div className="cp-sum-row">
                <span>Delivery Charges</span>
                <strong className="cp-free">FREE</strong>
              </div>
            </div>

            <div className="cp-total-row">
              <span>Total Amount</span>
              <strong>{formatINR(cartTotal)}</strong>
            </div>

            <button
              type="button"
              className="cp-btn-primary cp-btn-full"
              onClick={handleCheckout}
              disabled={checkoutBusy || !selectedAddress}
              title={!selectedAddress ? "Please select a delivery address first" : "Proceed to payment"}
            >
              {checkoutBusy ? (
                "Opening Payment…"
              ) : (
                <>
                  Proceed to Checkout <FaArrowRight />
                </>
              )}
            </button>

            {!selectedAddress && (
              <p className="cp-need-addr-note">
                <FaMapMarkerAlt /> Select a delivery address above to enable checkout.
              </p>
            )}

            <ul className="cp-trust">
              <li><FaShieldAlt /> 100% Genuine Products</li>
              <li><FaTruck /> Free &amp; Safe Delivery</li>
              <li><FaCheckCircle /> Secured by Razorpay</li>
            </ul>
          </aside>
        </div>
      )}

      {/* Select Delivery Address Modal */}
      {showPicker &&
        createPortal(
          <div
            className="cp-modal-overlay"
            onClick={() => setShowPicker(false)}
            role="presentation"
          >
            <div
              className="cp-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Select Delivery Address"
              onClick={(e) => e.stopPropagation()}
            >
              <header className="cp-modal-head">
                <div>
                  <h3>Select Delivery Address</h3>
                  <p>Choose where you want your order delivered.</p>
                </div>
                <button
                  type="button"
                  className="cp-modal-close"
                  onClick={() => setShowPicker(false)}
                  aria-label="Close modal"
                >
                  <FaTimes />
                </button>
              </header>

              <div className="cp-modal-body">
                {addresses.map((addr) => {
                  const active = addr._id === draftAddrId;
                  return (
                    <label
                      key={addr._id}
                      className={`cp-addr-option ${active ? "is-selected" : ""}`}
                    >
                      <input
                        type="radio"
                        name="modal-delivery-address"
                        checked={active}
                        onChange={() => setDraftAddrId(addr._id)}
                      />
                      <div className="cp-addr-opt-body">
                        <div className="cp-addr-opt-top">
                          <strong>{addr.fullName}</strong>
                          <span className="cp-addr-badge">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="cp-addr-def">Default</span>
                          )}
                        </div>
                        <p>
                          {addr.street}, {addr.city}, {addr.state}
                          {addr.pincode ? ` - ${addr.pincode}` : ""}
                        </p>
                        {addr.phone && <span>{addr.phone}</span>}
                      </div>
                    </label>
                  );
                })}

                <Link
                  to="/account?tab=address"
                  className="cp-modal-add-link"
                  onClick={() => setShowPicker(false)}
                >
                  <FaPlus /> Add or manage saved addresses
                </Link>
              </div>

              <footer className="cp-modal-foot">
                <button
                  type="button"
                  className="cp-btn-outline"
                  onClick={() => setShowPicker(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="cp-btn-primary"
                  onClick={confirmAddress}
                >
                  Deliver Here
                </button>
              </footer>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
