import React, { useEffect, useRef, useState } from "react";
import {
  FaSun, FaBolt, FaCheckCircle, FaArrowRight, FaArrowLeft, FaStar,
  FaWhatsapp, FaLayerGroup, FaBatteryFull, FaRulerCombined, FaClock,
  FaRupeeSign, FaShieldAlt, FaHome, FaBuilding, FaCalculator, FaBriefcase,
  FaFileInvoiceDollar, FaIndustry, FaHospital, FaHotel, FaSeedling,
} from "react-icons/fa";

import Packageimg1 from "../../assets/Solarx_pacakge_img1.webp";
import Packageimg2 from "../../assets/Solarx_pacakge_img2.webp";
import Packageimg3 from "../../assets/Solarx_pacakge_img3.webp";
import Packageimg4 from "../../assets/Solarx_pacakge_img4.webp";

import "./PackagesMain.css";

const WHATSAPP_NUMBER = "917205303511";
const BRAND = "Famous Power";
const IMAGES = [Packageimg1, Packageimg2, Packageimg3, Packageimg4];

/* ================= RESIDENTIAL DATA ================= */

const SYSTEMS = [
  { id: "ongrid", title: "On-Grid", subtitle: "Net Metered Solar System", icon: <FaSun /> },
  { id: "offgrid", title: "Off-Grid", subtitle: "Independent Battery Solar System", icon: <FaBolt /> },
  { id: "hybrid", title: "Hybrid", subtitle: "Grid + Battery Solar System", icon: <FaLayerGroup /> },
];

const PACKAGE_DATA = {
  ongrid: [
    {
      id: "basic-home", name: "Basic Home", subtitle: "Perfect for small homes",
      capacity: "1 kW", roof: "~100 sq.ft.", central: "₹30,000", state: "₹20,000",
      subsidy: "₹50,000", gross: "₹65,000", net: "₹15,000", image: IMAGES[0], popular: false,
      features: ["Efficient rooftop solar panels", "Grid-connected solar system", "Net metering support", "Professional installation"],
    },
    {
      id: "standard-home", name: "Standard Home", subtitle: "Ideal for medium-sized families",
      capacity: "2 kW", roof: "~200 sq.ft.", central: "₹60,000", state: "₹40,000",
      subsidy: "₹1,00,000", gross: "₹1,30,000", net: "₹30,000", image: IMAGES[1], popular: true,
      features: ["High-efficiency solar panels", "Grid-connected solar system", "Central & state subsidy breakdown", "Professional installation"],
    },
    {
      id: "premium-home", name: "Premium Home", subtitle: "More power, more savings",
      capacity: "3 kW", roof: "~300 sq.ft.", central: "₹78,000", state: "₹50,000",
      subsidy: "₹1,28,000", gross: "₹1,95,000", net: "₹67,000", image: IMAGES[2], popular: false,
      features: ["Premium solar panel system", "Higher electricity generation", "Maximum listed subsidy", "Professional installation"],
    },
    {
      id: "max-power", name: "Max Power", subtitle: "High-capacity home solution",
      capacity: "5 kW", roof: "~500 sq.ft.", central: "₹78,000 (Cap)", state: "₹50,000 (Cap)",
      subsidy: "₹1,28,000", gross: "₹3,15,000", net: "₹1,87,000", image: IMAGES[3], popular: false,
      features: ["High-capacity solar panels", "Maximum eligible subsidy cap", "Greater electricity generation", "Complete installation support"],
    },
  ],

  offgrid: [
    {
      id: "basic-offgrid", name: "Basic Off-Grid", subtitle: "Essential backup for your home",
      capacity: "1 kW", battery: "2.4 kWh", backup: "4–6 Hours", cost: "₹95,000", image: IMAGES[0], popular: false,
      features: ["Independent solar power system", "Battery energy storage", "Power backup during outages", "Professional installation"],
    },
    {
      id: "standard-offgrid", name: "Standard Off-Grid", subtitle: "Reliable everyday power backup",
      capacity: "2 kW", battery: "4.8 kWh", backup: "6–8 Hours", cost: "₹1,75,000", image: IMAGES[1], popular: true,
      features: ["High-efficiency solar panels", "Advanced battery storage", "Extended backup capability", "Professional installation"],
    },
    {
      id: "premium-offgrid", name: "Premium Off-Grid", subtitle: "Enhanced independent power",
      capacity: "3 kW", battery: "7.2 kWh", backup: "8–10 Hours", cost: "₹2,55,000", image: IMAGES[2], popular: false,
      features: ["Premium solar power system", "High-capacity battery bank", "Extended power backup", "Complete installation support"],
    },
  ],

  hybrid: [
    {
      id: "basic-hybrid", name: "Basic Hybrid", subtitle: "Grid savings with battery backup",
      capacity: "2 kW", battery: "4.8 kWh", central: "₹60,000", state: "₹40,000",
      subsidy: "₹1,00,000", gross: "₹1,95,000", net: "₹95,000", image: IMAGES[0], popular: false,
      features: ["Grid-connected solar system", "Battery backup support", "Central & state subsidy breakdown", "Professional installation"],
    },
    {
      id: "standard-hybrid", name: "Standard Hybrid", subtitle: "Balanced power and backup",
      capacity: "3 kW", battery: "7.2 kWh", central: "₹78,000", state: "₹50,000",
      subsidy: "₹1,28,000", gross: "₹2,75,000", net: "₹1,47,000", image: IMAGES[1], popular: true,
      features: ["High-efficiency solar panels", "Advanced battery storage", "Maximum listed subsidy", "Grid and backup flexibility"],
    },
    {
      id: "premium-hybrid", name: "Premium Hybrid", subtitle: "Powerful hybrid energy solution",
      capacity: "5 kW", battery: "9.6 kWh", central: "₹78,000 (Cap)", state: "₹50,000 (Cap)",
      subsidy: "₹1,28,000", gross: "₹3,95,000", net: "₹2,67,000", image: IMAGES[2], popular: false,
      features: ["High-capacity solar system", "Premium battery storage", "Eligible subsidy breakdown", "Complete installation support"],
    },
  ],
};

