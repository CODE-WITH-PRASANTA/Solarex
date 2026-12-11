
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FiSearch, FiChevronDown, FiChevronLeft, FiChevronRight,
  FiX, FiShoppingCart, FiArrowRight, FiArrowLeft, FiCheck,
  FiZap, FiRotateCcw, FiSliders, FiSun, FiHeart, FiTag,
  FiTruck, FiShield, FiMapPin, FiList
} from "react-icons/fi";
import "./ProductMain.css";

/* =====================================================
   Solarex - 20 DEMO PRODUCTS
   Solar + EV Charging + EV Batteries
===================================================== */

const PRODUCTS = [
  {
    id: 1,
    name: "Solarex Premium On-Grid Solar System 3kW",
    subtitle: "High-efficiency rooftop solar solution",
    category: "Solar System",
    type: "On Grid Systems",
    price: 185000,
    oldPrice: 220000,
    rating: 4.8,
    reviews: 124,
    power: 3,
    area: 250,
    backup: 0,
    warranty: "25 Years",
    image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=900&auto=format&fit=crop&q=85",
    features: ["3kW solar generation capacity", "High-efficiency solar panels", "Grid-connected inverter", "Net metering support"],
    specs: [["System Capacity", "3kW"], ["System Type", "On Grid"], ["Panel Technology", "Mono PERC"], ["Area Required", "250 sqft"], ["Battery Backup", "Not included"], ["Warranty", "25 Years"]],
    description: "A premium rooftop on-grid solar package designed for residential electricity savings. It combines high-efficiency solar modules and a smart grid-connected inverter."
  },
  {
    id: 2,
    name: "Solarex Off-Grid Solar System 5kW",
    subtitle: "Independent solar power with battery backup",
    category: "Solar System",
    type: "Off Grid Systems",
    price: 245000,
    oldPrice: 285000,
    rating: 4.7,
    reviews: 98,
    power: 5,
    area: 400,
    backup: 8,
    warranty: "10 Years",
    image: "https://images.unsplash.com/photo-1497440001374-f26997328c1b?w=900&auto=format&fit=crop&q=85",
    features: ["5kW solar capacity", "Battery storage support", "Off-grid inverter", "Independent power generation"],
    specs: [["System Capacity", "5kW"], ["System Type", "Off Grid"], ["Area Required", "400 sqft"], ["Backup", "8 Hours"], ["Inverter", "Off-grid"], ["Warranty", "10 Years"]],
    description: "An off-grid solar solution for homes and locations that require independent electricity generation and battery backup."
  },
  {
    id: 3,
    name: "Solarex Hybrid Solar System 5kW",
    subtitle: "Smart grid and battery combination",
    category: "Solar System",
    type: "Hybrid Systems",
    price: 325000,
    oldPrice: 375000,
    rating: 4.9,
    reviews: 156,
    power: 5,
    area: 450,
    backup: 12,
    warranty: "25 Years",
    image: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=900&auto=format&fit=crop&q=85",
    features: ["Hybrid inverter technology", "Battery backup support", "Grid connectivity", "Intelligent power distribution"],
    specs: [["Capacity", "5kW"], ["System Type", "Hybrid"], ["Area Required", "450 sqft"], ["Backup", "12 Hours"], ["Battery", "Compatible"], ["Warranty", "25 Years"]],
    description: "A hybrid solar solution that combines grid connectivity and battery storage for flexible energy management."
  },
  {
    id: 4,
    name: "Solarex Residential Solar Package 2kW",
    subtitle: "Affordable rooftop solar package",
    category: "Solar System",
    type: "On Grid Systems",
    price: 135000,
    oldPrice: 155000,
    rating: 4.7,
    reviews: 93,
    power: 2,
    area: 180,
    backup: 0,
    warranty: "25 Years",
    image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=900&auto=format&fit=crop&q=85",
    features: ["2kW rooftop capacity", "Residential installation", "Grid connectivity", "Net metering compatible"],
    specs: [["Capacity", "2kW"], ["Type", "Residential On Grid"], ["Area", "180 sqft"], ["Backup", "Not included"], ["Warranty", "25 Years"]],
    description: "An economical solar package suitable for smaller homes and residential rooftops."
  },
  {
    id: 5,
    name: "Solarex Commercial Solar Plant 10kW",
    subtitle: "Powerful solar solution for businesses",
    category: "Solar System",
    type: "On Grid Systems",
    price: 550000,
    oldPrice: 620000,
    rating: 4.9,
    reviews: 145,
    power: 10,
    area: 850,
    backup: 0,
    warranty: "25 Years",
    image: "https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?w=900&auto=format&fit=crop&q=85",
    features: ["10kW generation capacity", "Commercial-grade panels", "High-capacity inverter", "Business energy savings"],
    specs: [["Capacity", "10kW"], ["Application", "Commercial"], ["Area", "850 sqft"], ["System", "On Grid"], ["Warranty", "25 Years"]],
    description: "A commercial rooftop solar plant designed for offices, shops, institutions and industrial applications."
  },
  {
    id: 6,
    name: "Mono PERC Solar Panel 550W",
    subtitle: "High-efficiency monocrystalline panel",
    category: "Solar Panels",
    type: "Mono PERC",
    price: 14500,
    oldPrice: 17500,
    rating: 4.8,
    reviews: 210,
    power: 0.55,
    area: 30,
    backup: 0,
    warranty: "25 Years",
    image: "https://images.unsplash.com/photo-1497440001374-f26997328c1b?w=900&auto=format&fit=crop&q=85",
    features: ["550W rated output", "Monocrystalline technology", "Weather-resistant construction", "Long-term performance"],
    specs: [["Rated Power", "550W"], ["Technology", "Mono PERC"], ["Panel Type", "Monocrystalline"], ["Area", "30 sqft"], ["Warranty", "25 Years"]],
    description: "A high-efficiency solar panel suitable for residential and commercial rooftop installations."
  },
  {
    id: 7,
    name: "Bifacial Solar Panel 600W",
    subtitle: "Advanced dual-sided solar generation",
    category: "Solar Panels",
    type: "Bifacial",
    price: 18500,
    oldPrice: 22000,
    rating: 4.9,
    reviews: 87,
    power: 0.6,
    area: 32,
    backup: 0,
    warranty: "30 Years",
    image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=900&auto=format&fit=crop&q=85",
    features: ["600W rated output", "Dual-sided generation", "High power output", "Durable glass construction"],
    specs: [["Rated Power", "600W"], ["Technology", "Bifacial"], ["Cell Type", "Monocrystalline"], ["Area", "32 sqft"], ["Warranty", "30 Years"]],
    description: "A bifacial solar module designed to capture sunlight from both sides for improved generation potential."
  },
  {
    id: 8,
    name: "TOPCon Solar Panel 580W",
    subtitle: "Next-generation N-type solar technology",
    category: "Solar Panels",
    type: "TOPCon",
    price: 17000,
    oldPrice: 19500,
    rating: 4.8,
    reviews: 69,
    power: 0.58,
    area: 31,
    backup: 0,
    warranty: "30 Years",
    image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=900&auto=format&fit=crop&q=85",
    features: ["N-type TOPCon cells", "High module efficiency", "Low degradation design", "Long service life"],
    specs: [["Rated Power", "580W"], ["Technology", "N-Type TOPCon"], ["Area", "31 sqft"], ["Warranty", "30 Years"]],
    description: "An advanced N-type TOPCon solar panel for high-performance solar installations."
  },
  {
    id: 9,
    name: "Solarex Smart On-Grid Inverter 5kW",
    subtitle: "Intelligent solar power conversion",
    category: "Solar Inverters",
    type: "On Grid Inverter",
    price: 48000,
    oldPrice: 56000,
    rating: 4.7,
    reviews: 76,
    power: 5,
    area: 40,
    backup: 0,
    warranty: "10 Years",
    image: "https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=900&auto=format&fit=crop&q=85",
    features: ["5kW rated capacity", "Smart monitoring", "High conversion efficiency", "Overload protection"],
    specs: [["Capacity", "5kW"], ["Type", "On Grid"], ["Monitoring", "Smart Monitoring"], ["Warranty", "10 Years"]],
    description: "A smart solar inverter designed for efficient conversion of solar-generated DC electricity into AC power."
  },
  {
    id: 10,
    name: "Solarex Hybrid Inverter 3kW",
    subtitle: "Smart backup and power management",
    category: "Solar Inverters",
    type: "Hybrid Inverter",
    price: 42000,
    oldPrice: 49000,
    rating: 4.6,
    reviews: 58,
    power: 3,
    area: 35,
    backup: 12,
    warranty: "5 Years",
    image: "https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?w=900&auto=format&fit=crop&q=85",
    features: ["Hybrid power management", "Battery compatibility", "Smart display", "Grid support"],
    specs: [["Capacity", "3kW"], ["Type", "Hybrid"], ["Battery Support", "Yes"], ["Backup", "12 Hours"], ["Warranty", "5 Years"]],
    description: "A hybrid inverter designed to manage solar, battery and grid electricity efficiently."
  },
  {
    id: 11,
    name: "Solarex Lithium Battery 5.12kWh",
    subtitle: "Long-life energy storage solution",
    category: "Solar Batteries",
    type: "Lithium Battery",
    price: 95000,
    oldPrice: 115000,
    rating: 4.8,
    reviews: 112,
    power: 5,
    area: 20,
    backup: 8,
    warranty: "10 Years",
    image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=900&auto=format&fit=crop&q=85",
    features: ["5.12kWh storage capacity", "Lithium battery technology", "Battery management system", "Deep discharge protection"],
    specs: [["Capacity", "5.12kWh"], ["Battery Type", "Lithium"], ["Backup", "8 Hours"], ["BMS", "Integrated"], ["Warranty", "10 Years"]],
    description: "A lithium energy storage solution designed to store solar power and provide backup electricity."
  },
  {
    id: 12,
    name: "Solar Tubular Battery 200Ah",
    subtitle: "Reliable backup energy storage",
    category: "Solar Batteries",
    type: "Tubular Battery",
    price: 22500,
    oldPrice: 26000,
    rating: 4.5,
    reviews: 72,
    power: 2,
    area: 15,
    backup: 6,
    warranty: "5 Years",
    image: "https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=900&auto=format&fit=crop&q=85",
    features: ["200Ah capacity", "Long backup performance", "Durable construction", "Solar compatible"],
    specs: [["Capacity", "200Ah"], ["Type", "Tubular"], ["Backup", "6 Hours"], ["Warranty", "5 Years"]],
    description: "A tubular battery designed for solar energy storage and dependable backup applications."
  },
  {
    id: 13,
    name: "Solarex EV Home Charger 7.4kW",
    subtitle: "Smart AC charging for electric vehicles",
    category: "EV Chargers",
    type: "AC Home Charger",
    price: 38500,
    oldPrice: 45000,
    rating: 4.9,
    reviews: 86,
    power: 7.4,
    area: 15,
    backup: 0,
    warranty: "3 Years",
    image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop&q=85",
    features: ["7.4kW AC charging", "Wall-mounted design", "Smart charging control", "Residential EV compatible"],
    specs: [["Charging Power", "7.4kW"], ["Charger Type", "AC"], ["Installation", "Wall Mounted"], ["Connector", "Vehicle Compatible Type"], ["Warranty", "3 Years"]],
    description: "A home AC EV charger designed for convenient overnight charging of compatible electric vehicles."
  },
  {
    id: 14,
    name: "Solarex Commercial EV Charger 22kW",
    subtitle: "Three-phase fast AC charging station",
    category: "EV Chargers",
    type: "AC Commercial Charger",
    price: 85000,
    oldPrice: 99000,
    rating: 4.8,
    reviews: 54,
    power: 10,
    area: 30,
    backup: 0,
    warranty: "3 Years",
    image: "https://images.unsplash.com/photo-1633158829585-23ba8f7c8caf?w=900&auto=format&fit=crop&q=85",
    features: ["Up to 22kW charging support", "Commercial installation", "Smart monitoring", "Multi-vehicle applications"],
    specs: [["Rated Power", "22kW"], ["Charger Type", "Three Phase AC"], ["Application", "Commercial"], ["Warranty", "3 Years"]],
    description: "A commercial AC charging station for compatible electric vehicles. Actual charging speed depends on vehicle capability and electrical supply."
  },
  {
    id: 15,
    name: "Solarex DC Fast EV Charger 30kW",
    subtitle: "High-speed public EV charging solution",
    category: "EV Chargers",
    type: "DC Fast Charger",
    price: 425000,
    oldPrice: 475000,
    rating: 4.9,
    reviews: 42,
    power: 10,
    area: 80,
    backup: 0,
    warranty: "3 Years",
    image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop&q=85",
    features: ["30kW DC charging class", "Public charging application", "Charging protection system", "Commercial deployment"],
    specs: [["Rated Power", "30kW"], ["Charger Type", "DC Fast Charging"], ["Application", "Public / Commercial"], ["Warranty", "3 Years"]],
    description: "A DC fast charging solution designed for commercial charging locations and compatible electric vehicles."
  },
  {
    id: 16,
    name: "Solarex Portable EV Charger 3.3kW",
    subtitle: "Compact portable electric vehicle charger",
    category: "EV Chargers",
    type: "Portable EV Charger",
    price: 12500,
    oldPrice: 15000,
    rating: 4.6,
    reviews: 103,
    power: 3.3,
    area: 5,
    backup: 0,
    warranty: "2 Years",
    image: "https://images.unsplash.com/photo-1633158829585-23ba8f7c8caf?w=900&auto=format&fit=crop&q=85",
    features: ["Portable charging design", "Compact construction", "Charging status indication", "Compatible charging connector"],
    specs: [["Rated Power", "3.3kW"], ["Type", "Portable AC"], ["Installation", "Portable"], ["Warranty", "2 Years"]],
    description: "A portable EV charging accessory for compatible electric vehicles and suitable electrical outlets."
  },
  {
    id: 17,
    name: "Solarex EV Lithium Battery Pack 5kWh",
    subtitle: "Advanced lithium energy storage pack",
    category: "EV Batteries",
    type: "Lithium EV Battery",
    price: 85000,
    oldPrice: 99000,
    rating: 4.8,
    reviews: 61,
    power: 5,
    area: 15,
    backup: 5,
    warranty: "5 Years",
    image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop&q=85",
    features: ["5kWh nominal energy", "Battery management system", "Thermal protection", "Rechargeable lithium cells"],
    specs: [["Energy Capacity", "5kWh"], ["Battery Chemistry", "Lithium-ion"], ["BMS", "Integrated"], ["Warranty", "5 Years"]],
    description: "A sample lithium battery pack listing for compatible electric mobility and energy storage applications. Compatibility must be verified before purchase."
  },
  {
    id: 18,
    name: "Solarex EV Battery Module 10kWh",
    subtitle: "High-capacity modular battery storage",
    category: "EV Batteries",
    type: "EV Battery Module",
    price: 165000,
    oldPrice: 185000,
    rating: 4.9,
    reviews: 37,
    power: 10,
    area: 25,
    backup: 10,
    warranty: "5 Years",
    image: "https://images.unsplash.com/photo-1617886322207-6f504e7472f5?w=900&auto=format&fit=crop&q=85",
    features: ["10kWh nominal capacity", "Modular construction", "Battery protection system", "High-capacity energy storage"],
    specs: [["Energy Capacity", "10kWh"], ["Battery Type", "Lithium-ion"], ["Module Design", "Modular"], ["Warranty", "5 Years"]],
    description: "A high-capacity modular battery listing. Electrical specifications and vehicle compatibility should be checked before installation."
  },
  {
    id: 19,
    name: "Solarex EV Battery Pack 48V 100Ah",
    subtitle: "Rechargeable lithium battery solution",
    category: "EV Batteries",
    type: "48V Lithium Battery",
    price: 48000,
    oldPrice: 55000,
    rating: 4.7,
    reviews: 89,
    power: 4.8,
    area: 12,
    backup: 6,
    warranty: "3 Years",
    image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=900&auto=format&fit=crop&q=85",
    features: ["48V nominal voltage", "100Ah capacity", "Lithium battery cells", "Integrated protection"],
    specs: [["Voltage", "48V"], ["Capacity", "100Ah"], ["Nominal Energy", "4.8kWh"], ["Battery Chemistry", "Lithium"], ["Warranty", "3 Years"]],
    description: "A 48V 100Ah lithium battery sample listing for compatible electric mobility applications."
  },
  {
    id: 20,
    name: "Solarex Solar EV Charging Combo 5kW",
    subtitle: "Solar powered EV home charging package",
    category: "EV Chargers",
    type: "Solar EV Charging Kit",
    price: 275000,
    oldPrice: 315000,
    rating: 4.9,
    reviews: 48,
    power: 5,
    area: 450,
    backup: 0,
    warranty: "5 Years",
    image: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=900&auto=format&fit=crop&q=85",
    features: ["5kW solar package", "EV charging integration", "Solar energy management", "Residential charging solution"],
    specs: [["Solar Capacity", "5kW"], ["Application", "Home EV Charging"], ["Area Required", "450 sqft"], ["Charger", "Compatible AC Charger"], ["Warranty", "5 Years"]],
    description: "A demo solar and EV charging combination package designed to help power compatible home EV charging using solar energy."
  }
];

