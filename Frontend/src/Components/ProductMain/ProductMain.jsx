import { useEffect, useRef, useState } from "react";
import "./ProductMain.css";

const CATEGORIES = [
  { name: "Solar System", subs: ["On Grid Systems", "Off Grid Systems", "Hybrid Systems"] },
  { name: "Solar Panels", subs: ["Mono PERC", "Bifacial", "TOPCon"] },
  { name: "Solar Inverters", subs: ["On Grid Inverter", "Hybrid Inverter"] },
  { name: "Solar Batteries", subs: ["Lithium Battery", "Tubular Battery"] },
  { name: "EV Chargers", subs: ["AC Home Charger", "AC Commercial Charger", "DC Fast Charger", "Portable EV Charger", "Solar EV Charging Kit"] },
  { name: "EV Batteries", subs: ["2 Wheeler Battery", "3 Wheeler Battery", "4 Wheeler Battery"] },
  { name: "Installation Kits", subs: ["Mounting Kit", "Cable Kit", "Structure Kit"] },
];

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=700&q=75`;
const SOLAR = img("1509391366360-2e959784a276");
const PANEL = img("1508514177221-188b1cf16e9d");
const FARM = img("1497440001374-f26997328c1b");
const EV = img("1593941707882-a5bba14938c7");

// [name, subcategory index, price, kW, sqft, backup hr, description]
const RAW = [
  [SOLAR, [
    ["3 kW On Grid System", 0, 185000, 3, 300, 0, "Cuts home power bills with net metering."],
    ["5 kW On Grid System", 0, 295000, 5, 500, 0, "For larger homes and small offices."],
    ["3 kW Off Grid System", 1, 245000, 3, 300, 8, "Runs essentials where the grid is unreliable."],
    ["5 kW Hybrid System", 2, 420000, 5, 500, 10, "Solar, battery and grid in one setup."],
    ["10 kW Hybrid System", 2, 690000, 10, 1000, 12, "High capacity power for commercial sites."]]],
  [PANEL, [
    ["540W Mono PERC Panel", 0, 12500, 0.5, 28, 0, "Reliable output at a sensible price."],
    ["450W Mono PERC Panel", 0, 10500, 0.5, 24, 0, "Compact panel for smaller roofs."],
    ["550W Bifacial Panel", 1, 15500, 0.5, 28, 0, "Captures light on both faces."],
    ["575W TOPCon Panel", 2, 17000, 0.5, 28, 0, "High efficiency with low degradation."],
    ["600W TOPCon Panel", 2, 18500, 0.6, 30, 0, "More watts from each mounting spot."]]],
  [FARM, [
    ["3 kW On Grid Inverter", 0, 24000, 3, 5, 0, "Single phase inverter with WiFi monitoring."],
    ["5 kW On Grid Inverter", 0, 38000, 5, 6, 0, "Efficient conversion for rooftop plants."],
    ["10 kW On Grid Inverter", 0, 82000, 10, 8, 0, "Three phase unit for commercial use."],
    ["3.5 kW Hybrid Inverter", 1, 56000, 3.5, 6, 0, "Switches to battery during power cuts."],
    ["5 kW Hybrid Inverter", 1, 85000, 5, 8, 0, "Manages solar, battery and grid."]]],
  [SOLAR, [
    ["2.4 kWh Lithium Battery", 0, 52000, 1.2, 5, 4, "Wall mounted and maintenance free."],
    ["5 kWh Lithium Battery", 0, 98000, 2.5, 8, 8, "Long cycle life for daily backup."],
    ["10 kWh Lithium Battery", 0, 185000, 5, 12, 16, "Whole home backup storage."],
    ["150Ah Tubular Battery", 1, 14500, 0.9, 5, 3, "Proven, affordable backup."],
    ["200Ah Tubular Battery", 1, 19000, 1.2, 6, 5, "Longer backup for heavier loads."]]],
  [EV, [
    ["7.4 kW AC Home Charger", 0, 42000, 7.4, 8, 0, "Charges your car overnight at home."],
    ["10 kW Commercial Charger", 1, 78000, 10, 12, 0, "For offices, malls and societies."],
    ["10 kW DC Fast Charger", 2, 260000, 10, 20, 0, "Quick top ups for fleets."],
    ["3.3 kW Portable Charger", 3, 18000, 3.3, 5, 0, "Plug in wherever there is a socket."],
    ["Solar EV Charging Kit", 4, 310000, 5, 450, 0, "Charge your EV using sunlight."]]],
  [EV, [
    ["60V 30Ah Scooter Battery", 0, 38000, 1.8, 5, 0, "Lightweight lithium pack for scooters."],
    ["72V 40Ah Bike Battery", 0, 56000, 2.9, 5, 0, "Extra range for electric bikes."],
    ["48V 105Ah Rickshaw Battery", 1, 68000, 5, 6, 0, "Built for long working days."],
    ["51V 140Ah Cargo Battery", 1, 96000, 7, 8, 0, "Handles heavy three wheeler loads."],
    ["10 kWh Car Battery Module", 2, 240000, 10, 12, 0, "Replacement module for electric cars."]]],
  [PANEL, [
    ["Rooftop Mounting Kit", 0, 8500, 3, 300, 0, "Rust resistant rails and clamps."],
    ["Elevated Mounting Kit", 0, 16000, 5, 500, 0, "Keeps your terrace usable."],
    ["DC Cable Kit", 1, 6000, 5, 5, 0, "UV resistant cables with MC4 connectors."],
    ["AC Cable Kit", 1, 5500, 5, 5, 0, "Safe wiring from inverter to board."],
    ["GI Structure Kit", 2, 22000, 5, 500, 0, "Galvanised frame for strong winds."]]],
];

// Backend: send products in this same shape
export const DUMMY_PRODUCTS = RAW.flatMap(([image, list], c) =>
  list.map(([name, s, price, power, area, backup, description], i) => ({
    id: `${c}-${i}`, category: CATEGORIES[c].name, subCategory: CATEGORIES[c].subs[s],
    name, price, power, area, backup, description, images: [image],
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

// Scroll reveal, no library needed
function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return setSeen(true);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.1 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`pm-reveal${seen ? " is-seen" : ""}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

