import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  IndianRupee,
  PackageCheck,
  Truck,
  MapPin,
} from "lucide-react";
import "./Orders.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const STATUS_OPTIONS = ["Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];

const formatINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, text) => {
    setToast({ type, text, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/orders?paymentStatus=Paid`);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to load orders");
      setOrders(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast("error", err.message || "Could not connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const stats = useMemo(() => {
    const total = orders.length;
    const revenue = orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const confirmed = orders.filter((o) => o.orderStatus === "Confirmed").length;
    const delivered = orders.filter((o) => o.orderStatus === "Delivered").length;
    return { total, revenue, confirmed, delivered };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) =>
      `${o.orderNumber} ${o.razorpayPaymentId} ${o.user?.name || ""} ${o.user?.email || ""} ${o.shippingAddress?.fullName || ""} ${o.shippingAddress?.city || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [orders, search]);

  const handleStatusChange = async (order, nextStatus) => {
    try {
      setUpdatingId(order._id);
      const res = await fetch(`${API_BASE}/api/orders/${order._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? result.data : o))
      );
      showToast("success", `Order ${order.orderNumber} set to ${nextStatus}`);
    } catch (err) {
      showToast("error", err.message || "Could not update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="sxa-ord">
      <div className="sxa-ord__head">
        <div>
          <h1>Orders</h1>
          <p>Showing orders with confirmed successful Razorpay payments.</p>
        </div>
        <button
          type="button"
          className="sxa-ord__refresh"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "sxa-ord__spin" : ""} />
          Refresh
        </button>
      </div>

      {toast && (
        <div className={`sxa-ord__toast is-${toast.type}`} role="status">
          {toast.type === "success" ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Close">
            <X size={15} />
          </button>
        </div>
      )}

      <div className="sxa-ord__stats">
        <div className="sxa-ord__stat">
          <div className="sxa-ord__stat-icon is-total"><ShoppingBag size={20} /></div>
          <div>
            <span>Paid Orders</span>
            <strong>{stats.total}</strong>
          </div>
        </div>
        <div className="sxa-ord__stat">
          <div className="sxa-ord__stat-icon is-rev"><IndianRupee size={20} /></div>
          <div>
            <span>Total Revenue</span>
            <strong>{formatINR(stats.revenue)}</strong>
          </div>
        </div>
        <div className="sxa-ord__stat">
          <div className="sxa-ord__stat-icon is-conf"><PackageCheck size={20} /></div>
          <div>
            <span>Confirmed</span>
            <strong>{stats.confirmed}</strong>
          </div>
        </div>
        <div className="sxa-ord__stat">
          <div className="sxa-ord__stat-icon is-del"><Truck size={20} /></div>
          <div>
            <span>Delivered</span>
            <strong>{stats.delivered}</strong>
          </div>
        </div>
      </div>

      <div className="sxa-ord__card">
        <div className="sxa-ord__toolbar">
          <div className="sxa-ord__search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by order ID, payment ID, customer, or city…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="sxa-ord__state">
            <Loader2 size={28} className="sxa-ord__spin" />
            <p>Loading paid orders…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="sxa-ord__state">
            <ShoppingBag size={36} />
            <h3>No paid orders yet</h3>
            <p>Orders with successful Razorpay payments will appear here automatically.</p>
          </div>
        ) : (
          <div className="sxa-ord__table-wrap">
            <table className="sxa-ord__table">
              <thead>
                <tr>
                  <th>Order &amp; Payment</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Delivery Address</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <strong className="sxa-ord__num">{order.orderNumber}</strong>
                      <span className="sxa-ord__payid">
                        {order.razorpayPaymentId || "Paid"}
                      </span>
                      <span className="sxa-ord__date">{formatDate(order.paidAt || order.createdAt)}</span>
                    </td>
                    <td>
                      <strong>{order.user?.name || order.shippingAddress?.fullName}</strong>
                      <span className="sxa-ord__sub">{order.user?.email || "—"}</span>
                      <span className="sxa-ord__sub">
                        {order.shippingAddress?.phone || order.user?.phone || "—"}
                      </span>
                    </td>
                    <td>
                      <div className="sxa-ord__items">
                        {(order.items || []).map((it, idx) => (
                          <span key={idx}>
                            {it.name} × {it.quantity}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className="sxa-ord__addr">
                        <MapPin size={13} />
                        {order.shippingAddress?.street}, {order.shippingAddress?.city}
                        {order.shippingAddress?.pincode
                          ? ` - ${order.shippingAddress.pincode}`
                          : ""}
                      </span>
                    </td>
                    <td>
                      <strong className="sxa-ord__amount">{formatINR(order.totalAmount)}</strong>
                      <span className="sxa-ord__paid-pill">Paid</span>
                    </td>
                    <td>
                      <select
                        className="sxa-ord__select"
                        value={order.orderStatus}
                        disabled={updatingId === order._id}
                        onChange={(e) => handleStatusChange(order, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