/* ================= COMMERCIAL DATA ================= */

const CAPACITIES = [10, 25, 50, 100, 250, 500];
const COST_PER_KW = 55000;     // change to your real rate
const TAX_CREDIT_RATE = 0.2;   // 20% year-1 tax credit
const SAVING_PER_KW = 10500;   // yearly saving per kW
const LIFETIME_YEARS = 25;

const COMMERCIAL_TABS = [
  { id: "roi", label: "Live ROI Calculator", icon: <FaCalculator /> },
  { id: "industry", label: "Industry Solutions", icon: <FaBriefcase /> },
  { id: "tax", label: "80% Tax Advantage", icon: <FaFileInvoiceDollar /> },
  { id: "epc", label: "7-Step EPC Process", icon: <FaLayerGroup /> },
];

const INDUSTRIES = [
  { icon: <FaIndustry />, title: "Factories & Manufacturing", tag: "80% Bill Savings", text: "Offset heavy motor & machinery daytime loads." },
  { icon: <FaBuilding />, title: "Commercial Offices", tag: "Tax Depreciation", text: "Lower HVAC air conditioning & lighting expenses." },
  { icon: <FaHospital />, title: "Hospitals & Healthcare", tag: "Blackout Continuity", text: "Ensure 24/7 power continuity with hybrid storage." },
  { icon: <FaHotel />, title: "Hotels & Hospitality", tag: "Green Branding", text: "Cut peak tariff charges for water heating & kitchens." },
  { icon: <FaSeedling />, title: "Cold Storage & Agro", tag: "High Daytime Sync", text: "Offset high daytime refrigeration compressor loads." },
];

