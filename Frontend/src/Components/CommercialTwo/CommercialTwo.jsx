import React, { useEffect, useState } from "react";
import { FaFileAlt, FaWhatsapp } from "react-icons/fa";

import "./CommercialTwo.css";

const WHATSAPP_NUMBER = "917205303511";
const BRAND = "Famous Power";
const CAPACITIES = [10, 25, 50, 100, 250, 500];

const EMPTY_FORM = { name: "", mobile: "", company: "", location: "" };

/* Accepts 9876543210, +91 98765 43210, 919876543210 */
const cleanMobile = (value) => {
  let digits = value.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(-10);
  return digits;
};

const CommercialTwo = ({ kw: kwProp }) => {
  const hasExternalKw = typeof kwProp === "number";

  const [kw, setKw] = useState(hasExternalKw ? kwProp : 50);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  /* keep in sync with ROI calculator */
  useEffect(() => {
    if (hasExternalKw) setKw(kwProp);
  }, [kwProp, hasExternalKw]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (sent) setSent(false);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Please enter your full name";

    const mobile = cleanMobile(form.mobile);
    if (!mobile) next.mobile = "Please enter your mobile number";
    else if (!/^[6-9]\d{9}$/.test(mobile)) next.mobile = "Enter a valid 10-digit mobile number";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const lines = [
      `Hello ${BRAND}, I would like a Commercial Solar Proposal.`,
      ``,
      `Plant Size: ${kw} kW`,
      `Name: ${form.name.trim()}`,
      `Mobile: ${cleanMobile(form.mobile)}`,
      form.company.trim() && `Company / Factory: ${form.company.trim()}`,
      form.location.trim() && `Site Location: ${form.location.trim()}`,
      ``,
      `Please schedule a free engineer rooftop audit.`,
    ].filter((line) => line !== false && line !== undefined);

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );

    setForm(EMPTY_FORM);
    setSent(true);
  };

  return (
    <section className="CommercialTwo" aria-labelledby="CommercialTwo-title">
      <div className="CommercialTwo-glow" />

      <div className="CommercialTwo-inner">
        <h3 id="CommercialTwo-title" className="CommercialTwo-title">
          Request a Commercial Solar Proposal
        </h3>

        <p className="CommercialTwo-subtitle">
          Selected Plant Size: <strong key={kw}>{kw} kW</strong>. Schedule a free
          engineer rooftop audit anywhere in Odisha.
        </p>

        {/* Only shown when no kW is passed from the calculator */}
        {!hasExternalKw && (
          <div className="CommercialTwo-chips" role="group" aria-label="Plant size">
            {CAPACITIES.map((c) => (
              <button
                type="button"
                key={c}
                className={`CommercialTwo-chip ${kw === c ? "CommercialTwo-chip-active" : ""}`}
                onClick={() => setKw(c)}
                aria-pressed={kw === c}
              >
                {c} kW
              </button>
            ))}
          </div>
        )}

        <form className="CommercialTwo-form" onSubmit={handleSubmit} noValidate>
          <div className="CommercialTwo-grid">
            <div className="CommercialTwo-field">
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Full Name *"
                aria-label="Full Name"
                aria-invalid={!!errors.name}
                autoComplete="name"
                className={errors.name ? "CommercialTwo-input-error" : ""}
              />
              {errors.name && <span className="CommercialTwo-error">{errors.name}</span>}
            </div>

            <div className="CommercialTwo-field">
              <input
                type="tel"
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                placeholder="Mobile Number *"
                aria-label="Mobile Number"
                aria-invalid={!!errors.mobile}
                inputMode="numeric"
                maxLength={14}
                autoComplete="tel"
                className={errors.mobile ? "CommercialTwo-input-error" : ""}
              />
              {errors.mobile && <span className="CommercialTwo-error">{errors.mobile}</span>}
            </div>

            <div className="CommercialTwo-field">
              <input
                type="text"
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="Company / Factory Name"
                aria-label="Company or Factory Name"
                autoComplete="organization"
              />
            </div>

            <div className="CommercialTwo-field">
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Site Location / District"
                aria-label="Site Location or District"
                autoComplete="address-level2"
              />
            </div>
          </div>

          <button type="submit" className="CommercialTwo-submit">
            <FaFileAlt />
            <span>Submit {kw} kW Proposal Request</span>
          </button>

          {sent && (
            <p className="CommercialTwo-success" role="status">
              <FaWhatsapp /> Request sent to WhatsApp. Our team will contact you shortly.
            </p>
          )}
        </form>
      </div>
    </section>
  );
};

export default CommercialTwo;