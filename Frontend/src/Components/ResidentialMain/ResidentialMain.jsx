
import React, { useState } from "react";
import {
  FaSun, FaBolt, FaCheckCircle, FaArrowRight, FaArrowLeft,
  FaStar, FaWhatsapp, FaLayerGroup, FaBatteryFull,
  FaRulerCombined, FaClock, FaRupeeSign, FaShieldAlt
} from "react-icons/fa";

import Packageimg1 from "../../assets/Solarx_pacakge_img1.webp";
import Packageimg2 from "../../assets/Solarx_pacakge_img2.webp";
import Packageimg3 from "../../assets/Solarx_pacakge_img3.webp";
import Packageimg4 from "../../assets/Solarx_pacakge_img4.webp";

import "./ResidentialMain.css";

const WHATSAPP_NUMBER = "917205303511";
const BRAND = "Famous Power";

const IMAGES = [
  Packageimg1,
  Packageimg2,
  Packageimg3,
  Packageimg4
];

const SYSTEMS = [
  {
    id: "ongrid",
    title: "On-Grid",
    subtitle: "Net Metered Solar System",
    icon: <FaSun />
  },
  {
    id: "offgrid",
    title: "Off-Grid",
    subtitle: "Independent Battery Solar System",
    icon: <FaBolt />
  },
  {
    id: "hybrid",
    title: "Hybrid",
    subtitle: "Grid + Battery Solar System",
    icon: <FaLayerGroup />
  }
];

const PACKAGE_DATA = {
  ongrid: [
    {
      id: "basic-home",
      name: "Basic Home",
      subtitle: "Perfect for small homes",
      capacity: "1 kW",
      roof: "~100 sq.ft.",
      central: "₹30,000",
      state: "₹20,000",
      subsidy: "₹50,000",
      gross: "₹65,000",
      net: "₹15,000",
      image: IMAGES[0],
      popular: false,
      features: [
        "Efficient rooftop solar panels",
        "Grid-connected solar system",
        "Net metering support",
        "Professional installation"
      ]
    },
    {
      id: "standard-home",
      name: "Standard Home",
      subtitle: "Ideal for medium-sized families",
      capacity: "2 kW",
      roof: "~200 sq.ft.",
      central: "₹60,000",
      state: "₹40,000",
      subsidy: "₹1,00,000",
      gross: "₹1,30,000",
      net: "₹30,000",
      image: IMAGES[1],
      popular: true,
      features: [
        "High-efficiency solar panels",
        "Grid-connected solar system",
        "Central & state subsidy breakdown",
        "Professional installation"
      ]
    },
    {
      id: "premium-home",
      name: "Premium Home",
      subtitle: "More power, more savings",
      capacity: "3 kW",
      roof: "~300 sq.ft.",
      central: "₹78,000",
      state: "₹50,000",
      subsidy: "₹1,28,000",
      gross: "₹1,95,000",
      net: "₹67,000",
      image: IMAGES[2],
      popular: false,
      features: [
        "Premium solar panel system",
        "Higher electricity generation",
        "Maximum listed subsidy",
        "Professional installation"
      ]
    },
    {
      id: "max-power",
      name: "Max Power",
      subtitle: "High-capacity home solution",
      capacity: "5 kW",
      roof: "~500 sq.ft.",
      central: "₹78,000 (Cap)",
      state: "₹50,000 (Cap)",
      subsidy: "₹1,28,000",
      gross: "₹3,15,000",
      net: "₹1,87,000",
      image: IMAGES[3],
      popular: false,
      features: [
        "High-capacity solar panels",
        "Maximum eligible subsidy cap",
        "Greater electricity generation",
        "Complete installation support"
      ]
    }
  ],

  offgrid: [
    {
      id: "basic-offgrid",
      name: "Basic Off-Grid",
      subtitle: "Essential backup for your home",
      capacity: "1 kW",
      battery: "2.4 kWh",
      backup: "4–6 Hours",
      cost: "₹95,000",
      image: IMAGES[0],
      popular: false,
      features: [
        "Independent solar power system",
        "Battery energy storage",
        "Power backup during outages",
        "Professional installation"
      ]
    },
    {
      id: "standard-offgrid",
      name: "Standard Off-Grid",
      subtitle: "Reliable everyday power backup",
      capacity: "2 kW",
      battery: "4.8 kWh",
      backup: "6–8 Hours",
      cost: "₹1,75,000",
      image: IMAGES[1],
      popular: true,
      features: [
        "High-efficiency solar panels",
        "Advanced battery storage",
        "Extended backup capability",
        "Professional installation"
      ]
    },
    {
      id: "premium-offgrid",
      name: "Premium Off-Grid",
      subtitle: "Enhanced independent power",
      capacity: "3 kW",
      battery: "7.2 kWh",
      backup: "8–10 Hours",
      cost: "₹2,55,000",
      image: IMAGES[2],
      popular: false,
      features: [
        "Premium solar power system",
        "High-capacity battery bank",
        "Extended power backup",
        "Complete installation support"
      ]
    }
  ],

  hybrid: [
    {
      id: "basic-hybrid",
      name: "Basic Hybrid",
      subtitle: "Grid savings with battery backup",
      capacity: "2 kW",
      battery: "4.8 kWh",
      central: "₹60,000",
      state: "₹40,000",
      subsidy: "₹1,00,000",
      gross: "₹1,95,000",
      net: "₹95,000",
      image: IMAGES[0],
      popular: false,
      features: [
        "Grid-connected solar system",
        "Battery backup support",
        "Central & state subsidy breakdown",
        "Professional installation"
      ]
    },
    {
      id: "standard-hybrid",
      name: "Standard Hybrid",
      subtitle: "Balanced power and backup",
      capacity: "3 kW",
      battery: "7.2 kWh",
      central: "₹78,000",
      state: "₹50,000",
      subsidy: "₹1,28,000",
      gross: "₹2,75,000",
      net: "₹1,47,000",
      image: IMAGES[1],
      popular: true,
      features: [
        "High-efficiency solar panels",
        "Advanced battery storage",
        "Maximum listed subsidy",
        "Grid and backup flexibility"
      ]
    },
    {
      id: "premium-hybrid",
      name: "Premium Hybrid",
      subtitle: "Powerful hybrid energy solution",
      capacity: "5 kW",
      battery: "9.6 kWh",
      central: "₹78,000 (Cap)",
      state: "₹50,000 (Cap)",
      subsidy: "₹1,28,000",
      gross: "₹3,95,000",
      net: "₹2,67,000",
      image: IMAGES[2],
      popular: false,
      features: [
        "High-capacity solar system",
        "Premium battery storage",
        "Eligible subsidy breakdown",
        "Complete installation support"
      ]
    }
  ]
};

