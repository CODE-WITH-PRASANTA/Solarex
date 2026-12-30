import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  FaUser,
  FaMapMarkerAlt,
  FaBoxOpen,
  FaLock,
  FaSignOutAlt,
  FaSave,
  FaPlus,
  FaTrashAlt,
  FaEdit,
  FaCheckCircle,
  FaExclamationCircle,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaArrowLeft,
  FaShoppingCart,
  FaCamera,
  FaCreditCard,
  FaSolarPanel,
  FaChevronRight,
} from "react-icons/fa";
import { useShop } from "../../context/ShopContext";
import { loadRazorpayScript } from "../../utils/razorpay";
import "./Account.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const resolveAvatar = (avatar) => {
  if (!avatar) return "";
  if (/^https?:\/\//i.test(avatar) || avatar.startsWith("data:")) return avatar;
  return `${API_BASE}${avatar.startsWith("/") ? "" : "/"}${avatar}`;
};

const NAV_ITEMS = [
  { id: "profile", label: "My Profile", icon: <FaUser /> },
  { id: "address", label: "Saved Address", icon: <FaMapMarkerAlt /> },
  { id: "orders", label: "My Orders", icon: <FaBoxOpen /> },
  { id: "password", label: "Reset Password", icon: <FaLock /> },
];

const EMPTY_ADDR = {
  label: "Home",
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "Odisha",
  pincode: "",
  isDefault: false,
};

const getInitials = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "U";

const formatINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export default function Account() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = NAV_ITEMS.some((n) => n.id === searchParams.get("tab"))
    ? searchParams.get("tab")
    : "profile";

  const [tab, setTab] = useState(initialTab);
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("solarex_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null); // { type, text }

  // Profile form
  const fileInputRef = useRef(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [profileForm, setProfileForm] = useState(() => ({
    name: user?.name || "",
    phone: user?.phone || "",
    city: user?.city || "",
  }));

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setAvatarBusy(true);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await fetch(`${API_BASE}/api/users/profile`, {
        method: "PUT",
        credentials: "include",
        body: formData,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Could not upload profile picture.");
      setUser(result.data);
      localStorage.setItem("solarex_user", JSON.stringify(result.data));
      window.dispatchEvent(new Event("solarex-user-updated"));
      setNotice({ type: "success", text: "Profile picture updated successfully." });
    } catch (err) {
      setNotice({ type: "error", text: err.message || "Failed to upload photo." });
    } finally {
      setAvatarBusy(false);
    }
  };

  // Address state (backed by /api/addresses)
  const [addresses, setAddresses] = useState([]);
  const [addrLoading, setAddrLoading] = useState(false);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editAddrId, setEditAddrId] = useState(null);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDR);

  // Password form
  const [passForm, setPassForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPass, setShowPass] = useState({ current: false, next: false, confirm: false });

  // Orders state (backed by /api/orders/my-orders)
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [payingOrderId, setPayingOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { cart, cartCount, cartTotal } = useShop();

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const res = await fetch(`${API_BASE}/api/orders/my-orders`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const result = await res.json();
      setOrders(Array.isArray(result.data) ? result.data : []);
    } catch {
      // ignore network error
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const handleRetryPayment = async (order) => {
    setPayingOrderId(order._id);
    setNotice(null);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error("Could not load Razorpay Checkout. Check your internet connection.");
      }

      const res = await fetch(`${API_BASE}/api/orders/${order._id}/retry-payment`, {
        method: "POST",
        credentials: "include",
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Could not restart payment.");

      const { keyId, razorpayOrder } = result;
      let handled = false;

      const options = {
        key: keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || "INR",
        name: "Solarex Golden Sparx",
        description: `Order ${order.orderNumber}`,
        order_id: razorpayOrder.id,
        prefill: {
          name: user?.name || order.shippingAddress?.fullName || "",
          email: user?.email || "",
          contact: order.shippingAddress?.phone || user?.phone || "",
        },
        theme: { color: "#B34F05" },
        handler: async (response) => {
          handled = true;
          try {
            const vRes = await fetch(`${API_BASE}/api/orders/verify-payment`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                orderId: order._id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const vData = await vRes.json();
            if (!vRes.ok) throw new Error(vData.message || "Verification failed.");
            setNotice({ type: "success", text: `Payment successful for ${order.orderNumber}!` });
            if (vData?.data) setSelectedOrder(vData.data);
            await fetchOrders();
          } catch (err) {
            setNotice({ type: "error", text: err.message });
          } finally {
            setPayingOrderId(null);
          }
        },
        modal: {
          ondismiss: () => {
            if (!handled) {
              setPayingOrderId(null);
              setNotice({ type: "error", text: "Payment cancelled. You can try again anytime." });
            }
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async () => {
        handled = true;
        setPayingOrderId(null);
        await fetch(`${API_BASE}/api/orders/${order._id}/mark-failed`, {
          method: "POST",
          credentials: "include",
        }).catch(() => {});
        await fetchOrders();
        setNotice({ type: "error", text: "Payment failed. Please try again." });
      });
      rzp.open();
    } catch (err) {
      setPayingOrderId(null);
      setNotice({ type: "error", text: err.message });
    }
  };

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t && NAV_ITEMS.some((n) => n.id === t)) {
      setTab(t);
      setShowAddrForm(false);
      setEditAddrId(null);
      setAddrForm(EMPTY_ADDR);
      setSelectedOrder(null);
    }
  }, [searchParams]);

  const fetchAddresses = async () => {
    try {
      setAddrLoading(true);
      const res = await fetch(`${API_BASE}/api/addresses`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const result = await res.json();
      setAddresses(Array.isArray(result.data) ? result.data : []);
    } catch {
      // ignore network error
    } finally {
      setAddrLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchAddresses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  useEffect(() => {
    const loadMe = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/users/me`, {
          credentials: "include",
        });
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("solarex_user");
          window.dispatchEvent(new Event("solarex-user-updated"));
          navigate("/login", { replace: true });
          return;
        }
        const result = await res.json();
        if (res.ok && result.data) {
          setUser(result.data);
          localStorage.setItem("solarex_user", JSON.stringify(result.data));
          window.dispatchEvent(new Event("solarex-user-updated"));
          setProfileForm({
            name: result.data.name || "",
            phone: result.data.phone || "",
            city: result.data.city || "",
          });
        }
      } catch {
        if (!user) navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    };
    loadMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setNotice(null);
    setShowAddrForm(false);
    setEditAddrId(null);
    setAddrForm(EMPTY_ADDR);
    setSelectedOrder(null);
    setSearchParams({ tab: nextTab });
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/api/users/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore network error
    }
    localStorage.removeItem("solarex_user");
    window.dispatchEvent(new Event("solarex-user-updated"));
    navigate("/");
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE}/api/users/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(profileForm),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Could not update profile.");
      setUser(result.data);
      localStorage.setItem("solarex_user", JSON.stringify(result.data));
      window.dispatchEvent(new Event("solarex-user-updated"));
      setNotice({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!addrForm.fullName.trim() || !addrForm.street.trim() || !addrForm.city.trim()) {
      setNotice({ type: "error", text: "Please fill name, street address, and city." });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const isEdit = Boolean(editAddrId);
      const url = isEdit
        ? `${API_BASE}/api/addresses/${editAddrId}`
        : `${API_BASE}/api/addresses`;
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(addrForm),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Could not save address.");

      await fetchAddresses();
      setShowAddrForm(false);
      setEditAddrId(null);
      setAddrForm(EMPTY_ADDR);
      setNotice({
        type: "success",
        text: isEdit ? "Address updated successfully." : "Address saved successfully.",
      });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm("Remove this saved address?")) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE}/api/addresses/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Could not delete address.");
      await fetchAddresses();
      setNotice({ type: "success", text: "Address removed." });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleSetDefault = async (id) => {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE}/api/addresses/${id}/default`, {
        method: "PATCH",
        credentials: "include",
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Could not update default address.");
      await fetchAddresses();
      setNotice({ type: "success", text: "Default address updated." });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!passForm.currentPassword || !passForm.newPassword) {
      setNotice({ type: "error", text: "Please fill in all password fields." });
      return;
    }
    if (passForm.newPassword.length < 6) {
      setNotice({ type: "error", text: "New password must be at least 6 characters." });
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      setNotice({ type: "error", text: "New passwords do not match." });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`${API_BASE}/api/users/reset-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword: passForm.currentPassword,
          newPassword: passForm.newPassword,
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Could not update password.");
      setPassForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setNotice({ type: "success", text: "Password updated successfully." });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  if (loading && !user) {
    return (
      <section className="acc-page">
        <div className="acc-loading">Loading your account…</div>
      </section>
    );
  }

  return (
    <section className="acc-page">
      <div className="acc-shell">
        {/* Left Sidebar */}
        <aside className="acc-sidebar" aria-label="Account navigation">
          <div className="acc-user-box">
            <div className="acc-avatar-wrap">
              <div className="acc-avatar">
                {user?.avatar ? (
                  <img src={resolveAvatar(user.avatar)} alt={user?.name || "User"} />
                ) : (
                  getInitials(user?.name)
                )}
              </div>
              <button
                type="button"
                className="acc-avatar-cam"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarBusy}
                title="Change profile picture"
                aria-label="Change profile picture"
              >
                <FaCamera />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleAvatarChange}
              />
            </div>
            <strong>{user?.name || "Solarex User"}</strong>
          </div>

          <nav className="acc-nav">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`acc-nav-btn ${tab === item.id ? "is-active" : ""}`}
                onClick={() => switchTab(item.id)}
              >
                <span className="acc-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <button type="button" className="acc-logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            <span>Log Out</span>
          </button>
        </aside>

        {/* Right Content Panel */}
        <div className="acc-content">
          {notice && (
            <div className={`acc-notice is-${notice.type}`} role="status">
              {notice.type === "success" ? <FaCheckCircle /> : <FaExclamationCircle />}
              <span>{notice.text}</span>
            </div>
          )}

          {/* TAB: MY PROFILE */}
          {tab === "profile" && (
            <div className="acc-panel">
              <div className="acc-panel-head acc-head-row">
                <div>
                  <h1>My Profile</h1>
                  <p>Update your personal details for faster solar quotes and support.</p>
                </div>
                <button
                  type="button"
                  className="acc-btn-outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarBusy}
                >
                  <FaCamera /> {avatarBusy ? "Uploading…" : "Update Photo"}
                </button>
              </div>

              <form className="acc-form" onSubmit={saveProfile}>
                <div className="acc-grid-2">
                  <div className="acc-field">
                    <label htmlFor="acc-name">Full Name</label>
                    <input
                      id="acc-name"
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="acc-field">
                    <label htmlFor="acc-email">Email Address</label>
                    <input
                      id="acc-email"
                      type="email"
                      value={user?.email || ""}
                      disabled
                      className="is-disabled"
                    />
                  </div>
                </div>

                <div className="acc-grid-2">
                  <div className="acc-field">
                    <label htmlFor="acc-phone">Mobile Number</label>
                    <input
                      id="acc-phone"
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="acc-field">
                    <label htmlFor="acc-city">City / Location</label>
                    <input
                      id="acc-city"
                      type="text"
                      placeholder="e.g. Bhubaneswar, Odisha"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="acc-form-actions">
                  <button type="submit" className="acc-btn-primary" disabled={busy}>
                    <FaSave /> {busy ? "Saving…" : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB: SAVED ADDRESS */}
          {tab === "address" && (
            <div className="acc-panel">
              <div className="acc-panel-head acc-head-row">
                <div>
                  <h1>Saved Address</h1>
                  <p>Manage your delivery and site installation addresses.</p>
                </div>
                {!showAddrForm && (
                  <button
                    type="button"
                    className="acc-btn-primary"
                    onClick={() => {
                      setEditAddrId(null);
                      setAddrForm({
                        ...EMPTY_ADDR,
                        fullName: user?.name || "",
                        phone: user?.phone || "",
                        city: user?.city || "",
                      });
                      setShowAddrForm(true);
                    }}
                  >
                    <FaPlus /> Add Address
                  </button>
                )}
              </div>

              {showAddrForm ? (
                <form className="acc-form acc-addr-form" onSubmit={handleSaveAddress}>
                  <div className="acc-grid-2">
                    <div className="acc-field">
                      <label>Address Label</label>
                      <select
                        value={addrForm.label}
                        onChange={(e) => setAddrForm((a) => ({ ...a, label: e.target.value }))}
                      >
                        <option value="Home">Home</option>
                        <option value="Office">Office</option>
                        <option value="Site">Installation Site</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="acc-field">
                      <label>Recipient Name</label>
                      <input
                        type="text"
                        value={addrForm.fullName}
                        onChange={(e) => setAddrForm((a) => ({ ...a, fullName: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="acc-grid-2">
                    <div className="acc-field">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        value={addrForm.phone}
                        onChange={(e) => setAddrForm((a) => ({ ...a, phone: e.target.value }))}
                      />
                    </div>
                    <div className="acc-field">
                      <label>PIN Code</label>
                      <input
                        type="text"
                        value={addrForm.pincode}
                        onChange={(e) => setAddrForm((a) => ({ ...a, pincode: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="acc-field">
                    <label>Street Address / Landmark</label>
                    <input
                      type="text"
                      placeholder="House/Plot No., Street, Area"
                      value={addrForm.street}
                      onChange={(e) => setAddrForm((a) => ({ ...a, street: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="acc-grid-2">
                    <div className="acc-field">
                      <label>City</label>
                      <input
                        type="text"
                        value={addrForm.city}
                        onChange={(e) => setAddrForm((a) => ({ ...a, city: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="acc-field">
                      <label>State</label>
                      <input
                        type="text"
                        value={addrForm.state}
                        onChange={(e) => setAddrForm((a) => ({ ...a, state: e.target.value }))}
                      />
                    </div>
                  </div>

                  <label className="acc-check">
                    <input
                      type="checkbox"
                      checked={addrForm.isDefault}
                      onChange={(e) => setAddrForm((a) => ({ ...a, isDefault: e.target.checked }))}
                    />
                    <span>Set as default address</span>
                  </label>

                  <div className="acc-form-actions">
                    <button
                      type="button"
                      className="acc-btn-outline"
                      onClick={() => {
                        setShowAddrForm(false);
                        setEditAddrId(null);
                      }}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="acc-btn-primary" disabled={busy}>
                      <FaSave /> {busy ? "Saving…" : "Save Address"}
                    </button>
                  </div>
                </form>
              ) : addrLoading ? (
                <div className="acc-empty">
                  <p>Loading saved addresses…</p>
                </div>
              ) : addresses.length === 0 ? (
                <div className="acc-empty">
                  <FaMapMarkerAlt />
                  <h3>No saved addresses yet</h3>
                  <p>Add your home or site address for quick delivery and solar surveys.</p>
                </div>
              ) : (
                <div className="acc-addr-grid">
                  {addresses.map((addr) => (
                    <article className={`acc-addr-card ${addr.isDefault ? "is-default" : ""}`} key={addr._id}>
                      <div className="acc-addr-top">
                        <span className="acc-addr-label">{addr.label}</span>
                        {addr.isDefault && <span className="acc-addr-default">Default</span>}
                      </div>
                      <strong>{addr.fullName}</strong>
                      <p>
                        {addr.street}, {addr.city}, {addr.state}
                        {addr.pincode ? ` - ${addr.pincode}` : ""}
                      </p>
                      {addr.phone && <span className="acc-addr-phone">{addr.phone}</span>}
                      <div className="acc-addr-actions">
                        {!addr.isDefault && (
                          <button type="button" onClick={() => handleSetDefault(addr._id)}>
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditAddrId(addr._id);
                            setAddrForm({
                              label: addr.label || "Home",
                              fullName: addr.fullName || "",
                              phone: addr.phone || "",
                              street: addr.street || "",
                              city: addr.city || "",
                              state: addr.state || "Odisha",
                              pincode: addr.pincode || "",
                              isDefault: Boolean(addr.isDefault),
                            });
                            setShowAddrForm(true);
                          }}
                        >
                          <FaEdit /> Edit
                        </button>
                        <button
                          type="button"
                          className="is-danger"
                          onClick={() => handleDeleteAddress(addr._id)}
                        >
                          <FaTrashAlt /> Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: MY ORDERS (Compact list + full Order Details view with left sidebar) */}
          {tab === "orders" && (
            selectedOrder ? (
              <div className="acc-panel">
                <div className="acc-panel-head acc-head-row">
                  <div>
                    <button
                      type="button"
                      className="acc-back-orders"
                      onClick={() => setSelectedOrder(null)}
                    >
                      <FaArrowLeft /> Back to My Orders
                    </button>
                    <h1>Order #{selectedOrder.orderNumber}</h1>
                    <p>
                      Placed on{" "}
                      {selectedOrder.createdAt
                        ? new Date(selectedOrder.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </p>
                  </div>

                  <div className="acc-order-detail-badges">
                    <span
                      className={`acc-pay-badge is-${String(selectedOrder.paymentStatus || "pending").toLowerCase()}`}
                    >
                      {selectedOrder.paymentStatus === "Paid"
                        ? "Payment Paid"
                        : selectedOrder.paymentStatus === "Failed"
                          ? "Payment Failed"
                          : "Payment Pending"}
                    </span>
                    {selectedOrder.paymentStatus === "Paid" && (
                      <span className="acc-status-badge">{selectedOrder.orderStatus}</span>
                    )}
                  </div>
                </div>

                {selectedOrder.razorpayPaymentId && (
                  <div className="acc-payid-bar">
                    <span>Razorpay Payment ID:</span>
                    <strong>{selectedOrder.razorpayPaymentId}</strong>
                  </div>
                )}

                <div className="acc-detail-grid">
                  <div className="acc-detail-box">
                    <h4>Ordered Items ({selectedOrder.items?.length || 0})</h4>
                    <div className="acc-modal-items">
                      {(selectedOrder.items || []).map((it, idx) => (
                        <div className="acc-order-item" key={idx}>
                          <div className="acc-order-thumb">
                            {it.image ? (
                              <img src={it.image} alt={it.name} />
                            ) : (
                              <FaSolarPanel />
                            )}
                          </div>
                          <div className="acc-order-item-info">
                            <strong>{it.name}</strong>
                            <span>
                              Qty: {it.quantity} × {formatINR(it.price)}
                            </span>
                          </div>
                          <b className="acc-order-item-total">
                            {formatINR(it.price * it.quantity)}
                          </b>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="acc-detail-side">
                    <div className="acc-detail-box">
                      <h4>Delivery Address</h4>
                      <div className="acc-modal-addr">
                        <FaMapMarkerAlt />
                        <div>
                          <strong>
                            {selectedOrder.shippingAddress?.fullName}{" "}
                            <span className="acc-addr-label">
                              {selectedOrder.shippingAddress?.label || "Home"}
                            </span>
                          </strong>
                          <p>
                            {selectedOrder.shippingAddress?.street},{" "}
                            {selectedOrder.shippingAddress?.city},{" "}
                            {selectedOrder.shippingAddress?.state}
                            {selectedOrder.shippingAddress?.pincode
                              ? ` - ${selectedOrder.shippingAddress.pincode}`
                              : ""}
                          </p>
                          {selectedOrder.shippingAddress?.phone && (
                            <span>Phone: {selectedOrder.shippingAddress.phone}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="acc-modal-summary">
                      <div>
                        <span>Items Total</span>
                        <strong>{formatINR(selectedOrder.totalAmount)}</strong>
                      </div>
                      <div>
                        <span>Delivery Charges</span>
                        <strong className="acc-free">FREE</strong>
                      </div>
                      <div className="acc-modal-grand">
                        <span>Total Amount</span>
                        <strong>{formatINR(selectedOrder.totalAmount)}</strong>
                      </div>

                      {selectedOrder.paymentStatus !== "Paid" && (
                        <button
                          type="button"
                          className="acc-pay-now-btn acc-pay-full"
                          disabled={payingOrderId === selectedOrder._id}
                          onClick={() => handleRetryPayment(selectedOrder)}
                        >
                          <FaCreditCard />
                          {payingOrderId === selectedOrder._id ? "Opening…" : "Pay Now"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
            <div className="acc-panel">
              <div className="acc-panel-head">
                <h1>My Orders</h1>
                <p>Track your orders and complete any pending or failed payments.</p>
              </div>

              {cart.length > 0 && (
                <div className="acc-cart-banner">
                  <div className="acc-cart-banner-left">
                    <div className="acc-cart-icon">
                      <FaShoppingCart />
                    </div>
                    <div>
                      <strong>You have {cartCount} item{cartCount > 1 ? "s" : ""} in your cart</strong>
                      <span>Estimated Total: {formatINR(cartTotal)}</span>
                    </div>
                  </div>
                  <Link to="/cart" className="acc-btn-primary">
                    View Cart <FaArrowRight />
                  </Link>
                </div>
              )}

              {ordersLoading ? (
                <div className="acc-empty">
                  <p>Loading your orders…</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="acc-empty">
                  <FaBoxOpen />
                  <h3>No orders yet</h3>
                  <p>Once you place an order from your cart, it will appear right here.</p>
                  <Link to="/product" className="acc-btn-primary">
                    Browse Products <FaArrowRight />
                  </Link>
                </div>
              ) : (
                <div className="acc-orders-list">
                  {orders.map((order) => {
                    const isPaid = order.paymentStatus === "Paid";
                    const isFailed = order.paymentStatus === "Failed";
                    const firstItem = order.items?.[0];
                    const extraCount = Math.max(0, (order.items?.length || 0) - 1);
                    const dateLabel = order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "";

                    return (
                      <article
                        className="acc-order-compact"
                        key={order._id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedOrder(order)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedOrder(order);
                          }
                        }}
                      >
                        <div className="acc-order-compact-thumb">
                          {firstItem?.image ? (
                            <img src={firstItem.image} alt={firstItem.name} />
                          ) : (
                            <FaSolarPanel />
                          )}
                        </div>

                        <div className="acc-order-compact-main">
                          <div className="acc-order-compact-title">
                            <strong>
                              {firstItem?.name || `Order #${order.orderNumber}`}
                            </strong>
                            {extraCount > 0 && (
                              <span className="acc-order-more">+{extraCount} more</span>
                            )}
                          </div>
                          <div className="acc-order-compact-meta">
                            <span>#{order.orderNumber}</span>
                            <span>•</span>
                            <span>{dateLabel}</span>
                            <span
                              className={`acc-pay-badge is-sm is-${String(order.paymentStatus || "pending").toLowerCase()}`}
                            >
                              {isPaid ? "Paid" : isFailed ? "Failed" : "Pending"}
                            </span>
                            {isPaid && (
                              <span className="acc-status-badge is-sm">{order.orderStatus}</span>
                            )}
                          </div>
                        </div>

                        <div className="acc-order-compact-right">
                          <strong className="acc-order-compact-price">
                            {formatINR(order.totalAmount)}
                          </strong>

                          {!isPaid && (
                            <button
                              type="button"
                              className="acc-pay-now-btn is-sm"
                              disabled={payingOrderId === order._id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRetryPayment(order);
                              }}
                            >
                              <FaCreditCard />
                              {payingOrderId === order._id ? "Opening…" : "Pay Now"}
                            </button>
                          )}

                          <span className="acc-order-chevron" aria-hidden="true">
                            <FaChevronRight />
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
            )
          )}

          {/* TAB: RESET PASSWORD */}
          {tab === "password" && (
            <div className="acc-panel">
              <div className="acc-panel-head">
                <h1>Reset Password</h1>
                <p>Keep your Solarex account secure by updating your password regularly.</p>
              </div>

              <form className="acc-form acc-pass-form" onSubmit={handleResetPassword}>
                {[
                  { key: "currentPassword", flag: "current", label: "Current Password", placeholder: "Enter current password" },
                  { key: "newPassword", flag: "next", label: "New Password", placeholder: "Minimum 6 characters" },
                  { key: "confirmPassword", flag: "confirm", label: "Confirm New Password", placeholder: "Repeat new password" },
                ].map((f) => (
                  <div className="acc-field" key={f.key}>
                    <label htmlFor={`acc-${f.key}`}>{f.label}</label>
                    <div className="acc-pass-box">
                      <input
                        id={`acc-${f.key}`}
                        type={showPass[f.flag] ? "text" : "password"}
                        placeholder={f.placeholder}
                        value={passForm[f.key]}
                        onChange={(e) => setPassForm((p) => ({ ...p, [f.key]: e.target.value }))}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((s) => ({ ...s, [f.flag]: !s[f.flag] }))}
                        aria-label={showPass[f.flag] ? "Hide password" : "Show password"}
                      >
                        {showPass[f.flag] ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                ))}

                <div className="acc-form-actions">
                  <button type="submit" className="acc-btn-primary" disabled={busy}>
                    <FaLock /> {busy ? "Updating…" : "Update Password"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
