
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ProductDetails from "../ProductDetails/ProductDetails";
import "./ProductMain.css";

const CATEGORIES = [
  { name: "Solar System", subs: ["On Grid Systems", "Off Grid Systems", "Hybrid Systems"] },
  { name: "Solar Panels", subs: ["Mono PERC", "Bifacial", "TOPCon"] },
  { name: "Solar Inverters", subs: ["On Grid Inverter", "Hybrid Inverter"] },
  { name: "Solar Batteries", subs: ["Lithium Battery", "Tubular Battery"] },
  {
    name: "EV Chargers",
    subs: [
      "AC Home Charger",
      "AC Commercial Charger",
      "DC Fast Charger",
      "Portable EV Charger",
      "Solar EV Charging Kit",
    ],
  },
  {
    name: "EV Batteries",
    subs: ["2 Wheeler Battery", "3 Wheeler Battery", "4 Wheeler Battery"],
  },
  { name: "Installation Kits", subs: ["Mounting Kit", "Cable Kit", "Structure Kit"] },
];

const img = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

const SOLAR = img("1509391366360-2e959784a276");
const PANEL = img("1508514177221-188b1cf16e9d");
const FARM = img("1497440001374-f26997328c1b");
const EV = img("1593941707882-a5bba14938c7");

const RAW = [
  [
    SOLAR,
    [
      ["3 kW On Grid System", 0, 185000, 3, 300, 0, "Cuts home power bills with net metering."],
      ["5 kW On Grid System", 0, 295000, 5, 500, 0, "For larger homes and small offices."],
      ["3 kW Off Grid System", 1, 245000, 3, 300, 8, "Runs essentials where the grid is unreliable."],
      ["5 kW Hybrid System", 2, 420000, 5, 500, 10, "Solar, battery and grid in one setup."],
      ["10 kW Hybrid System", 2, 690000, 10, 1000, 12, "High capacity power for commercial sites."],
    ],
  ],
  [
    PANEL,
    [
      ["540W Mono PERC Panel", 0, 12500, 0.5, 28, 0, "Reliable output at a sensible price."],
      ["450W Mono PERC Panel", 0, 10500, 0.5, 24, 0, "Compact panel for smaller roofs."],
      ["550W Bifacial Panel", 1, 15500, 0.5, 28, 0, "Captures light on both faces."],
      ["575W TOPCon Panel", 2, 17000, 0.5, 28, 0, "High efficiency with low degradation."],
      ["600W TOPCon Panel", 2, 18500, 0.6, 30, 0, "More watts from each mounting spot."],
    ],
  ],
  [
    FARM,
    [
      ["3 kW On Grid Inverter", 0, 24000, 3, 5, 0, "Single phase inverter with WiFi monitoring."],
      ["5 kW On Grid Inverter", 0, 38000, 5, 6, 0, "Efficient conversion for rooftop plants."],
      ["10 kW On Grid Inverter", 0, 82000, 10, 8, 0, "Three phase unit for commercial use."],
      ["3.5 kW Hybrid Inverter", 1, 56000, 3.5, 6, 0, "Switches to battery during power cuts."],
      ["5 kW Hybrid Inverter", 1, 85000, 5, 8, 0, "Manages solar, battery and grid."],
    ],
  ],
  [
    SOLAR,
    [
      ["2.4 kWh Lithium Battery", 0, 52000, 1.2, 5, 4, "Wall mounted and maintenance free."],
      ["5 kWh Lithium Battery", 0, 98000, 2.5, 8, 8, "Long cycle life for daily backup."],
      ["10 kWh Lithium Battery", 0, 185000, 5, 12, 16, "Whole home backup storage."],
      ["150Ah Tubular Battery", 1, 14500, 0.9, 5, 3, "Proven, affordable backup."],
      ["200Ah Tubular Battery", 1, 19000, 1.2, 6, 5, "Longer backup for heavier loads."],
    ],
  ],
  [
    EV,
    [
      ["7.4 kW AC Home Charger", 0, 42000, 7.4, 8, 0, "Charges your car overnight at home."],
      ["10 kW Commercial Charger", 1, 78000, 10, 12, 0, "For offices, malls and societies."],
      ["10 kW DC Fast Charger", 2, 260000, 10, 20, 0, "Quick top ups for fleets."],
      ["3.3 kW Portable Charger", 3, 18000, 3.3, 5, 0, "Plug in wherever there is a socket."],
      ["Solar EV Charging Kit", 4, 310000, 5, 450, 0, "Charge your EV using sunlight."],
    ],
  ],
  [
    EV,
    [
      ["60V 30Ah Scooter Battery", 0, 38000, 1.8, 5, 0, "Lightweight lithium pack for scooters."],
      ["72V 40Ah Bike Battery", 0, 56000, 2.9, 5, 0, "Extra range for electric bikes."],
      ["48V 105Ah Rickshaw Battery", 1, 68000, 5, 6, 0, "Built for long working days."],
      ["51V 140Ah Cargo Battery", 1, 96000, 7, 8, 0, "Handles heavy three wheeler loads."],
      ["10 kWh Car Battery Module", 2, 240000, 10, 12, 0, "Replacement module for electric cars."],
    ],
  ],
  [
    PANEL,
    [
      ["Rooftop Mounting Kit", 0, 8500, 3, 300, 0, "Rust resistant rails and clamps."],
      ["Elevated Mounting Kit", 0, 16000, 5, 500, 0, "Keeps your terrace usable."],
      ["DC Cable Kit", 1, 6000, 5, 5, 0, "UV resistant cables with MC4 connectors."],
      ["AC Cable Kit", 1, 5500, 5, 5, 0, "Safe wiring from inverter to board."],
      ["GI Structure Kit", 2, 22000, 5, 500, 0, "Galvanised frame for strong winds."],
    ],
  ],
];

