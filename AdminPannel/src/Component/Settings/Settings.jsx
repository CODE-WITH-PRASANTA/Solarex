import React, { useEffect, useMemo, useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  ShieldCheck,
  Palette,
  Store,
  Database,
  Save,
  RotateCcw,
  Check,
  AlertTriangle,
  Monitor,
  Smartphone,
  LogOut,
  Download,
  Trash2,
  X,
} from "lucide-react";
import "./Settings.css";

const STORAGE_KEY = "solarex_admin_settings";

const defaults = {
  general: {
    siteName: "",
    tagline: "",
    email: "",
    phone: "",
    currency: "INR",
    timezone: "Asia/Kolkata",
    language: "en",
    dateFormat: "DD/MM/YYYY",
  },
  notifications: {
    newEnquiry: true,
    newOrder: true,
    newUser: false,
    lowStock: true,
    weeklyReport: true,
    email: true,
    sms: false,
    push: true,
  },
  security: {
    twoFactor: false,
    loginAlerts: true,
    sessionTimeout: "30",
  },
  appearance: {
    theme: "sunrise",
    density: "comfortable",
    animations: true,
    sidebarCollapsed: false,
  },
  site: {
    maintenance: false,
    allowEnquiries: true,
    showPrices: true,
    subsidyBanner: true,
    gst: "12",
    seoTitle: "Solarex | Solar Panels for Home and Business",
    seoDesc: "Buy high quality solar panels, get free site survey and subsidy support.",
  },
};

/* old demo values that may already be saved in localStorage */
const oldDemoValues = {
  siteName: "Solarex",
  tagline: "Powering homes with the sun",
  email: "support@solarex.in",
  phone: "+91 98765 43210",
};

const businessKeys = Object.keys(oldDemoValues);

const tabs = [
  { id: "general", label: "General", icon: SettingsIcon },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "site", label: "Store and Site", icon: Store },
  { id: "data", label: "Data", icon: Database },
];

const loadSettings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return defaults;
    const merged = Object.keys(defaults).reduce((acc, key) => {
      acc[key] = { ...defaults[key], ...(saved[key] || {}) };
      return acc;
    }, {});
    businessKeys.forEach((key) => {
      if (merged.general[key] === oldDemoValues[key]) merged.general[key] = "";
    });
    return merged;
  } catch {
    return defaults;
  }
};

/* SMALL PARTS */

