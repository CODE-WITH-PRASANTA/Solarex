
import React, { useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaWhatsapp,
  FaCalculator,
  FaBriefcase,
  FaFileInvoiceDollar,
  FaLayerGroup,
  FaIndustry,
  FaBuilding,
  FaHospital,
  FaHotel,
  FaSeedling
} from "react-icons/fa";

import "./ComercialMain.css";

const BRAND = "Famous Power";
const WHATSAPP_NUMBER = "917205303511";

const CAPACITIES = [10, 25, 50, 100, 250, 500];

const COST_PER_KW = 55000;
const TAX_CREDIT_RATE = 0.2;
const SAVING_PER_KW = 10500;
const LIFETIME_YEARS = 25;

const COMMERCIAL_TABS = [
  {
    id: "roi",
    label: "Live ROI Calculator",
    icon: <FaCalculator />
  },
  {
    id: "industry",
    label: "Industry Solutions",
    icon: <FaBriefcase />
  },
  {
    id: "tax",
    label: "80% Tax Advantage",
    icon: <FaFileInvoiceDollar />
  },
  {
    id: "epc",
    label: "7-Step EPC Process",
    icon: <FaLayerGroup />
  }
];

const INDUSTRIES = [
  {
    icon: <FaIndustry />,
    title: "Factories & Manufacturing",
    tag: "80% Bill Savings",
    text: "Offset heavy motor and machinery daytime loads."
  },
  {
    icon: <FaBuilding />,
    title: "Commercial Offices",
    tag: "Tax Depreciation",
    text: "Lower HVAC air conditioning and lighting expenses."
  },
  {
    icon: <FaHospital />,
    title: "Hospitals & Healthcare",
    tag: "Blackout Continuity",
    text: "Explore hybrid storage solutions for critical power needs."
  },
  {
    icon: <FaHotel />,
    title: "Hotels & Hospitality",
    tag: "Green Branding",
    text: "Reduce electricity expenses for water heating and kitchens."
  },
  {
    icon: <FaSeedling />,
    title: "Cold Storage & Agro",
    tag: "High Daytime Sync",
    text: "Offset high daytime refrigeration compressor loads."
  }
];

const TAX_STEPS = [
  {
    title: "80% Accelerated Depreciation",
    text: "Eligible businesses may claim accelerated depreciation on qualifying solar assets under applicable income tax provisions. Confirm the applicable rate with your tax advisor."
  },
  {
    title: "Potential Tax Reduction",
    text: "Depreciation deductions can reduce taxable income and improve the financial viability of a commercial solar investment."
  },
  {
    title: "Faster Investment Recovery",
    text: "Combine electricity bill savings with eligible tax benefits to improve project payback."
  }
];

const EPC_STEPS = [
  {
    title: "Site Audit & Load Curve",
    text: "Roof load analysis and energy consumption assessment."
  },
  {
    title: "Custom Financial Report",
    text: "Itemized bill of materials, energy yield and financial estimates."
  },
  {
    title: "DISCOM Feasibility",
    text: "Transformer assessment and applicable net-metering application."
  },
  {
    title: "Procurement & QC",
    text: "Quality-checked solar modules, inverters and mounting structures."
  },
  {
    title: "Certified Installation",
    text: "Safety-compliant electrical and civil installation."
  },
  {
    title: "Net Metering Sync",
    text: "Applicable meter coordination, testing and grid synchronization."
  },
  {
    title: "Long-Term O&M Support",
    text: "Routine maintenance, panel cleaning and system performance checks."
  }
];

const openWhatsApp = (message) => {
  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
  );
};

const lakhs = (value) => {
  const n = value / 100000;

  if (n >= 100) {
    return Math.round(n).toLocaleString("en-IN");
  }

  return n % 1 === 0 ? String(n) : n.toFixed(2);
};

/* =====================================================
   ROI CALCULATOR
===================================================== */

