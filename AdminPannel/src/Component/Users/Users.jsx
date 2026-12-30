import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users as UsersIcon,
  Search,
  RefreshCw,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  UserCheck,
  UserX,
} from "lucide-react";
import "./Users.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const API_URL = `${API_BASE}/api/users`;

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "U";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, text) => {
    setToast({ type, text, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to load users");
      setUsers(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showToast("error", err.message || "Could not connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => (u.status || "Active") === "Active").length;
    const inactive = users.filter((u) => u.status === "Inactive").length;
    const now = new Date();
    const thisMonth = users.filter((u) => {
      const d = new Date(u.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    return { total, active, inactive, thisMonth };
  }, [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const st = u.status || "Active";
      const matchStatus = statusFilter === "All" || st === statusFilter;
      const matchQ =
        !q ||
        `${u.name} ${u.email} ${u.phone} ${u.city}`.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [users, search, statusFilter]);

  const handleToggleStatus = async (user) => {
    const nextStatus = (user.status || "Active") === "Active" ? "Inactive" : "Active";
    try {
      setUpdatingId(user._id);
      const res = await fetch(`${API_URL}/${user._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? result.data : u))
      );
      showToast("success", `${user.name} marked as ${nextStatus}`);
    } catch (err) {
      showToast("error", err.message || "Could not update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete user "${user.name}" (${user.email})?`)) return;
    try {
      const res = await fetch(`${API_URL}/${user._id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete user");
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
      showToast("success", `User "${user.name}" deleted`);
    } catch (err) {
      showToast("error", err.message || "Could not delete user");
    }
  };

  return (
    <div className="sxa-usr">
      {/* Header */}
      <div className="sxa-usr__head">
        <div>
          <h1>Registered Users</h1>
          <p>Manage customer accounts created from the Solarex website.</p>
        </div>
        <button
          type="button"
          className="sxa-usr__refresh"
          onClick={fetchUsers}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "sxa-usr__spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`sxa-usr__toast is-${toast.type}`} role="status">
          {toast.type === "success" ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Close">
            <X size={15} />
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="sxa-usr__stats">
        <div className="sxa-usr__stat">
          <div className="sxa-usr__stat-icon is-total"><UsersIcon size={20} /></div>
          <div>
            <span>Total Users</span>
            <strong>{stats.total}</strong>
          </div>
        </div>
        <div className="sxa-usr__stat">
          <div className="sxa-usr__stat-icon is-active"><UserCheck size={20} /></div>
          <div>
            <span>Active</span>
            <strong>{stats.active}</strong>
          </div>
        </div>
        <div className="sxa-usr__stat">
          <div className="sxa-usr__stat-icon is-inactive"><UserX size={20} /></div>
          <div>
            <span>Inactive</span>
            <strong>{stats.inactive}</strong>
          </div>
        </div>
        <div className="sxa-usr__stat">
          <div className="sxa-usr__stat-icon is-month"><Calendar size={20} /></div>
          <div>
            <span>Joined This Month</span>
            <strong>{stats.thisMonth}</strong>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="sxa-usr__card">
        <div className="sxa-usr__toolbar">
          <div className="sxa-usr__search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by name, email, phone, or city…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="sxa-usr__filters">
            {["All", "Active", "Inactive"].map((st) => (
              <button
                key={st}
                type="button"
                className={`sxa-usr__filter-btn ${statusFilter === st ? "is-active" : ""}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Table / States */}
        {loading ? (
          <div className="sxa-usr__state">
            <Loader2 size={28} className="sxa-usr__spin" />
            <p>Loading registered users…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="sxa-usr__state">
            <UsersIcon size={36} />
            <h3>No users found</h3>
            <p>
              {users.length === 0
                ? "When customers create an account on the website, they will appear here."
                : "Try adjusting your search or filter."}
            </p>
          </div>
        ) : (
          <div className="sxa-usr__table-wrap">
            <table className="sxa-usr__table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Contact</th>
                  <th>City</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => {
                  const isActive = (user.status || "Active") === "Active";
                  const busy = updatingId === user._id;
                  return (
                    <tr key={user._id}>
                      <td>
                        <div className="sxa-usr__person">
                          <span className="sxa-usr__avatar">{getInitials(user.name)}</span>
                          <div>
                            <strong>{user.name}</strong>
                            <span className="sxa-usr__sub-id">
                              #{String(user._id).slice(-6).toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="sxa-usr__contact">
                          <span><Mail size={13} /> {user.email}</span>
                          <span><Phone size={13} /> {user.phone}</span>
                        </div>
                      </td>
                      <td>
                        <span className="sxa-usr__city">
                          <MapPin size={13} /> {user.city || "—"}
                        </span>
                      </td>
                      <td>
                        <span className="sxa-usr__date">{formatDate(user.createdAt)}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`sxa-usr__toggle ${isActive ? "is-on" : ""}`}
                          onClick={() => handleToggleStatus(user)}
                          disabled={busy}
                          title={`Click to set ${isActive ? "Inactive" : "Active"}`}
                        >
                          <span className="sxa-usr__knob" />
                          <span>{isActive ? "Active" : "Inactive"}</span>
                        </button>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          className="sxa-usr__del-btn"
                          onClick={() => handleDelete(user)}
                          aria-label={`Delete ${user.name}`}
                          title="Delete user"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