const TAX_STEPS = [
  { title: "80% Accelerated Depreciation", text: "Claim 80% tax depreciation write-off in Year 1 under Section 32 of IT Act." },
  { title: "Instant Tax Reduction", text: "Save 20%–25% of total plant capital in corporate income tax write-offs." },
  { title: "Fast 3-Year Payback", text: "Bill savings + Year 1 tax write-offs recover capital in under 3.5 years." },
];

const EPC_STEPS = [
  { title: "Site Audit & Load Curve", text: "Roof load analysis & 15-min energy logging." },
  { title: "Custom Financial Report", text: "Itemized BOM, yield & tax calculation." },
  { title: "DISCOM Feasibility", text: "Transformer sanction & net meter application." },
  { title: "Procurement & QC", text: "Tier-1 ALMM panels & HDG steel frames." },
  { title: "Certified Installation", text: "Safety-compliant electrical & civil build." },
  { title: "Net Metering Sync", text: "DLMS net-meter fitting & grid turn-on." },
  { title: "25-Year O&M Support", text: "Routine panel washing & thermal audits." },
];

/* ================= HELPERS ================= */

const openWhatsApp = (message) =>
  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
  );

const quoteMessage = (packageName, systemName) =>
  `Hello ${BRAND}, I am interested in the ${packageName} package under the ${systemName} system. Please share more details and a quotation.`;

const lakhs = (value) => {
  const n = value / 100000;
  if (n >= 100) return Math.round(n).toLocaleString("en-IN");
  return n % 1 === 0 ? String(n) : n.toFixed(2);
};

const BackButton = ({ onClick }) => (
  <button type="button" className="PM-back" onClick={onClick}>
    <FaArrowLeft />
    <span>Back</span>
  </button>
);

/* One spec row: icon + label (left) ... value (right) */
const DetailItem = ({ icon, label, value, highlight = false }) => (
  <div className={`PackagesMain-detail ${highlight ? "PackagesMain-detail-highlight" : ""}`}>
    <div className="PackagesMain-detail-icon">{icon}</div>
    <div className="PackagesMain-detail-content">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  </div>
);

/* ================= HUB CARD ================= */

const SegmentCard = ({ type, title, tagline, image, icon, chips, cta, onSelect }) => {
  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <button
      type="button"
      className={`PM-segment PM-segment-${type}`}
      onClick={onSelect}
      onMouseMove={handleMove}
      aria-label={`Open ${title} solar packages`}
    >
      <img src={image} alt="" className="PM-segment-img" loading="lazy" />
      <span className="PM-segment-shade" />
      <span className="PM-segment-spot" />
      <span className="PM-segment-frame" />

      <span className="PM-segment-content">
        <span className="PM-segment-icon">{icon}</span>
        <span className="PM-segment-title">{title}</span>
        <span className="PM-segment-text">{tagline}</span>

        <span className="PM-segment-chips">
          {chips.map((chip) => (
            <span key={chip}>{chip}</span>
          ))}
        </span>

        <span className="PM-segment-cta">
          {cta}
          <FaArrowRight />
        </span>
      </span>
    </button>
  );
};

/* ================= RESIDENTIAL ================= */