const Toggle = ({ checked, onChange, label, desc }) => (
  <div className="sxa-row">
    <div className="sxa-row-text">
      <span className="sxa-row-title">{label}</span>
      {desc && <span className="sxa-row-desc">{desc}</span>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`sxa-switch ${checked ? "is-on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span className="sxa-switch-dot" />
    </button>
  </div>
);

const Field = ({ label, children, hint }) => (
  <label className="sxa-field">
    <span className="sxa-field-label">{label}</span>
    {children}
    {hint && <small className="sxa-field-hint">{hint}</small>}
  </label>
);

const Card = ({ title, desc, children }) => (
  <section className="sxa-card">
    <header className="sxa-card-head">
      <h3>{title}</h3>
      {desc && <p>{desc}</p>}
    </header>
    <div className="sxa-card-body">{children}</div>
  </section>
);

/* PAGE */

const Settings = () => {
  const [active, setActive] = useState("general");
  const [data, setData] = useState(loadSettings);
  const [saved, setSaved] = useState(loadSettings);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const dirty = useMemo(
    () => JSON.stringify(data) !== JSON.stringify(saved),
    [data, saved]
  );

  const set = (section, key, value) =>
    setData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  /* apply appearance live */
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-sxa-theme", data.appearance.theme);
    root.setAttribute("data-sxa-density", data.appearance.density);
    root.setAttribute(
      "data-sxa-motion",
      data.appearance.animations ? "on" : "off"
    );
  }, [data.appearance]);

  /* warn before leaving with unsaved changes */
  useEffect(() => {
    const handler = (e) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const handleSave = () => {
    const g = data.general;
    /* check business details only when they are edited */
    const businessChanged = businessKeys.some((k) => g[k] !== saved.general[k]);
    if (businessChanged && !g.siteName.trim()) {
      setActive("general");
      return showToast("Site name is required", "error");
    }
    if (businessChanged && !/^\S+@\S+\.\S+$/.test(g.email)) {
      setActive("general");
      return showToast("Enter a valid support email", "error");
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setSaved(data);
    showToast("Settings saved successfully");
  };

  const handleDiscard = () => {
    setData(saved);
    showToast("Changes discarded", "info");
  };

  const exportSettings = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "solarex-settings.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Settings exported");
  };

  const runConfirm = () => {
    if (confirm === "reset") {
      localStorage.removeItem(STORAGE_KEY);
      setData(defaults);
      setSaved(defaults);
      showToast("All settings reset to default");
    }
    if (confirm === "cache") {
      showToast("Cache cleared");
    }
    setConfirm(null);
  };

  const sessions = [
    { id: 1, device: "Chrome on Windows", place: "Bhubaneswar, IN", now: true, icon: Monitor },
    { id: 2, device: "Safari on iPhone", place: "Cuttack, IN", now: false, icon: Smartphone },
  ];

  return (
    <div className="sxa-page">
      {/* PAGE HEADER */}
      <div className="sxa-page-head">
        <div>
          <h1 className="sxa-page-title">Settings</h1>
          <p className="sxa-page-sub">
            Manage your Solarex store, alerts, security and look.
          </p>
        </div>

        <div className="sxa-head-actions">
          <button
            type="button"
            className="sxa-btn sxa-btn-ghost"
            onClick={handleDiscard}
            disabled={!dirty}
          >
            <RotateCcw size={16} /> Discard
          </button>
          <button
            type="button"
            className="sxa-btn sxa-btn-primary"
            onClick={handleSave}
            disabled={!dirty}
          >
            <Save size={16} /> Save changes
          </button>
        </div>
      </div>

      {/* TABS */}
      <div className="sxa-tabs" role="tablist" aria-label="Settings sections">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active === tab.id}
              className={`sxa-tab ${active === tab.id ? "is-active" : ""}`}
              onClick={() => setActive(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="sxa-tab-panel" key={active}>
        {/* GENERAL */}
        {active === "general" && (
          <>
            <Card title="Business details" desc="Shown on invoices, emails and the website footer.">
              <div className="sxa-grid-2">
                <Field label="Site name">
                  <input
                    className="sxa-input"
                    placeholder="Enter site name"
                    value={data.general.siteName}
                    onChange={(e) => set("general", "siteName", e.target.value)}
                  />
                </Field>
                <Field label="Tagline">
                  <input
                    className="sxa-input"
                    placeholder="Enter your tagline"
                    value={data.general.tagline}
                    onChange={(e) => set("general", "tagline", e.target.value)}
                  />
                </Field>
                <Field label="Support email">
                  <input
                    type="email"
                    className="sxa-input"
                    placeholder="Enter support email"
                    value={data.general.email}
                    onChange={(e) => set("general", "email", e.target.value)}
                  />
                </Field>
                <Field label="Support phone">
                  <input
                    type="tel"
                    className="sxa-input"
                    placeholder="Enter support phone number"
                    value={data.general.phone}
                    onChange={(e) => set("general", "phone", e.target.value)}
                  />
                </Field>
              </div>
            </Card>

            <Card title="Regional" desc="Currency, time and language for the admin panel.">
              <div className="sxa-grid-2">
                <Field label="Currency">
                  <select
                    className="sxa-input"
                    value={data.general.currency}
                    onChange={(e) => set("general", "currency", e.target.value)}
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </Field>
                <Field label="Timezone">
                  <select
                    className="sxa-input"
                    value={data.general.timezone}
                    onChange={(e) => set("general", "timezone", e.target.value)}
                  >
                    <option value="Asia/Kolkata">India (IST)</option>
                    <option value="Asia/Dubai">Dubai (GST)</option>
                    <option value="Europe/London">London (GMT)</option>
                    <option value="America/New_York">New York (EST)</option>
                  </select>
                </Field>
                <Field label="Language">
                  <select
                    className="sxa-input"
                    value={data.general.language}
                    onChange={(e) => set("general", "language", e.target.value)}
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="or">Odia</option>
                  </select>
                </Field>
                <Field label="Date format">
                  <select
                    className="sxa-input"
                    value={data.general.dateFormat}
                    onChange={(e) => set("general", "dateFormat", e.target.value)}
                  >
                    <option>DD/MM/YYYY</option>
                    <option>MM/DD/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </Field>
              </div>
            </Card>
          </>
        )}

        {/* NOTIFICATIONS */}
        {active === "notifications" && (
          <>
            <Card title="Alert me when" desc="Choose which events should notify you.">
              <Toggle label="New enquiry" desc="A customer asks for a solar quote." checked={data.notifications.newEnquiry} onChange={(v) => set("notifications", "newEnquiry", v)} />
              <Toggle label="New order" desc="A package or panel is purchased." checked={data.notifications.newOrder} onChange={(v) => set("notifications", "newOrder", v)} />
              <Toggle label="New user signup" checked={data.notifications.newUser} onChange={(v) => set("notifications", "newUser", v)} />
              <Toggle label="Low stock" desc="Panel or inverter stock is running low." checked={data.notifications.lowStock} onChange={(v) => set("notifications", "lowStock", v)} />
              <Toggle label="Weekly report" desc="Sales and enquiry summary every Monday." checked={data.notifications.weeklyReport} onChange={(v) => set("notifications", "weeklyReport", v)} />
            </Card>

            <Card title="Delivery channels">
              <Toggle label="Email" checked={data.notifications.email} onChange={(v) => set("notifications", "email", v)} />
              <Toggle label="SMS" checked={data.notifications.sms} onChange={(v) => set("notifications", "sms", v)} />
              <Toggle label="Browser push" checked={data.notifications.push} onChange={(v) => set("notifications", "push", v)} />
            </Card>
          </>
        )}

        {/* SECURITY */}
        {active === "security" && (
          <>
            <Card title="Account protection">
              <Toggle label="Two-factor authentication" desc="Ask for a code when you log in." checked={data.security.twoFactor} onChange={(v) => set("security", "twoFactor", v)} />
              <Toggle label="Login alerts" desc="Email me when a new device logs in." checked={data.security.loginAlerts} onChange={(v) => set("security", "loginAlerts", v)} />
              <div className="sxa-row sxa-row-select">
                <div className="sxa-row-text">
                  <span className="sxa-row-title">Auto logout</span>
                  <span className="sxa-row-desc">Sign out after inactivity.</span>
                </div>
                <select
                  className="sxa-input sxa-input-sm"
                  value={data.security.sessionTimeout}
                  onChange={(e) => set("security", "sessionTimeout", e.target.value)}
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="480">8 hours</option>
                </select>
              </div>
            </Card>

            <Card title="Active sessions" desc="Devices that are logged in to this admin.">
              {sessions.map((s) => {
                const Icon = s.icon;
                return (
                  <div className="sxa-session" key={s.id}>
                    <span className="sxa-session-icon"><Icon size={18} /></span>
                    <div className="sxa-row-text">
                      <span className="sxa-row-title">
                        {s.device} {s.now && <em className="sxa-badge">This device</em>}
                      </span>
                      <span className="sxa-row-desc">{s.place}</span>
                    </div>
                    {!s.now && (
                      <button
                        type="button"
                        className="sxa-btn sxa-btn-ghost sxa-btn-sm"
                        onClick={() => showToast("Device signed out")}
                      >
                        <LogOut size={14} /> Sign out
                      </button>
                    )}
                  </div>
                );
              })}
            </Card>
          </>
        )}

        {/* APPEARANCE */}
        {active === "appearance" && (
          <>
            <Card title="Theme" desc="Applies instantly. Save to keep it.">
              <div className="sxa-theme-grid">
                {[
                  { id: "sunrise", name: "Sunrise", a: "#fff9ec", b: "#f7d9a2" },
                  { id: "light", name: "Clean light", a: "#ffffff", b: "#eef0f3" },
                  { id: "dusk", name: "Copper dusk", a: "#7a3208", b: "#c0692b" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`sxa-theme ${data.appearance.theme === t.id ? "is-active" : ""}`}
                    onClick={() => set("appearance", "theme", t.id)}
                    aria-pressed={data.appearance.theme === t.id}
                  >
                    <span
                      className="sxa-theme-preview"
                      style={{ background: `linear-gradient(135deg, ${t.a}, ${t.b})` }}
                    />
                    <span className="sxa-theme-name">{t.name}</span>
                    {data.appearance.theme === t.id && (
                      <span className="sxa-theme-check"><Check size={13} /></span>
                    )}
                  </button>
                ))}
              </div>
            </Card>

            <Card title="Layout">
              <div className="sxa-row sxa-row-select">
                <div className="sxa-row-text">
                  <span className="sxa-row-title">Density</span>
                  <span className="sxa-row-desc">Spacing of tables and lists.</span>
                </div>
                <select
                  className="sxa-input sxa-input-sm"
                  value={data.appearance.density}
                  onChange={(e) => set("appearance", "density", e.target.value)}
                >
                  <option value="comfortable">Comfortable</option>
                  <option value="compact">Compact</option>
                </select>
              </div>
              <Toggle label="Animations" desc="Hover effects and smooth transitions." checked={data.appearance.animations} onChange={(v) => set("appearance", "animations", v)} />
              <Toggle label="Start with collapsed sidebar" checked={data.appearance.sidebarCollapsed} onChange={(v) => set("appearance", "sidebarCollapsed", v)} />
            </Card>
          </>
        )}

        {/* STORE AND SITE */}
        {active === "site" && (
          <>
            <Card title="Storefront">
              <Toggle label="Maintenance mode" desc="Visitors will see a Coming back soon page." checked={data.site.maintenance} onChange={(v) => set("site", "maintenance", v)} />
              <Toggle label="Accept enquiries" desc="Show the Get a Quote form on the website." checked={data.site.allowEnquiries} onChange={(v) => set("site", "allowEnquiries", v)} />
              <Toggle label="Show package prices" checked={data.site.showPrices} onChange={(v) => set("site", "showPrices", v)} />
              <Toggle label="Government subsidy banner" desc="Show PM Surya Ghar subsidy info on the homepage." checked={data.site.subsidyBanner} onChange={(v) => set("site", "subsidyBanner", v)} />
              <div className="sxa-grid-2" style={{ marginTop: 14 }}>
                <Field label="GST rate (%)">
                  <select
                    className="sxa-input"
                    value={data.site.gst}
                    onChange={(e) => set("site", "gst", e.target.value)}
                  >
                    <option value="0">0%</option>
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                  </select>
                </Field>
              </div>
            </Card>

            <Card title="SEO" desc="How Solarex appears on Google.">
              <Field label="Meta title" hint={`${data.site.seoTitle.length}/60 characters`}>
                <input
                  className="sxa-input"
                  maxLength={70}
                  value={data.site.seoTitle}
                  onChange={(e) => set("site", "seoTitle", e.target.value)}
                />
              </Field>
              <Field label="Meta description" hint={`${data.site.seoDesc.length}/160 characters`}>
                <textarea
                  className="sxa-input sxa-textarea"
                  rows={3}
                  maxLength={180}
                  value={data.site.seoDesc}
                  onChange={(e) => set("site", "seoDesc", e.target.value)}
                />
              </Field>
            </Card>
          </>
        )}

        {/* DATA */}
        {active === "data" && (
          <>
            <Card title="Backup" desc="Download your current settings as a file.">
              <button type="button" className="sxa-btn sxa-btn-ghost" onClick={exportSettings}>
                <Download size={16} /> Export settings
              </button>
            </Card>

            <Card title="Danger zone">
              <div className="sxa-danger">
                <div className="sxa-row-text">
                  <span className="sxa-row-title">Clear cache</span>
                  <span className="sxa-row-desc">Remove temporary data stored by the panel.</span>
                </div>
                <button type="button" className="sxa-btn sxa-btn-danger-ghost" onClick={() => setConfirm("cache")}>
                  <Trash2 size={15} /> Clear
                </button>
              </div>
              <div className="sxa-danger">
                <div className="sxa-row-text">
                  <span className="sxa-row-title">Reset all settings</span>
                  <span className="sxa-row-desc">Bring everything back to default values.</span>
                </div>
                <button type="button" className="sxa-btn sxa-btn-danger" onClick={() => setConfirm("reset")}>
                  <RotateCcw size={15} /> Reset
                </button>
              </div>
            </Card>
          </>
        )}
      </div>

      {/* UNSAVED BAR (mobile friendly) */}
      {dirty && (
        <div className="sxa-savebar" role="status">
          <span>You have unsaved changes</span>
          <div>
            <button type="button" className="sxa-btn sxa-btn-ghost sxa-btn-sm" onClick={handleDiscard}>
              Discard
            </button>
            <button type="button" className="sxa-btn sxa-btn-primary sxa-btn-sm" onClick={handleSave}>
              Save
            </button>
          </div>
        </div>
      )}

      {/* CONFIRM MODAL */}
      {confirm && (
        <div className="sxa-modal-wrap" onClick={() => setConfirm(null)}>
          <div className="sxa-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sxa-modal-x" onClick={() => setConfirm(null)} aria-label="Close">
              <X size={18} />
            </button>
            <span className="sxa-modal-icon"><AlertTriangle size={26} /></span>
            <h3>{confirm === "reset" ? "Reset all settings?" : "Clear cache?"}</h3>
            <p>
              {confirm === "reset"
                ? "Every setting will go back to its default value. This cannot be undone."
                : "Temporary data will be removed. Your content stays safe."}
            </p>
            <div className="sxa-modal-actions">
              <button type="button" className="sxa-btn sxa-btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button type="button" className="sxa-btn sxa-btn-danger" onClick={runConfirm}>Yes, continue</button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className={`sxa-toast is-${toast.type}`} role="status">
          {toast.msg}
        </div>
      )}
    </div>
  );
};

export default Settings;