/* =====================================================
   CATEGORIES
===================================================== */

const CATEGORIES = [
  { name: "Solar System", children: ["On Grid Systems", "Off Grid Systems", "Hybrid Systems"] },
  { name: "Solar Panels", children: ["Mono PERC", "Bifacial", "TOPCon"] },
  { name: "Solar Inverters", children: ["On Grid Inverter", "Hybrid Inverter"] },
  { name: "Solar Batteries", children: ["Lithium Battery", "Tubular Battery"] },
  { name: "EV Chargers", children: ["AC Home Charger", "AC Commercial Charger", "DC Fast Charger", "Portable EV Charger", "Solar EV Charging Kit"] },
  { name: "EV Batteries", children: ["Lithium EV Battery", "EV Battery Module", "48V Lithium Battery"] },
  { name: "Installation Kits", children: ["Mounting Kit", "Cable Kit", "Structure Kit"] }
];

const SORT_OPTIONS = [
  { label: "Popularity", value: "popular" },
  { label: "Price: Low to High", value: "low" },
  { label: "Price: High to Low", value: "high" },
  { label: "Top Rated", value: "rating" },
  { label: "Newest First", value: "newest" }
];

const STOCK_IMAGES = [
  "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=900&auto=format&fit=crop&q=85",
  "https://images.unsplash.com/photo-1497440001374-f26997328c1b?w=900&auto=format&fit=crop&q=85",
  "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=900&auto=format&fit=crop&q=85",
  "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=900&auto=format&fit=crop&q=85",
  "https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?w=900&auto=format&fit=crop&q=85",
  "https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=900&auto=format&fit=crop&q=85"
];