const PackageCard = ({ pkg, index, system }) => {
  const isOffGrid = system.id === "offgrid";

  return (
    <article
      className={`PackagesMain-card ${pkg.popular ? "PackagesMain-card-popular" : ""}`}
      style={{ "--card-index": index }}
    >
      {pkg.popular && (
        <div className="PackagesMain-popular-badge">
          <FaStar />
          Most Popular
        </div>
      )}

      <div className="PackagesMain-card-image">
        <img src={pkg.image} alt={`${pkg.name} solar package`} loading="lazy" />
        <div className="PackagesMain-image-overlay" />

        {/* kW - TOP RIGHT */}
        <span className="PackagesMain-capacity-badge">
          <FaSun /> {pkg.capacity}
        </span>
      </div>

      <div className="PackagesMain-card-body">
        <div className="PackagesMain-card-heading">
          <div className="PackagesMain-package-icon">
            {isOffGrid ? <FaBatteryFull /> : system.icon}
          </div>

          <div className="PackagesMain-heading-text">
            <h3>{pkg.name}</h3>
            <p>{pkg.subtitle}</p>
          </div>
        </div>

        <div className="PackagesMain-details-grid">
          <DetailItem icon={<FaBolt />} label="Capacity" value={pkg.capacity} />

          {system.id === "ongrid" && (
            <DetailItem icon={<FaRulerCombined />} label="Roof Area" value={pkg.roof} />
          )}

          {isOffGrid && (
            <>
              <DetailItem icon={<FaBatteryFull />} label="Battery Bank" value={pkg.battery} />
              <DetailItem icon={<FaClock />} label="Est. Backup" value={pkg.backup} />
            </>
          )}

          {system.id === "hybrid" && (
            <DetailItem icon={<FaBatteryFull />} label="Battery Bank" value={pkg.battery} />
          )}

          {!isOffGrid && (
            <>
              <DetailItem icon={<FaRupeeSign />} label="Central Subsidy" value={pkg.central} highlight />
              <DetailItem icon={<FaRupeeSign />} label="Odisha State Subsidy" value={pkg.state} highlight />
              <DetailItem icon={<FaCheckCircle />} label="Total Subsidy" value={pkg.subsidy} highlight />
              <DetailItem icon={<FaRupeeSign />} label="Gross EPC Cost" value={pkg.gross} />
            </>
          )}
        </div>

        <div className="PackagesMain-features-box">
          <h4>
            <FaShieldAlt /> Package Benefits
          </h4>

          <ul className="PackagesMain-features">
            {pkg.features.map((feature) => (
              <li key={feature}>
                <FaCheckCircle />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="PackagesMain-price-section">
          <div className="PackagesMain-price-info">
            <span>{isOffGrid ? "Turnkey Cost" : "Net Out-of-Pocket"}</span>
            <strong>{isOffGrid ? pkg.cost : pkg.net}</strong>
            {!isOffGrid && <small>After listed subsidy</small>}
          </div>

          <button
            type="button"
            className="PackagesMain-quote-btn"
            onClick={() => openWhatsApp(quoteMessage(pkg.name, system.title))}
            aria-label={`Get a quote for ${pkg.name}`}
          >
            <FaWhatsapp />
            Get Quote
            <FaArrowRight />
          </button>
        </div>
      </div>
    </article>
  );
};

const ResidentialView = ({ onBack }) => {
  const [activeSystem, setActiveSystem] = useState("ongrid");
  const currentSystem = SYSTEMS.find((s) => s.id === activeSystem);
  const currentPackages = PACKAGE_DATA[activeSystem];
  const isFour = currentPackages.length === 4;

  return (
    <div className="PM-view">
      <BackButton onClick={onBack} />

      <header className="PackagesMain-header">
        <span className="PackagesMain-tag">Residential Solar</span>
        <h2 className="PackagesMain-title">
          Choose Your Perfect <span>Home Solar Solution</span>
        </h2>
        <p className="PackagesMain-subtitle">
          Discover affordable solar packages with transparent pricing, eligible
          subsidies and reliable installation from {BRAND}.
        </p>
      </header>

      <div className="PackagesMain-system-section">
        <div className="PackagesMain-system-heading">
          <span>Choose Your Solar System</span>
          <p>Select a system to explore available packages</p>
        </div>

        <div className="PackagesMain-system-tabs">
          {SYSTEMS.map((system) => (
            <button
              type="button"
              key={system.id}
              className={`PackagesMain-system-tab ${
                activeSystem === system.id ? "PackagesMain-system-tab-active" : ""
              }`}
              onClick={() => setActiveSystem(system.id)}
              aria-pressed={activeSystem === system.id}
            >
              <span className="PackagesMain-system-icon">{system.icon}</span>
              <span className="PackagesMain-system-label">
                <strong>{system.title}</strong>
                <small>{system.subtitle}</small>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="PackagesMain-package-heading">
        <div>
          <span className="PackagesMain-section-eyebrow">EXPLORE YOUR OPTIONS</span>
          <h3>
            {currentSystem.title} <span>Packages</span>
          </h3>
          <p>Choose the package that matches your energy requirements and budget.</p>
        </div>

        <div className="PackagesMain-package-count">
          <strong>{currentPackages.length}</strong>
          <span>Available Packages</span>
        </div>
      </div>

      <div
        className={`PackagesMain-grid PackagesMain-grid-visible ${isFour ? "PackagesMain-grid-4" : ""}`}
        key={activeSystem}
      >
        {currentPackages.map((pkg, index) => (
          <PackageCard key={pkg.id} pkg={pkg} index={index} system={currentSystem} />
        ))}
      </div>
    </div>
  );
};

/* ================= COMMERCIAL ================= */

const RoiPanel = () => {
  const [kw, setKw] = useState(50);

  const gross = kw * COST_PER_KW;
  const credit = gross * TAX_CREDIT_RATE;
  const annual = kw * SAVING_PER_KW;
  const lifetime = annual * LIFETIME_YEARS;
  const payback = ((gross - credit) / annual).toFixed(1);

  const stats = [
    { label: "Gross System Cost", value: `₹${lakhs(gross)} Lakhs`, tone: "" },
    { label: "Year 1 Tax Credit (80% AD)", value: `- ₹${lakhs(credit)} Lakhs`, tone: "green" },
    { label: "Annual Savings", value: `₹${lakhs(annual)} Lakhs/yr`, tone: "gold" },
    { label: "25-Yr Lifetime Savings", value: `₹${lakhs(lifetime)} Lakhs`, tone: "" },
  ];

  return (
    <div className="PM-roi">
      <div className="PM-roi-top">
        <div>
          <span className="PM-roi-label">Select plant capacity</span>
          <div className="PM-roi-chips">
            {CAPACITIES.map((c) => (
              <button
                type="button"
                key={c}
                className={`PM-roi-chip ${kw === c ? "PM-roi-chip-active" : ""}`}
                onClick={() => setKw(c)}
                aria-pressed={kw === c}
              >
                {c} kW
              </button>
            ))}
          </div>
        </div>

        <h3 className="PM-roi-title">{kw} kW Commercial Solar Plant</h3>
      </div>

      <div className="PM-roi-stats">
        {stats.map((s) => (
          <div className={`PM-roi-stat ${s.tone ? `PM-roi-stat-${s.tone}` : ""}`} key={s.label}>
            <span>{s.label}</span>
            <strong>{s.value}</strong>
          </div>
        ))}
      </div>

      <div className="PM-roi-bottom">
        <p>
          Payback Period: <strong>{payback} Years</strong>
        </p>

        <button
          type="button"
          className="PM-proposal-btn"
          onClick={() =>
            openWhatsApp(
              `Hello ${BRAND}, I am interested in a ${kw} kW Commercial Solar Plant (est. ₹${lakhs(gross)} Lakhs, payback ${payback} years). Please share a proposal.`
            )
          }
        >
          <FaWhatsapp /> Request Proposal <FaArrowRight />
        </button>
      </div>
    </div>
  );
};

const IndustryPanel = () => (
  <div className="PM-industry-grid">
    {INDUSTRIES.map((item) => (
      <article className="PM-industry-card" key={item.title}>
        <div className="PM-industry-head">
          <span className="PM-industry-icon">{item.icon}</span>
          <span className="PM-industry-tag">{item.tag}</span>
        </div>
        <h4>{item.title}</h4>
        <p>{item.text}</p>
      </article>
    ))}
  </div>
);

const TaxPanel = () => (
  <div className="PM-step-grid PM-step-grid-3">
    {TAX_STEPS.map((step, i) => (
      <article className="PM-step-card PM-step-card-large" key={step.title}>
        <span className="PM-step-no">Step {String(i + 1).padStart(2, "0")}</span>
        <h4>{step.title}</h4>
        <p>{step.text}</p>
      </article>
    ))}
  </div>
);

const EpcPanel = () => (
  <div className="PM-step-grid PM-step-grid-4">
    {EPC_STEPS.map((step, i) => (
      <article className="PM-step-card" key={step.title}>
        <span className="PM-step-no">Step {String(i + 1).padStart(2, "0")}</span>
        <h4>{step.title}</h4>
        <p>{step.text}</p>
      </article>
    ))}
  </div>
);

const CommercialView = ({ onBack }) => {
  const [tab, setTab] = useState("roi");

  return (
    <div className="PM-view">
      <BackButton onClick={onBack} />

      <header className="PackagesMain-header">
        <span className="PackagesMain-tag">Commercial & Industrial Solar</span>
        <h2 className="PackagesMain-title">
          Power Your Business With <span>Smart Solar Returns</span>
        </h2>
        <p className="PackagesMain-subtitle">
          Plan your plant, see your savings and claim tax benefits with {BRAND}'s
          end-to-end EPC service.
        </p>
      </header>

      <section className="PM-commercial">
        <div className="PM-tabs" role="tablist">
          {COMMERCIAL_TABS.map((t) => (
            <button
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              key={t.id}
              className={`PM-tab ${tab === t.id ? "PM-tab-active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="PM-panel" key={tab}>
          {tab === "roi" && <RoiPanel />}
          {tab === "industry" && <IndustryPanel />}
          {tab === "tax" && <TaxPanel />}
          {tab === "epc" && <EpcPanel />}
        </div>
      </section>
    </div>
  );
};

/* ================= MAIN ================= */

const PackagesMain = () => {
  const [view, setView] = useState(null); // null | "residential" | "commercial"
  const topRef = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [view]);

  return (
    <section className="PackagesMain" ref={topRef}>
      <div className="PackagesMain-bg-shape PackagesMain-bg-shape-1" />
      <div className="PackagesMain-bg-shape PackagesMain-bg-shape-2" />

      <div className="PackagesMain-container">
        {view === null && (
          <div className="PM-view">
            <header className="PackagesMain-header">
              <span className="PackagesMain-tag">Our Solar Packages</span>
              <h2 className="PackagesMain-title">
                What Are You <span>Powering Today?</span>
              </h2>
              <p className="PackagesMain-subtitle">
                Pick your segment to see tailored solar packages, pricing and
                savings from {BRAND}.
              </p>
            </header>

            <div className="PM-segments">
              <SegmentCard
                type="residential"
                title="Residential"
                tagline="Rooftop solar for homes, with central & Odisha state subsidies."
                image={IMAGES[1]}
                icon={<FaHome />}
                chips={["On-Grid", "Off-Grid", "Hybrid", "1 – 5 kW"]}
                cta="Explore Home Packages"
                onSelect={() => setView("residential")}
              />

              <SegmentCard
                type="commercial"
                title="Commercial"
                tagline="Industrial-scale plants with ROI calculator and 80% tax advantage."
                image={IMAGES[3]}
                icon={<FaBuilding />}
                chips={["ROI Calculator", "80% Tax Benefit", "10 – 500 kW"]}
                cta="Explore Business Solutions"
                onSelect={() => setView("commercial")}
              />
            </div>
          </div>
        )}

        {view === "residential" && <ResidentialView onBack={() => setView(null)} />}
        {view === "commercial" && <CommercialView onBack={() => setView(null)} />}
      </div>
    </section>
  );
};

export default PackagesMain;