// Clean backend data so one bad record cannot break the page
const toNum = (v) => Number(String(v ?? "").replace(/[^\d.]/g, "")) || 0;
const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
const clean = (p, i) => ({
  raw: p,
  id: p.id ?? p._id ?? `row-${i}`,
  name: String(p.name ?? "Unnamed product"),
  category: p.category, subCategory: p.subCategory,
  description: p.description ?? "",
  image: p.images?.[0] ?? p.image ?? "",
  price: toNum(p.price), power: toNum(p.power), area: toNum(p.area), backup: toNum(p.backup),
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const LABELS = {
  cart: { idle: "Add to Cart", busy: "Adding…", done: "✓ Added" },
  buy: { idle: "Buy Now", busy: "Please wait…", done: "✓ Done" },
};

// Navbar.jsx listens to these events and updates its counts
const send = (name, p) => window.dispatchEvent(new CustomEvent(name, {
  detail: { id: p.id, name: p.name, price: p.price, image: p.image },
}));
const readLikes = () => {
  try {
    const data = JSON.parse(localStorage.getItem("solarex_likes"));
    return Array.isArray(data) ? data.map((i) => i.id) : [];
  } catch {
    return [];
  }
};

function Photo({ src, alt }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="pm-photo">
      {failed || !src ? <span aria-label={alt}>☀</span> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
}

// Leave out `products` to see dummy data. Pass it (even while undefined) to use your API.
export default function ProductMain(props) {
  const { loading, error, onAddToCart, onBuyNow } = props;
  const source = "products" in props ? props.products : DUMMY_PRODUCTS;
  const products = (Array.isArray(source) ? source : []).filter(Boolean).map(clean);
  const categories = props.categories?.length ? props.categories : CATEGORIES;
  const [open, setOpen] = useState({});
  const [cat, setCat] = useState("");
  const [sub, setSub] = useState("");
  const [range, setRange] = useState(MAX);
  const [more, setMore] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState({});
  const locks = useRef(new Set());
  const [likes, setLikes] = useState(readLikes);
  const [toast, setToast] = useState(null);
  const top = useRef(null);
  const lastScroll = useRef(0);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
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

  const choose = (c, s = "") => {
    setCat(c); setSub(s); setSelectedId(null);
    setOpen((o) => ({ ...o, [c]: true }));
  };
  const reset = () => { setCat(""); setSub(""); setRange(MAX); setQuery(""); setSort(""); setOpen({}); };
  const view = (p) => {
    lastScroll.current = window.scrollY;
    setSelectedId(p.id);
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  };
  const back = () => {
    setSelectedId(null);
    requestAnimationFrame(() => window.scrollTo(0, lastScroll.current));
  };
  const notify = (text) => setToast({ text });
  const run = async (type, p) => {
    const key = `${type}-${p.id}`;
    const handler = type === "cart" ? onAddToCart : onBuyNow;
    if (locks.current.has(key)) return; // stops double clicks
    locks.current.add(key);
    const set = (v) => setStatus((st) => ({ ...st, [key]: v }));
    set("busy");
    try {
      await Promise.all([handler?.(p.raw), wait(450)]);
      set("done");
      if (type === "cart") {
        send("solarex:add-cart", p);
        notify(`${p.name} added to cart`);
      } else if (!onBuyNow) notify("Checkout is not connected yet");
      await wait(1100);
    } catch {
      notify(type === "cart" ? "Could not add to cart. Please try again." : "Could not start checkout. Please try again.");
    }
    set("idle");
    locks.current.delete(key);
  };

  const list = products.filter((p) =>
    (!cat || same(p.category, cat)) &&
    (!sub || same(p.subCategory, sub)) &&
    SLIDERS.every(({ key }) => range[key] >= MAX[key] || p[key] <= range[key]) &&
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  if (sort) list.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));

  const selected = products.find((p) => p.id === selectedId);

  const heart = (p) => {
    const liked = likes.includes(p.id);
    return (
      <button type="button" className={`pm-heart${liked ? " is-liked" : ""}`} aria-pressed={liked}
        aria-label={`${liked ? "Unlike" : "Like"} ${p.name}`} onClick={() => send("solarex:toggle-like", p)}>
        {liked ? "♥" : "♡"}
      </button>
    );
  };

  const actions = (p) => (
    <div className="pm-actions">
      {["cart", "buy"].map((type) => {
        const state = status[`${type}-${p.id}`] ?? "idle";
        return (
          <button key={type} type="button" disabled={state !== "idle"} aria-live="polite"
            className={`pm-btn${type === "buy" ? " pm-btn-solid" : ""} is-${state}`} onClick={() => run(type, p)}>
            {state === "busy" && <span className="pm-spin" />}
            {LABELS[type][state]}
          </button>
        );
      })}
    </div>
  );

  return (
    <section className="pm" ref={top}>
      {selected ? (
        <div className="pm-detail">
          <button type="button" className="pm-btn pm-back" onClick={back}>← Back</button>
          <div className="pm-detail-grid">
            <Photo key={selected.image} src={selected.image} alt={selected.name} />
            <div>
              <p className="pm-muted">{[selected.category, selected.subCategory].filter(Boolean).join(", ")}</p>
              <div className="pm-row"><h2>{selected.name}</h2>{heart(selected)}</div>
              <p className="pm-price">{rupee(selected.price)}</p>
              <p>{selected.description}</p>
              <dl>
                {SLIDERS.slice(1).filter((s) => selected[s.key]).map((s) => (
                  <div key={s.key}><dt>{s.label}</dt><dd>{s.show(selected[s.key])}</dd></div>
                ))}
              </dl>
              {actions(selected)}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="pm-panel">
            <p className="pm-eyebrow">Browse Collection</p>
            <h2>All Categories</h2>
            <div className="pm-cats">
              {categories.map(({ name, subs = [] }) => (
                <div key={name}>
                  <div className="pm-cat">
                    <button type="button" className={`pm-cat-name${cat === name ? " is-active" : ""}`} onClick={() => choose(name)}>{name}</button>
                    <button type="button" className="pm-toggle" aria-label={`Toggle ${name}`} aria-expanded={!!open[name]} onClick={() => setOpen((o) => ({ ...o, [name]: !o[name] }))}>
                      <i />
                    </button>
                  </div>
                  {open[name] && (
                    <ul>
                      {subs.map((s) => (
                        <li key={s}><button type="button" className={sub === s ? "is-active" : ""} onClick={() => choose(name, s)}>{s}</button></li>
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
              <button type="button" className="pm-btn" onClick={reset}>↺ Reset</button>
            </div>
            <div className="pm-sliders">
              {SLIDERS.map((s) => (
                <label key={s.key}>
                  <span className="pm-row"><span>{s.label}</span><b>{s.show(range[s.key])}</b></span>
                  <input type="range" min={s.min} max={s.max} step={s.step} value={range[s.key]}
                    style={{ "--fill": `${((range[s.key] - s.min) / (s.max - s.min)) * 100}%` }}
                    onChange={(e) => setRange({ ...range, [s.key]: Number(e.target.value) })} />
                  <span className="pm-row"><span>{s.show(s.min)}</span><span>{s.show(s.max)}</span></span>
                </label>
              ))}
            </div>
            <button type="button" className="pm-more" aria-expanded={more} onClick={() => setMore(!more)}>
              <span>More filters</span><span>{more ? "−" : "+"}</span>
            </button>
            {more && (
              <div className="pm-extra">
                <input type="search" placeholder="Search products" aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
                <select aria-label="Sort by price" value={sort} onChange={(e) => setSort(e.target.value)}>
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
            <p className="pm-empty">Could not load products. Please refresh.</p>
          ) : list.length === 0 ? (
            <div className="pm-empty">
              <p>No products match these filters.</p>
              <button type="button" className="pm-btn" onClick={reset}>Reset filters</button>
            </div>
          ) : (
            <div className="pm-grid">
              {list.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 70}>
                  <article className="pm-card">
                    {heart(p)}
                    <button type="button" className="pm-open" onClick={() => view(p)}>
                      <Photo key={p.image} src={p.image} alt={p.name} />
                      <strong>{p.name}</strong>
                    </button>
                    <p>{p.description}</p>
                    <p className="pm-price">{rupee(p.price)}</p>
                    {actions(p)}
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </>
      )}
      {toast && <div className="pm-toast" role="status">{toast.text}</div>}
    </section>
  );
}