const FALLBACK_IMAGE = STOCK_IMAGES[0];

const DEFAULT_OFFERS = [
  { title: "Free installation", text: "Site survey and installation by certified technicians." },
  { title: "No-cost EMI", text: "Easy monthly instalments on select cards." },
  { title: "Subsidy support", text: "Help with subsidy and net-metering paperwork." }
];

const CART_STORAGE_KEY = "solar_cart";
const WISHLIST_KEY = "solar_wishlist";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);

const getDiscount = (p) =>
  p.oldPrice && p.oldPrice > p.price
    ? Math.round((1 - p.price / p.oldPrice) * 100)
    : 0;

const getGallery = (p) => {
  if (Array.isArray(p.images) && p.images.length) return p.images;
  const start = p.id % STOCK_IMAGES.length;
  const extra = [1, 2, 3, 4].map((i) => STOCK_IMAGES[(start + i) % STOCK_IMAGES.length]);
  return [...new Set([p.image, ...extra].filter(Boolean))];
};

const getSpecs = (p) =>
  Array.isArray(p.specs) && p.specs.length
    ? p.specs
    : [
        ["Category", p.category],
        ["Type", p.type],
        ["Power", `${p.power} kW`],
        ["Area Required", `${p.area} sqft`],
        ["Backup", p.backup ? `${p.backup} Hr` : "Not applicable"],
        ["Warranty", p.warranty]
      ];

