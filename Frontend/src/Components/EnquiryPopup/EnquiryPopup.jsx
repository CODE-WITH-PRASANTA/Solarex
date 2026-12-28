import React, { useEffect, useState } from "react";
import {
  X,
  Sun,
  User,
  Phone,
  Mail,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import "./EnquiryPopup.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const CONTACT_API = `${API_BASE}/api/contacts`;

const SUBJECTS = [
  "Get a Free Quote",
  "Solar Panel Installation",
  "Residential Solar Package",
  "Commercial Solar Package",
  "Solar Maintenance",
  "Other Enquiry",
];

const INITIAL = {
  name: "",
  phone: "",
  email: "",
  subject: "Get a Free Quote",
  message: "",
};

const EnquiryPopup = () => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Open shortly after every website load / refresh
  useEffect(() => {
    const timer = setTimeout(() => {
      setOpen(true);
    }, 700);

    return () => clearTimeout(timer);
  }, []);

  // Lock scroll & close on Escape
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
    }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.message.trim().length < 5) {
      setError("Please share a short message about your requirement.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      const res = await fetch(CONTACT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          subject: form.subject,
          message: form.message.trim(),
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to send enquiry.");

      setSubmitted(true);
      setForm(INITIAL);
      setTimeout(() => setOpen(false), 2600);
    } catch (err) {
      setError(err.message || "Could not submit enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="sxf-enq-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sxf-enq-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="sxf-enq-modal">
        <button
          type="button"
          className="sxf-enq-close"
          onClick={() => setOpen(false)}
          aria-label="Close enquiry popup"
        >
          <X size={20} />
        </button>

        {/* Left Promo Panel */}
        <aside className="sxf-enq-promo">
          <div className="sxf-enq-brand">
            <span className="sxf-enq-sun">
              <Sun size={22} />
            </span>
            <strong>Solarex</strong>
          </div>

          <span className="sxf-enq-badge">
            <Sparkles size={12} /> FREE SITE SURVEY
          </span>

          <h2>
            Save up to <span>₹78,000</span> Govt. Subsidy
          </h2>
          <p>
            Switch to clean rooftop solar under PM Surya Ghar Yojana. Get a
            personalized quote and roof assessment at zero cost.
          </p>

          <ul className="sxf-enq-points">
            <li>
              <CheckCircle2 size={15} /> Up to 90% Lower Electricity Bills
            </li>
            <li>
              <CheckCircle2 size={15} /> 25-Year Panel Performance Warranty
            </li>
            <li>
              <CheckCircle2 size={15} /> Complete Subsidy & Net-Metering Support
            </li>
          </ul>

          <div className="sxf-enq-trust">
            <ShieldCheck size={15} /> Trusted by homeowners across Odisha
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="sxf-enq-body">
          {submitted ? (
            <div className="sxf-enq-success">
              <div className="sxf-enq-success-icon">
                <CheckCircle2 size={38} />
              </div>
              <h3>Enquiry Submitted!</h3>
              <p>
                Thank you for contacting Solarex. Our solar advisor will call
                you back shortly with your free estimate.
              </p>
            </div>
          ) : (
            <>
              <div className="sxf-enq-head">
                <h3 id="sxf-enq-title">Quick Solar Enquiry</h3>
                <p>Fill in your details and get a callback within 24 hours.</p>
              </div>

              <form onSubmit={handleSubmit} className="sxf-enq-form">
                <div className="sxf-enq-field">
                  <label htmlFor="enq-name">Full Name *</label>
                  <div className="sxf-enq-input">
                    <User size={15} />
                    <input
                      id="enq-name"
                      type="text"
                      name="name"
                      placeholder="Enter your name"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="sxf-enq-row">
                  <div className="sxf-enq-field">
                    <label htmlFor="enq-phone">Mobile Number *</label>
                    <div className="sxf-enq-input">
                      <Phone size={15} />
                      <input
                        id="enq-phone"
                        type="tel"
                        name="phone"
                        placeholder="10-digit number"
                        value={form.phone}
                        onChange={handleChange}
                        maxLength={10}
                        required
                      />
                    </div>
                  </div>

                  <div className="sxf-enq-field">
                    <label htmlFor="enq-email">Email *</label>
                    <div className="sxf-enq-input">
                      <Mail size={15} />
                      <input
                        id="enq-email"
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="sxf-enq-field">
                  <label htmlFor="enq-subject">Interested In</label>
                  <select
                    id="enq-subject"
                    name="subject"
                    className="sxf-enq-select"
                    value={form.subject}
                    onChange={handleChange}
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sxf-enq-field">
                  <label htmlFor="enq-msg">Message *</label>
                  <div className="sxf-enq-textarea-wrap">
                    <MessageSquare size={15} />
                    <textarea
                      id="enq-msg"
                      name="message"
                      rows={3}
                      placeholder="Share your monthly bill or rooftop requirement..."
                      value={form.message}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="sxf-enq-error" role="alert">
                    <AlertCircle size={15} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="sxf-enq-submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="sxf-enq-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      Get Free Quote Now
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnquiryPopup;