const openWhatsApp = (message) => {
  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
  );
};

const DetailItem = ({ icon, label, value, highlight }) => (
  <div className={`ResidentialMain-detail ${highlight ? "ResidentialMain-detail-highlight" : ""}`}>
    <div className="ResidentialMain-detail-icon">{icon}</div>
    <div className="ResidentialMain-detail-content">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  </div>
);

const PackageCard = ({ pkg, index, system }) => {
  const isOffGrid = system.id === "offgrid";

  const handleQuote = () => {
    openWhatsApp(
      `Hello ${BRAND}, I am interested in the ${pkg.name} package under the ${system.title} system. Please share more details and a quotation.`
    );
  };

  return (
    <article
      className={`ResidentialMain-card ${pkg.popular ? "ResidentialMain-card-popular" : ""}`}
      style={{ "--card-index": index }}
    >
      {pkg.popular && (
        <div className="ResidentialMain-popular">
          <FaStar /> Most Popular
        </div>
      )}

      <div className="ResidentialMain-card-image">
        <img src={pkg.image} alt={`${pkg.name} solar package`} loading="lazy" />
        <div className="ResidentialMain-image-overlay" />

        <span className="ResidentialMain-capacity">
          <FaSun /> {pkg.capacity}
        </span>
      </div>

      <div className="ResidentialMain-card-body">
        <div className="ResidentialMain-card-heading">
          <div className="ResidentialMain-package-icon">
            {isOffGrid ? <FaBatteryFull /> : system.icon}
          </div>

          <div>
            <h3>{pkg.name}</h3>
            <p>{pkg.subtitle}</p>
          </div>
        </div>

        <div className="ResidentialMain-details">
          <DetailItem icon={<FaBolt />} label="Capacity" value={pkg.capacity} />

          {system.id === "ongrid" && (
            <DetailItem
              icon={<FaRulerCombined />}
              label="Roof Area"
              value={pkg.roof}
            />
          )}

          {isOffGrid && (
            <>
              <DetailItem
                icon={<FaBatteryFull />}
                label="Battery Bank"
                value={pkg.battery}
              />
              <DetailItem
                icon={<FaClock />}
                label="Estimated Backup"
                value={pkg.backup}
              />
            </>
          )}

          {system.id === "hybrid" && (
            <DetailItem
              icon={<FaBatteryFull />}
              label="Battery Bank"
              value={pkg.battery}
            />
          )}

          {!isOffGrid && (
            <>
              <DetailItem
                icon={<FaRupeeSign />}
                label="Central Subsidy"
                value={pkg.central}
                highlight
              />
              <DetailItem
                icon={<FaRupeeSign />}
                label="Odisha State Subsidy"
                value={pkg.state}
                highlight
              />
              <DetailItem
                icon={<FaCheckCircle />}
                label="Total Subsidy"
                value={pkg.subsidy}
                highlight
              />
              <DetailItem
                icon={<FaRupeeSign />}
                label="Gross EPC Cost"
                value={pkg.gross}
              />
            </>
          )}
        </div>

        

        <div className="ResidentialMain-price-section">
          <div className="ResidentialMain-price">
            <span>{isOffGrid ? "Turnkey Cost" : "Net Out-of-Pocket"}</span>
            <strong>{isOffGrid ? pkg.cost : pkg.net}</strong>
            {!isOffGrid && <small>After listed subsidy</small>}
          </div>

          <button
            type="button"
            className="ResidentialMain-quote-btn"
            onClick={handleQuote}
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

const ResidentialMain = ({ onBack }) => {
  const [activeSystem, setActiveSystem] = useState("ongrid");

  const currentSystem = SYSTEMS.find(
    (system) => system.id === activeSystem
  );

  const currentPackages = PACKAGE_DATA[activeSystem];

  return (
    <section className="ResidentialMain">
      <div className="ResidentialMain-container">

        {onBack && (
          <button
            type="button"
            className="ResidentialMain-back"
            onClick={onBack}
          >
            <FaArrowLeft /> Back
          </button>
        )}

        <header className="ResidentialMain-header">
          <span className="ResidentialMain-tag">Residential Solar</span>

          <h2>
            Choose Your Perfect
            <span> Home Solar Solution</span>
          </h2>

          <p>
            Discover affordable solar packages with transparent pricing,
            eligible subsidies and reliable installation from {BRAND}.
          </p>
        </header>

        <div className="ResidentialMain-system-section">
          <div className="ResidentialMain-system-heading">
            <h3>Choose Your Solar System</h3>
            <p>Select a system to explore available packages</p>
          </div>

          <div className="ResidentialMain-system-tabs">
            {SYSTEMS.map((system) => (
              <button
                type="button"
                key={system.id}
                className={`ResidentialMain-system-tab ${
                  activeSystem === system.id ? "active" : ""
                }`}
                onClick={() => setActiveSystem(system.id)}
                aria-pressed={activeSystem === system.id}
              >
                <span className="ResidentialMain-system-icon">
                  {system.icon}
                </span>

                <span className="ResidentialMain-system-label">
                  <strong>{system.title}</strong>
                  <small>{system.subtitle}</small>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="ResidentialMain-package-heading">
          <div>
            <span>EXPLORE YOUR OPTIONS</span>
            <h3>
              {currentSystem.title} <strong>Packages</strong>
            </h3>
            <p>
              Choose the package that matches your energy requirements
              and budget.
            </p>
          </div>

          <div className="ResidentialMain-package-count">
            <strong>{currentPackages.length}</strong>
            <span>Available Packages</span>
          </div>
        </div>

        <div
          className={`ResidentialMain-grid ${currentPackages.length === 4 ? "ResidentialMain-grid-four" : ""}`}
          key={activeSystem}
        >
          {currentPackages.map((pkg, index) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              index={index}
              system={currentSystem}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default ResidentialMain;