const handleImgError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK_IMAGE;
};

/* =====================================================
   RESPONSIVE MEDIA QUERY
===================================================== */

const useMediaQuery = (query) => {
  const getMatch = () =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(query).matches
      : false;

  const [matches, setMatches] = useState(getMatch);

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();

    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);

    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, [query]);

  return matches;
};

/* =====================================================
   CART HELPERS
===================================================== */

const getCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveCart = (cart) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Storage unavailable
  }
  window.dispatchEvent(new Event("solar-cart-updated"));
};

const addProductToCart = (product) => {
  const cart = getCart();
  const existing = cart.find((item) => String(item.id) === String(product.id));

  const updatedCart = existing
    ? cart.map((item) =>
        String(item.id) === String(product.id)
          ? { ...item, quantity: (Number(item.quantity) || 1) + 1 }
          : item
      )
    : [...cart, { ...product, quantity: 1 }];

  saveCart(updatedCart);
  return updatedCart;
};

/* =====================================================
   PRODUCT CARD
===================================================== */

function ProductCard({ product, index = 0, onOpen, onAdd, wished, onWish }) {
  const off = getDiscount(product);

  return (
    <article
      className="pm-card"
      style={{ "--card-index": index }}
      onClick={() => onOpen(product.id)}
    >
      <div className="pm-card-media">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={handleImgError}
        />

        <button
          type="button"
          className={`pm-wish ${wished ? "active" : ""}`}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          onClick={(e) => {
            e.stopPropagation();
            onWish(product.id);
          }}
        >
          <FiHeart />
        </button>

        {off > 0 && <span className="pm-off-flag">{off}% OFF</span>}

        {onAdd && (
          <button
            type="button"
            className="pm-card-add"
            onClick={(e) => {
              e.stopPropagation();
              onAdd(product);
            }}
          >
            <FiShoppingCart /> Add to Cart
          </button>
        )}
      </div>

      <div className="pm-card-body">
        <button
          type="button"
          className="pm-card-name"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(product.id);
          }}
        >
          {product.name}
        </button>

        <p className="pm-card-sub">{product.subtitle}</p>

        <div className="pm-rating-line">
          <span className="pm-rating-badge">{product.rating} ★</span>
          <span className="pm-rating-count">({product.reviews})</span>
        </div>

        <div className="pm-price-line">
          <strong>{formatPrice(product.price)}</strong>
          {product.oldPrice > product.price && <del>{formatPrice(product.oldPrice)}</del>}
          {off > 0 && <span className="pm-off-text">{off}% off</span>}
        </div>

        <div className="pm-card-meta">
          <span><FiZap /> {product.power}kW</span>
          <span>{product.warranty}</span>
        </div>
      </div>
    </article>
  );
}

/* =====================================================
   PRODUCT DETAIL
===================================================== */