export const DUMMY_PRODUCTS = RAW.flatMap(([image, list], c) =>
  list.map(([name, s, price, power, area, backup, description], i) => ({
    id: `${c}-${i}`,
    category: CATEGORIES[c].name,
    subCategory: CATEGORIES[c].subs[s],
    name,
    price,
    power,
    area,
    backup,
    description,
    images: [image],
  }))
);

const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");

const SLIDERS = [
  { key: "price", label: "Price Range", min: 5000, max: 700000, step: 500, show: rupee },
  { key: "power", label: "Power / Capacity", min: 0.5, max: 10, step: 0.1, show: (v) => `${v} kW` },
  { key: "area", label: "Area Required", min: 5, max: 1000, step: 1, show: (v) => `${v} sqft` },
  { key: "backup", label: "Battery Backup", min: 0, max: 24, step: 1, show: (v) => `${v} Hr` },
];

const MAX = Object.fromEntries(SLIDERS.map((s) => [s.key, s.max]));

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`pm-reveal${seen ? " is-seen" : ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const toNum = (v) =>
  Number(String(v ?? "").replace(/[^\d.]/g, "")) || 0;

const same = (a, b) =>
  String(a ?? "").trim().toLowerCase() ===
  String(b ?? "").trim().toLowerCase();

const clean = (p, i) => ({
  raw: p,
  id: String(p.id ?? p._id ?? `row-${i}`),
  name: String(p.name ?? "Unnamed product"),
  category: p.category ?? "",
  subCategory: p.subCategory ?? "",
  description: p.description ?? "",
  image: p.images?.[0] ?? p.image ?? "",
  images: Array.isArray(p.images) && p.images.length
    ? p.images
    : [p.image].filter(Boolean),
  price: toNum(p.price),
  power: toNum(p.power),
  area: toNum(p.area),
  backup: toNum(p.backup),
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const LABELS = {
  cart: { idle: "Add to Cart", busy: "Adding…", done: "✓ Added" },
  buy: { idle: "Buy Now", busy: "Please wait…", done: "✓ Done" },
};

const send = (name, p) =>
  window.dispatchEvent(
    new CustomEvent(name, {
      detail: {
        id: p.id,
        name: p.name,
        price: p.price,
        image: p.image,
      },
    })
  );

const readLikes = () => {
  try {
    const data = JSON.parse(localStorage.getItem("solarex_likes"));
    return Array.isArray(data) ? data.map((item) => String(item.id)) : [];
  } catch {
    return [];
  }
};

function Photo({ src, alt }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="pm-photo">
      {failed || !src ? (
        <span aria-label={alt}>☀</span>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export default function ProductMain(props) {
  const { loading, error, onAddToCart, onBuyNow } = props;

  const navigate = useNavigate();
  const { id: routeProductId } = useParams();

  const source = "products" in props ? props.products : DUMMY_PRODUCTS;

  const products = (Array.isArray(source) ? source : [])
    .filter(Boolean)
    .map(clean);

  const categories = props.categories?.length
    ? props.categories
    : CATEGORIES;

  const [open, setOpen] = useState({});
  const [cat, setCat] = useState("");
  const [sub, setSub] = useState("");
  const [range, setRange] = useState(MAX);
  const [more, setMore] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const [status, setStatus] = useState({});
  const [likes, setLikes] = useState(readLikes);
  const [toast, setToast] = useState(null);

  const locks = useRef(new Set());
  const top = useRef(null);

  const selectedProduct = routeProductId
    ? products.find((product) => String(product.id) === String(routeProductId))
    : null;

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const sync = () => setLikes(readLikes());

    window.addEventListener("solarex-likes-updated", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("solarex-likes-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const choose = (category, subCategory = "") => {
    setCat(category);
    setSub(subCategory);
    setOpen((current) => ({ ...current, [category]: true }));
  };

  const reset = () => {
    setCat("");
    setSub("");
    setRange(MAX);
    setQuery("");
    setSort("");
    setOpen({});
  };

  const notify = (text) => setToast({ text });

  // Navigate to the selected product's unique URL.
  const openProduct = (product) => {
    navigate(`/product-details/${encodeURIComponent(product.id)}`);
  };

  // Return to product listing.
  const backToProducts = () => {
    navigate("/product");
  };

  const toggleLike = (product) => {
    send("solarex:toggle-like", product);
    setLikes(readLikes());
  };

  const run = async (type, product) => {
    const key = `${type}-${product.id}`;
    const handler = type === "cart" ? onAddToCart : onBuyNow;

    if (locks.current.has(key)) return;

    locks.current.add(key);

    const set = (value) =>
      setStatus((current) => ({ ...current, [key]: value }));

    set("busy");

    try {
      await Promise.all([handler?.(product.raw), wait(450)]);

      set("done");

      if (type === "cart") {
        send("solarex:add-cart", product);
        notify(`${product.name} added to cart`);
      } else if (!onBuyNow) {
        notify("Checkout is not connected yet");
      }

      await wait(1100);
    } catch {
      notify(
        type === "cart"
          ? "Could not add to cart. Please try again."
          : "Could not start checkout. Please try again."
      );
    }

    set("idle");
    locks.current.delete(key);
  };

  const list = products.filter(
    (product) =>
      (!cat || same(product.category, cat)) &&
      (!sub || same(product.subCategory, sub)) &&
      SLIDERS.every(
        ({ key }) =>
          range[key] >= MAX[key] || product[key] <= range[key]
      ) &&
      product.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  if (sort) {
    list.sort((a, b) =>
      sort === "low" ? a.price - b.price : b.price - a.price
    );
  }

  const heart = (product) => {
    const liked = likes.includes(String(product.id));

    return (
      <button
        type="button"
        className={`pm-heart${liked ? " is-liked" : ""}`}
        aria-pressed={liked}
        aria-label={`${liked ? "Unlike" : "Like"} ${product.name}`}
        onClick={(event) => {
          event.stopPropagation();
          toggleLike(product);
        }}
      >
        {liked ? "♥" : "♡"}
      </button>
    );
  };

  const actions = (product) => (
    <div className="pm-actions">
      {["cart", "buy"].map((type) => {
        const state = status[`${type}-${product.id}`] ?? "idle";

        return (
          <button
            key={type}
            type="button"
            disabled={state !== "idle"}
            aria-live="polite"
            className={`pm-btn${type === "buy" ? " pm-btn-solid" : ""} is-${state}`}
            onClick={(event) => {
              event.stopPropagation();
              run(type, product);
            }}
          >
            {state === "busy" && <span className="pm-spin" />}
            {LABELS[type][state]}
          </button>
        );
      })}
    </div>
  );

  return (
    <section className="pm" ref={top}>
      {routeProductId ? (
        selectedProduct ? (
          <ProductDetails
            key={selectedProduct.id}
            product={selectedProduct}
            products={products}
            onBack={backToProducts}
            onSelectProduct={openProduct}
            onAction={run}
            status={status}
            likes={likes}
            onToggleLike={toggleLike}
          />
        ) : (
          <div className="pd-not-found">
            <h2>
              {loading ? "Loading product..." : "Product not found"}
            </h2>

            {!loading && (
              <button type="button" onClick={backToProducts}>
                Back to Products
              </button>
            )}
          </div>
        )
      ) : (
        <>
          <div className="pm-panel">
            <p className="pm-eyebrow">Browse Collection</p>
            <h2>All Categories</h2>

            <div className="pm-cats">
              {categories.map(({ name, subs = [] }) => (
                <div key={name}>
                  <div className="pm-cat">
                    <button
                      type="button"
                      className={`pm-cat-name${cat === name ? " is-active" : ""}`}
                      onClick={() => choose(name)}
                    >
                      {name}
                    </button>

                    <button
                      type="button"
                      className="pm-toggle"
                      aria-label={`Toggle ${name}`}
                      aria-expanded={!!open[name]}
                      onClick={() =>
                        setOpen((current) => ({
                          ...current,
                          [name]: !current[name],
                        }))
                      }
                    >
                      <i />
                    </button>
                  </div>

                  {open[name] && (
                    <ul>
                      {subs.map((subName) => (
                        <li key={subName}>
                          <button
                            type="button"
                            className={sub === subName ? "is-active" : ""}
                            onClick={() => choose(name, subName)}
                          >
                            {subName}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            <div className="pm-refine">
              <div>
                <p className="pm-eyebrow">Customize Results</p>
                <h2>Refine Your Search</h2>
              </div>

              <button type="button" className="pm-btn" onClick={reset}>
                ↺ Reset
              </button>
            </div>

            <div className="pm-sliders">
              {SLIDERS.map((slider) => (
                <label key={slider.key}>
                  <span className="pm-row">
                    <span>{slider.label}</span>
                    <b>{slider.show(range[slider.key])}</b>
                  </span>

                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={range[slider.key]}
                    style={{
                      "--fill": `${
                        ((range[slider.key] - slider.min) /
                          (slider.max - slider.min)) *
                        100
                      }%`,
                    }}
                    onChange={(event) =>
                      setRange({
                        ...range,
                        [slider.key]: Number(event.target.value),
                      })
                    }
                  />

                  <span className="pm-row">
                    <span>{slider.show(slider.min)}</span>
                    <span>{slider.show(slider.max)}</span>
                  </span>
                </label>
              ))}
            </div>

            <button
              type="button"
              className="pm-more"
              aria-expanded={more}
              onClick={() => setMore((current) => !current)}
            >
              <span>More filters</span>
              <span>{more ? "−" : "+"}</span>
            </button>

            {more && (
              <div className="pm-extra">
                <input
                  type="search"
                  placeholder="Search products"
                  aria-label="Search products"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />

                <select
                  aria-label="Sort by price"
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                >
                  <option value="">Default order</option>
                  <option value="low">Price: low to high</option>
                  <option value="high">Price: high to low</option>
                </select>
              </div>
            )}
          </div>

          <div className="pm-row pm-result">
            <h3>{sub || cat || "All Products"} ({list.length})</h3>
          </div>

          {loading ? (
            <p className="pm-empty">Loading products…</p>
          ) : error ? (
            <p className="pm-empty">
              Could not load products. Please refresh.
            </p>
          ) : list.length === 0 ? (
            <div className="pm-empty">
              <p>No products match these filters.</p>
              <button type="button" className="pm-btn" onClick={reset}>
                Reset filters
              </button>
            </div>
          ) : (
            <div className="pm-grid">
              {list.map((product, index) => (
                <Reveal key={product.id} delay={(index % 4) * 70}>
                  <article
                    className="pm-card"
                    role="button"
                    tabIndex={0}
                    aria-label={`View ${product.name} details`}
                    onClick={() => openProduct(product)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openProduct(product);
                      }
                    }}
                  >
                    {heart(product)}

                    <div className="pm-open">
                      <Photo src={product.image} alt={product.name} />
                      <strong>{product.name}</strong>
                    </div>

                    <p>{product.description}</p>

                    <p className="pm-price">{rupee(product.price)}</p>

                    {actions(product)}
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </>
      )}

      {toast && (
        <div className="pm-toast" role="status">
          {toast.text}
        </div>
      )}
    </section>
  );
}