const RoiPanel = () => {
  const [kw, setKw] = useState(50);

  const gross = kw * COST_PER_KW;
  const credit = gross * TAX_CREDIT_RATE;
  const annual = kw * SAVING_PER_KW;
  const lifetime = annual * LIFETIME_YEARS;

  const payback =
    annual > 0
      ? ((gross - credit) / annual).toFixed(1)
      : "0";

  const stats = [
    {
      label: "Gross System Cost",
      value: `₹${lakhs(gross)} Lakhs`
    },
    {
      label: "Illustrative Tax Benefit",
      value: `- ₹${lakhs(credit)} Lakhs`,
      tone: "green"
    },
    {
      label: "Annual Savings",
      value: `₹${lakhs(annual)} Lakhs/yr`,
      tone: "gold"
    },
    {
      label: "25-Yr Lifetime Savings",
      value: `₹${lakhs(lifetime)} Lakhs`
    }
  ];

  const requestProposal = () => {
    openWhatsApp(
      `Hello ${BRAND}, I am interested in a ${kw} kW Commercial Solar Plant (estimated ₹${lakhs(gross)} Lakhs, illustrative payback ${payback} years). Please share a detailed proposal.`
    );
  };

  return (
    <div className="Commercial-roi">

      <div className="Commercial-roi-top">

        <div>
          <span className="Commercial-roi-label">
            Select Plant Capacity
          </span>

          <div className="Commercial-roi-chips">
            {CAPACITIES.map((capacity) => (
              <button
                type="button"
                key={capacity}
                className={`Commercial-roi-chip ${
                  kw === capacity ? "active" : ""
                }`}
                onClick={() => setKw(capacity)}
                aria-pressed={kw === capacity}
              >
                {capacity} kW
              </button>
            ))}
          </div>
        </div>

        <h3 className="Commercial-roi-title">
          {kw} kW Commercial Solar Plant
        </h3>

      </div>

      <div className="Commercial-roi-stats">
        {stats.map((stat) => (
          <div
            className={`Commercial-roi-stat ${
              stat.tone
                ? `Commercial-roi-stat-${stat.tone}`
                : ""
            }`}
            key={stat.label}
          >
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </div>
        ))}
      </div>

      <div className="Commercial-roi-bottom">

        <p>
          Estimated Payback Period:{" "}
          <strong>{payback} Years</strong>
        </p>

        <button
          type="button"
          className="Commercial-proposal-btn"
          onClick={requestProposal}
        >
          <FaWhatsapp />
          Request Proposal
          <FaArrowRight />
        </button>

      </div>

      <p className="Commercial-disclaimer">
        Indicative estimates only. Actual project cost, savings,
        payback and tax benefits depend on site conditions, tariffs,
        applicable regulations and professional tax assessment.
      </p>

    </div>
  );
};

/* =====================================================
   INDUSTRY SOLUTIONS
===================================================== */

const IndustryPanel = () => (
  <div className="Commercial-industry-grid">

    {INDUSTRIES.map((item) => (
      <article
        className="Commercial-industry-card"
        key={item.title}
      >

        <div className="Commercial-industry-head">

          <span className="Commercial-industry-icon">
            {item.icon}
          </span>

          <span className="Commercial-industry-tag">
            {item.tag}
          </span>

        </div>

        <h4>{item.title}</h4>
        <p>{item.text}</p>

      </article>
    ))}

  </div>
);

/* =====================================================
   TAX ADVANTAGE
===================================================== */

const TaxPanel = () => (
  <div className="Commercial-step-grid Commercial-step-grid-3">

    {TAX_STEPS.map((step, index) => (
      <article
        className="Commercial-step-card Commercial-step-card-large"
        key={step.title}
      >

        <span className="Commercial-step-no">
          Benefit {String(index + 1).padStart(2, "0")}
        </span>

        <h4>{step.title}</h4>
        <p>{step.text}</p>

      </article>
    ))}

  </div>
);

/* =====================================================
   EPC PROCESS
===================================================== */

const EpcPanel = () => (
  <div className="Commercial-step-grid Commercial-step-grid-4">

    {EPC_STEPS.map((step, index) => (
      <article
        className="Commercial-step-card"
        key={step.title}
      >

        <span className="Commercial-step-no">
          Step {String(index + 1).padStart(2, "0")}
        </span>

        <h4>{step.title}</h4>
        <p>{step.text}</p>

      </article>
    ))}

  </div>
);

/* =====================================================
   MAIN COMMERCIAL COMPONENT
===================================================== */

const CommercialMain = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState("roi");

  return (
    <section className="CommercialMain">

      <div className="Commercial-container">

        {onBack && (
          <button
            type="button"
            className="Commercial-back"
            onClick={onBack}
          >
            <FaArrowLeft />
            Back
          </button>
        )}

        <header className="Commercial-header">

          <span className="Commercial-tag">
            Commercial & Industrial Solar
          </span>

          <h2>
            Power Your Business With
            <span> Smart Solar Returns</span>
          </h2>

          <p>
            Plan your plant, explore potential savings and discover
            financial advantages with {BRAND}'s end-to-end EPC service.
          </p>

        </header>

        <section className="Commercial-content">

          <div
            className="Commercial-tabs"
            role="tablist"
            aria-label="Commercial solar information"
          >

            {COMMERCIAL_TABS.map((tab) => (
              <button
                type="button"
                role="tab"
                key={tab.id}
                aria-selected={activeTab === tab.id}
                aria-controls={`Commercial-panel-${tab.id}`}
                className={`Commercial-tab ${
                  activeTab === tab.id ? "active" : ""
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}

          </div>

          <div
            className="Commercial-panel"
            id={`Commercial-panel-${activeTab}`}
            key={activeTab}
            role="tabpanel"
          >

            {activeTab === "roi" && <RoiPanel />}

            {activeTab === "industry" && <IndustryPanel />}

            {activeTab === "tax" && <TaxPanel />}

            {activeTab === "epc" && <EpcPanel />}

          </div>

        </section>

      </div>

    </section>
  );
};

export default CommercialMain;