function ProductDetail({
  product, similar, wished, onWish, onAdd, onBuy,
  onOpen, onBack, wishlist
}) {
  const gallery = useMemo(() => getGallery(product), [product]);
  const specs = useMemo(() => getSpecs(product), [product]);
  const offers = Array.isArray(product.offers) && product.offers.length
    ? product.offers
    : DEFAULT_OFFERS;
  const off = getDiscount(product);

  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState({ on: false, x: 50, y: 50 });
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState({ type: "", text: "" });
  const trackRef = useRef(null);

  const goTo = (i) => {
    setActive(i);
    const track = trackRef.current;
    if (track && track.clientWidth) {
      track.scrollTo({ left: track.clientWidth * i, behavior: "smooth" });
    }
  };

  const onTrackScroll = (e) => {
    const t = e.currentTarget;
    const i = Math.round(t.scrollLeft / (t.clientWidth || 1));
    if (i !== active && i >= 0 && i < gallery.length) setActive(i);
  };

  const onZoomMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({
      on: true,
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100
    });
  };

  const checkPin = (e) => {
    e.preventDefault();

    if (!/^[1-9]\d{5}$/.test(pin)) {
      setPinMsg({ type: "error", text: "Please enter a valid 6-digit pincode." });
      return;
    }

    setPinMsg({
      type: "success",
      text: `Demo: Delivery and installation availability can be checked for ${pin}.`
    });
  };

  return (
    <div className="pm-detail">
      <nav className="pm-breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={onBack}>Solar Products</button>
        <FiChevronRight />
        <span>{product.category}</span>
        <FiChevronRight />
        <strong>{product.name}</strong>
      </nav>

      <div className="pm-detail-grid">
        <div className="pm-gallery-col">
          <div className="pm-gallery">
            <div className="pm-thumbs">
              {gallery.map((src, i) => (
                <button
                  type="button"
                  key={src + i}
                  className={`pm-thumb ${active === i ? "active" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => goTo(i)}
                  aria-label={`Show image ${i + 1}`}
                >
                  <img src={src} alt="" onError={handleImgError} />
                </button>
              ))}
            </div>

            <div className="pm-stage">
              <div
                className="pm-main-img"
                onMouseMove={onZoomMove}
                onMouseLeave={() => setZoom({ on: false, x: 50, y: 50 })}
              >
                <img
                  src={gallery[active] || product.image}
                  alt={product.name}
                  onError={handleImgError}
                  style={{
                    transform: zoom.on ? "scale(1.9)" : "scale(1)",
                    transformOrigin: `${zoom.x}% ${zoom.y}%`
                  }}
                />
              </div>

              <div className="pm-track" ref={trackRef} onScroll={onTrackScroll}>
                {gallery.map((src, i) => (
                  <img
                    key={src + i}
                    src={src}
                    alt={`${product.name} ${i + 1}`}
                    loading={i === 0 ? "eager" : "lazy"}
                    onError={handleImgError}
                  />
                ))}
              </div>

              <button
                type="button"
                className={`pm-wish pm-wish-lg ${wished ? "active" : ""}`}
                aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={wished}
                onClick={() => onWish(product.id)}
              >
                <FiHeart />
              </button>

              {gallery.length > 1 && (
                <div className="pm-dots" aria-hidden="true">
                  {gallery.map((_, i) => (
                    <span key={i} className={active === i ? "active" : ""} />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pm-detail-actions">
            <button type="button" className="pm-act-add" onClick={() => onAdd(product)}>
              <FiShoppingCart /> Add to Cart
            </button>
            <button type="button" className="pm-act-buy" onClick={() => onBuy(product)}>
              <FiZap /> Buy Now
            </button>
          </div>
        </div>

        <div className="pm-info-col">
          <section className="pm-sec">
            <span className="pm-eyebrow">{product.category}</span>
            <h1 className="pm-detail-title">{product.name}</h1>
            <p className="pm-detail-sub">{product.subtitle}</p>

            <div className="pm-rating-line big">
              <span className="pm-rating-badge">{product.rating} ★</span>
              <span className="pm-rating-count">{product.reviews} Ratings &amp; Reviews</span>
              <span className="pm-genuine"><FiCheck /> Demo listing</span>
            </div>

            <div className="pm-price-big">
              {off > 0 && <span className="pm-off-text">{off}% off</span>}
              {product.oldPrice > product.price && <del>{formatPrice(product.oldPrice)}</del>}
              <strong>{formatPrice(product.price)}</strong>
            </div>
            <p className="pm-tax-note">Inclusive of all taxes (demo price)</p>
          </section>

          <section className="pm-sec">
            <h3>Available offers</h3>
            <ul className="pm-offers">
              {offers.map((o) => (
                <li key={o.title}>
                  <FiTag />
                  <p><strong>{o.title}</strong> {o.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="pm-sec">
            <h3>Delivery</h3>
            <form className="pm-pin-form" onSubmit={checkPin}>
              <div className="pm-pin-input">
                <FiMapPin />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter delivery pincode"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, ""));
                    setPinMsg({ type: "", text: "" });
                  }}
                  aria-label="Delivery pincode"
                />
              </div>
              <button type="submit">Check</button>
            </form>

            {pinMsg.text && <p className={`pm-pin-msg ${pinMsg.type}`}>{pinMsg.text}</p>}

            <div className="pm-service-row">
              <span><FiTruck /> Free delivery</span>
              <span><FiShield /> {product.warranty}</span>
            </div>
          </section>

          <section className="pm-sec">
            <h3>Highlights</h3>
            <ul className="pm-feature-list">
              {product.features.map((f) => (
                <li key={f}><FiCheck /> {f}</li>
              ))}
            </ul>
          </section>

          <section className="pm-sec">
            <h3>Specifications</h3>
            <div className="pm-spec-table">
              {specs.map(([label, value]) => (
                <div className="pm-spec-row" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="pm-sec">
            <h3>Description</h3>
            <p className="pm-desc">{product.description}</p>
          </section>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="pm-similar">
          <div className="pm-similar-head">
            <div>
              <span className="pm-eyebrow">YOU MAY ALSO LIKE</span>
              <h2>Similar Products</h2>
            </div>
            <button type="button" onClick={onBack}>
              View all <FiArrowRight />
            </button>
          </div>

          <div className="pm-similar-grid">
            {similar.map((item, index) => (
              <ProductCard
                key={item.id}
                product={item}
                index={index}
                onOpen={onOpen}
                wished={wishlist.includes(item.id)}
                onWish={onWish}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* =====================================================
   MAIN PRODUCT PAGE
===================================================== */

function ProductMain() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isMobile = useMediaQuery("(max-width: 768px)");

  const [products] = useState(PRODUCTS);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("popular");

  const [maxPrice, setMaxPrice] = useState(700000);
  const [panelPower, setPanelPower] = useState(10);
  const [area, setArea] = useState(1000);
  const [backup, setBackup] = useState(24);

  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);

  const [expandedCategories, setExpandedCategories] = useState(["Solar System"]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");
  const [showAllFilters, setShowAllFilters] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartCount, setCartCount] = useState(0);

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const listScroll = useRef(0);
  const firstRender = useRef(true);

  const selectedId = searchParams.get("product");

  const selectedProduct = useMemo(
    () => products.find((p) => String(p.id) === String(selectedId)) || null,
    [products, selectedId]
  );

  const openProduct = (id) => {
    if (!selectedProduct) listScroll.current = window.scrollY;
    const next = new URLSearchParams(searchParams);
    next.set("product", String(id));
    setSearchParams(next);
  };

  const closeProduct = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("product");
    setSearchParams(next);
  };

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    if (selectedId) {
      window.scrollTo({ top: 0, behavior: "auto" });
    } else {
      requestAnimationFrame(() =>
        window.scrollTo({ top: listScroll.current, behavior: "auto" })
      );
    }
  }, [selectedId]);

  /* SIMILAR PRODUCTS */

  const similarProducts = useMemo(() => {
    if (!selectedProduct) return [];

    const score = (p) =>
      (p.category === selectedProduct.category ? 0 : 1000000) +
      (p.type === selectedProduct.type ? 0 : 500000) +
      Math.abs(p.price - selectedProduct.price);

    return products
      .filter((p) => p.id !== selectedProduct.id)
      .sort((a, b) => score(a) - score(b))
      .slice(0, isMobile ? 3 : 5);
  }, [products, selectedProduct, isMobile]);

  /* WISHLIST */

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const next = prev.includes(id)
        ? prev.filter((i) => i !== id)
        : [...prev, id];

      try {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }

      return next;
    });
  };

  /* CART COUNT */

  useEffect(() => {
    const sync = () =>
      setCartCount(
        getCart().reduce(
          (sum, item) => sum + (Number(item.quantity) || 1),
          0
        )
      );

    sync();
    window.addEventListener("solar-cart-updated", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("solar-cart-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  /* FILTER AND SORT */

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((product) =>
        `${product.name} ${product.subtitle} ${product.category} ${product.type}`
          .toLowerCase()
          .includes(term)
      );
    }

    if (category) result = result.filter((p) => p.category === category);
    if (type) result = result.filter((p) => p.type === type);

    result = result.filter(
      (p) =>
        p.price <= maxPrice &&
        p.power <= panelPower &&
        p.area <= area &&
        p.backup <= backup
    );

    switch (sort) {
      case "low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        result.sort((a, b) => b.id - a.id);
        break;
      default:
        result.sort((a, b) => b.reviews - a.reviews);
    }

    return result;
  }, [products, search, category, type, maxPrice, panelPower, area, backup, sort]);

  /* PAGINATION */

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));

  const currentProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const startItem = filteredProducts.length
    ? (currentPage - 1) * pageSize + 1
    : 0;

  const endItem = Math.min(currentPage * pageSize, filteredProducts.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, type, maxPrice, panelPower, area, backup, sort, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  /* MOBILE SHEETS */

  const sheetOpen = mobileFiltersOpen || sortOpen;

  useEffect(() => {
    if (!sheetOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileFiltersOpen(false);
        setSortOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sheetOpen]);

  useEffect(() => {
    if (!isMobile) {
      setMobileFiltersOpen(false);
      setSortOpen(false);
    }
  }, [isMobile]);

  /* CATEGORY HANDLERS */

  const toggleCategory = (name) => {
    setExpandedCategories((previous) =>
      previous.includes(name)
        ? previous.filter((item) => item !== name)
        : [...previous, name]
    );
  };

  const chooseCategory = (name, child = "") => {
    setCategory(name);
    setType(child);
    setMobileFiltersOpen(false);
  };

  /* CLEAR FILTERS */

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setType("");
    setSort("popular");
    setMaxPrice(700000);
    setPanelPower(10);
    setArea(1000);
    setBackup(24);
    setCurrentPage(1);
  };

  const activeFilters = [
    category && {
      label: category,
      clear: () => {
        setCategory("");
        setType("");
      }
    },
    type && { label: type, clear: () => setType("") },
    search && { label: `"${search}"`, clear: () => setSearch("") },
    maxPrice < 700000 && {
      label: `Up to ${formatPrice(maxPrice)}`,
      clear: () => setMaxPrice(700000)
    },
    panelPower < 10 && {
      label: `Up to ${panelPower}kW`,
      clear: () => setPanelPower(10)
    },
    area < 1000 && {
      label: `Up to ${area} sqft`,
      clear: () => setArea(1000)
    },
    backup < 24 && {
      label: `Up to ${backup} Hr`,
      clear: () => setBackup(24)
    }
  ].filter(Boolean);

  /* CART ACTIONS */

  const handleAddToCart = (product) => {
    addProductToCart(product);
    setCartMessage(`${product.name} added to your cart.`);

    window.clearTimeout(window.pmCartTimer);
    window.pmCartTimer = window.setTimeout(
      () => setCartMessage(""),
      2800
    );
  };

  const handleBuyNow = (product) => {
    const cart = addProductToCart(product);
    navigate("/checkout", {
      state: { buyNow: true, product, cart }
    });
  };

  /* NEWSLETTER */

  const handleNewsletter = (event) => {
    event.preventDefault();

    if (
      !newsletterEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail)
    ) {
      setNewsletterStatus("error");
      setNewsletterMessage("Please enter a valid email address.");
      return;
    }

    setNewsletterStatus("success");
    setNewsletterMessage("Thank you! You are subscribed.");
    setNewsletterEmail("");
  };

  /* SIDEBAR */

  const renderSidebar = () => (
    <div className="pm-sidebar-inner">
      <div className="pm-sidebar-heading">
        <div>
          <span className="pm-sidebar-kicker">BROWSE COLLECTION</span>
          <h3>All Categories</h3>
        </div>
        <span className="pm-heading-icon"><FiSun /></span>
      </div>

      <div className="pm-category-list">
        {CATEGORIES.map((item) => (
          <div className="pm-category-group" key={item.name}>
            <div className="pm-category-heading">
              <button
                type="button"
                className={`pm-category-main ${
                  category === item.name && !type ? "active" : ""
                }`}
                onClick={() =>
                  chooseCategory(
                    category === item.name && !type ? "" : item.name
                  )
                }
              >
                {item.name}
              </button>

              {item.children.length > 0 && (
                <button
                  type="button"
                  className="pm-accordion-toggle"
                  onClick={() => toggleCategory(item.name)}
                  aria-label={`Toggle ${item.name}`}
                  aria-expanded={expandedCategories.includes(item.name)}
                >
                  <FiChevronDown
                    className={
                      expandedCategories.includes(item.name) ? "rotated" : ""
                    }
                  />
                </button>
              )}
            </div>

            {item.children.length > 0 &&
              expandedCategories.includes(item.name) && (
                <div className="pm-category-children">
                  {item.children.map((child) => (
                    <button
                      type="button"
                      key={child}
                      className={`pm-category-child ${
                        type === child ? "active" : ""
                      }`}
                      onClick={() => chooseCategory(item.name, child)}
                    >
                      <span className="pm-child-dot" />
                      {child}
                    </button>
                  ))}
                </div>
              )}
          </div>
        ))}
      </div>

      <div className="pm-filter-divider" />

      <div className="pm-filter-heading">
        <div>
          <span className="pm-sidebar-kicker">CUSTOMIZE RESULTS</span>
          <h3>Refine Your Search</h3>
        </div>
        <button type="button" onClick={clearFilters}>
          <FiRotateCcw /> Reset
        </button>
      </div>

      <div className="pm-range-filter">
        <div className="pm-range-title">
          <span>Price Range</span>
          <strong>{formatPrice(maxPrice)}</strong>
        </div>
        <input
          type="range"
          min="5000"
          max="700000"
          step="5000"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          style={{
            "--range-progress": `${((maxPrice - 5000) / 695000) * 100}%`
          }}
          aria-label="Maximum product price"
        />
        <div className="pm-range-labels">
          <span>₹5,000</span><span>₹7,00,000</span>
        </div>
      </div>

      <div className="pm-range-filter">
        <div className="pm-range-title">
          <span>Power / Capacity</span>
          <strong>{panelPower} kW</strong>
        </div>
        <input
          type="range"
          min="0.5"
          max="10"
          step="0.5"
          value={panelPower}
          onChange={(e) => setPanelPower(Number(e.target.value))}
          style={{
            "--range-progress": `${((panelPower - 0.5) / 9.5) * 100}%`
          }}
          aria-label="Maximum product power"
        />
        <div className="pm-range-labels">
          <span>0.5 kW</span><span>10 kW</span>
        </div>
      </div>

      <div className="pm-range-filter">
        <div className="pm-range-title">
          <span>Area Required</span>
          <strong>{area} sqft</strong>
        </div>
        <input
          type="range"
          min="5"
          max="1000"
          step="5"
          value={area}
          onChange={(e) => setArea(Number(e.target.value))}
          style={{
            "--range-progress": `${((area - 5) / 995) * 100}%`
          }}
          aria-label="Maximum area required"
        />
        <div className="pm-range-labels">
          <span>5 sqft</span><span>1000 sqft</span>
        </div>
      </div>

      <div className="pm-range-filter">
        <div className="pm-range-title">
          <span>Battery Backup</span>
          <strong>{backup} Hr</strong>
        </div>
        <input
          type="range"
          min="0"
          max="24"
          value={backup}
          onChange={(e) => setBackup(Number(e.target.value))}
          style={{
            "--range-progress": `${(backup / 24) * 100}%`
          }}
          aria-label="Maximum battery backup"
        />
        <div className="pm-range-labels">
          <span>0 Hr</span><span>24 Hr</span>
        </div>
      </div>

      {showAllFilters && (
        <div className="pm-extra-filter">
          <p>Product availability</p>
          <span>All 20 demo products are currently listed.</span>
        </div>
      )}

      <button
        type="button"
        className="pm-more-filters"
        onClick={() => setShowAllFilters((value) => !value)}
      >
        {showAllFilters ? "Show less filters" : "More filters"}
        <span>{showAllFilters ? "−" : "+"}</span>
      </button>
    </div>
  );

  /* PAGE NUMBERS */

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, i) => i + 1
  )
    .filter(
      (page) =>
        page === 1 ||
        page === totalPages ||
        Math.abs(page - currentPage) <= 1
    )
    .reduce((pages, page, index, array) => {
      if (index > 0 && page - array[index - 1] > 1) {
        pages.push("...");
      }
      pages.push(page);
      return pages;
    }, []);

  /* RENDER */

  return (
    <main className={`pm-page ${selectedProduct ? "is-detail" : "is-list"}`}>
      {/* MOBILE HEADER */}

      <header className="pm-mobile-header">
        {selectedProduct ? (
          <>
            <button
              type="button"
              className="pm-hdr-btn"
              onClick={closeProduct}
              aria-label="Back to products"
            >
              <FiArrowLeft />
            </button>
            <span className="pm-hdr-title">{selectedProduct.name}</span>
          </>
        ) : (
          <label className="pm-hdr-search">
            <FiSearch />
            <input
              type="search"
              placeholder="Search solar and EV products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <FiX />
              </button>
            )}
          </label>
        )}

        <button
          type="button"
          className="pm-hdr-btn pm-hdr-cart"
          onClick={() => navigate("/cart")}
          aria-label={`Cart, ${cartCount} items`}
        >
          <FiShoppingCart />
          {cartCount > 0 && (
            <span className="pm-cart-badge">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </button>
      </header>

      <div className="pm-container">
        {selectedProduct ? (
          <ProductDetail
            key={selectedProduct.id}
            product={selectedProduct}
            similar={similarProducts}
            wished={wishlist.includes(selectedProduct.id)}
            wishlist={wishlist}
            onWish={toggleWishlist}
            onAdd={handleAddToCart}
            onBuy={handleBuyNow}
            onOpen={openProduct}
            onBack={closeProduct}
          />
        ) : (
          <>
            {/* MOBILE CATEGORY CHIPS */}

            <div
              className="pm-cat-chips"
              role="tablist"
              aria-label="Categories"
            >
              <button
                type="button"
                className={!category ? "active" : ""}
                onClick={() => chooseCategory("")}
              >
                All
              </button>

              {CATEGORIES.map((c) => (
                <button
                  type="button"
                  key={c.name}
                  className={category === c.name ? "active" : ""}
                  onClick={() =>
                    chooseCategory(category === c.name && !type ? "" : c.name)
                  }
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="pm-main-layout">
              <aside className="pm-sidebar">
                {renderSidebar()}
              </aside>

              <section className="pm-catalog">
                {/* RESULTS HEADER */}

                <div className="pm-results-header">
                  <div>
                    <span className="pm-eyebrow">OUR COLLECTION</span>
                    <h1>Solar &amp; EV Products</h1>
                    <p>
                      Discover reliable solar, battery and electric vehicle
                      charging solutions.
                    </p>
                  </div>

                  <span className="pm-results-total">
                    <strong>{filteredProducts.length}</strong> Products
                  </span>
                </div>

                {/* DESKTOP SORT BAR */}

                <div className="pm-sort-bar">
                  <span className="pm-sort-label">Sort By</span>

                  <div className="pm-sort-tabs">
                    {SORT_OPTIONS.map((option) => (
                      <button
                        type="button"
                        key={option.value}
                        className={sort === option.value ? "active" : ""}
                        onClick={() => setSort(option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>

                  <div className="pm-search-box">
                    <FiSearch />
                    <input
                      type="search"
                      placeholder="Search products..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      aria-label="Search products"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                      >
                        <FiX />
                      </button>
                    )}
                  </div>
                </div>

                {/* ACTIVE FILTERS */}

                {activeFilters.length > 0 && (
                  <div className="pm-active-row">
                    <div className="pm-active-chips">
                      {activeFilters.map((filter, index) => (
                        <button
                          type="button"
                          className="pm-chip"
                          key={`${filter.label}-${index}`}
                          onClick={filter.clear}
                        >
                          {filter.label}<FiX />
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="pm-clear-all"
                      onClick={clearFilters}
                    >
                      Clear all
                    </button>
                  </div>
                )}

                {/* PRODUCT GRID */}

                {currentProducts.length > 0 ? (
                  <div className="pm-product-grid">
                    {currentProducts.map((product, index) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        index={index}
                        onOpen={openProduct}
                        onAdd={handleAddToCart}
                        wished={wishlist.includes(product.id)}
                        onWish={toggleWishlist}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="pm-empty-state">
                    <div className="pm-empty-icon"><FiSearch /></div>
                    <h3>No products found</h3>
                    <p>
                      Try changing your search or adjusting your filters.
                    </p>
                    <button type="button" onClick={clearFilters}>
                      Clear all filters
                    </button>
                  </div>
                )}

                {/* PAGINATION */}

                <div className="pm-pagination">
                  <div className="pm-pagination-info">
                    Showing <strong>{startItem}–{endItem}</strong> of{" "}
                    <strong>{filteredProducts.length}</strong> products
                  </div>

                  <div className="pm-pagination-controls">
                    <label className="pm-page-size">
                      <span>Show</span>
                      <select
                        value={pageSize}
                        onChange={(e) => setPageSize(Number(e.target.value))}
                        aria-label="Products per page"
                      >
                        <option value={8}>8</option>
                        <option value={12}>12</option>
                        <option value={16}>16</option>
                        <option value={20}>20</option>
                      </select>
                      <span>per page</span>
                    </label>

                    {totalPages > 1 && (
                      <div className="pm-page-buttons">
                        <button
                          type="button"
                          className="pm-page-arrow"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage((page) => page - 1)}
                          aria-label="Previous page"
                        >
                          <FiChevronLeft />
                        </button>

                        {pageNumbers.map((page, index) =>
                          page === "..." ? (
                            <span
                              className="pm-page-dots"
                              key={`dots-${index}`}
                            >
                              …
                            </span>
                          ) : (
                            <button
                              type="button"
                              key={page}
                              className={`pm-page-number ${
                                currentPage === page ? "active" : ""
                              }`}
                              onClick={() => setCurrentPage(page)}
                            >
                              {page}
                            </button>
                          )
                        )}

                        <button
                          type="button"
                          className="pm-page-arrow"
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage((page) => page + 1)}
                          aria-label="Next page"
                        >
                          <FiChevronRight />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>

            {/* NEWSLETTER */}

            <section className="pm-newsletter">
              <div className="pm-newsletter-decoration">✳</div>

              <div className="pm-newsletter-content">
                <span>STAY IN THE SUN</span>
                <h2>Power your inbox with solar updates.</h2>
                <p>
                  Subscribe for product launches, exclusive offers and
                  the latest solar and EV solutions.
                </p>
              </div>

              <form
                className="pm-newsletter-form"
                onSubmit={handleNewsletter}
                noValidate
              >
                <div className="pm-newsletter-input-wrap">
                  <input
                    type="email"
                    placeholder="Enter your email address"
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      setNewsletterMessage("");
                    }}
                    aria-label="Email address"
                  />

                  <button type="submit">
                    Subscribe <FiArrowRight />
                  </button>
                </div>

                {newsletterMessage && (
                  <p className={`pm-newsletter-message ${newsletterStatus}`}>
                    {newsletterMessage}
                  </p>
                )}
              </form>
            </section>
          </>
        )}
      </div>

      {/* MOBILE BOTTOM BAR */}

      {!selectedProduct && (
        <div className="pm-bottom-bar">
          <button type="button" onClick={() => setSortOpen(true)}>
            <FiList /> Sort
          </button>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <FiSliders /> Filter
            {activeFilters.length > 0 && (
              <span className="pm-filter-count">
                {activeFilters.length}
              </span>
            )}
          </button>
        </div>
      )}

      {/* CART TOAST */}

      {cartMessage && (
        <div className="pm-cart-toast" role="status">
          <span><FiCheck /></span>
          <div>
            <strong>Added to cart</strong>
            <p>{cartMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setCartMessage("")}
            aria-label="Dismiss"
          >
            <FiX />
          </button>
        </div>
      )}

      {/* MOBILE SORT AND FILTER SHEETS */}

      {sheetOpen && (
        <div
          className="pm-sheet-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSortOpen(false);
              setMobileFiltersOpen(false);
            }
          }}
        >
          {sortOpen && (
            <div
              className="pm-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Sort products"
            >
              <div className="pm-sheet-head">
                <h2>Sort By</h2>
                <button
                  type="button"
                  onClick={() => setSortOpen(false)}
                  aria-label="Close sort"
                >
                  <FiX />
                </button>
              </div>

              <div className="pm-sheet-body">
                {SORT_OPTIONS.map((option) => (
                  <button
                    type="button"
                    key={option.value}
                    className={`pm-sort-option ${
                      sort === option.value ? "active" : ""
                    }`}
                    onClick={() => {
                      setSort(option.value);
                      setSortOpen(false);
                    }}
                  >
                    {option.label}
                    <span className="pm-radio" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {mobileFiltersOpen && (
            <div
              className="pm-sheet tall"
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
            >
              <div className="pm-sheet-head">
                <h2>Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                >
                  <FiX />
                </button>
              </div>

              <div className="pm-sheet-body">
                {renderSidebar()}
              </div>

              <div className="pm-sheet-foot">
                <button type="button" onClick={clearFilters}>
                  Reset all
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Show {filteredProducts.length} Products <FiArrowRight />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default ProductMain;
