import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import { CATEGORIES, DUMMY_PRODUCTS, slugifyProduct } from "../../data/productsData";
import "./ProductMain.css";

export { DUMMY_PRODUCTS };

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
  const navigate = useNavigate();
  const { loading, error, onAddToCart, onBuyNow } = props;
  const {
    getItemQty,
    isWishlisted,
    addToCart,
    incrementQty,
    decrementQty,
    toggleWishlist,
    showToast,
  } = useShop();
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
  const [buyStatus, setBuyStatus] = useState({});
  const locks = useRef(new Set());
  const top = useRef(null);
  const lastScroll = useRef(0);

  const choose = (c, s = "") => {
    setCat(c); setSub(s); setSelectedId(null);
    setOpen((o) => ({ ...o, [c]: true }));
  };
  const reset = () => { setCat(""); setSub(""); setRange(MAX); setQuery(""); setSort(""); setOpen({}); };
  const view = (p) => {
    navigate(`/product/${p.raw?.slug || slugifyProduct(p.name)}`);
  };
  const back = () => {
    setSelectedId(null);
    requestAnimationFrame(() => window.scrollTo(0, lastScroll.current));
  };
  const handleAdd = (p) => {
    addToCart(p, 1);
    onAddToCart?.(p.raw);
  };

  const handleBuy = async (p) => {
    const key = p.id;
    if (locks.current.has(key)) return;
    locks.current.add(key);
    setBuyStatus((st) => ({ ...st, [key]: "busy" }));
    try {
      if (getItemQty(p.id) === 0) {
        addToCart(p, 1);
      }
      if (onBuyNow) {
        await Promise.all([onBuyNow(p.raw), wait(350)]);
        setBuyStatus((st) => ({ ...st, [key]: "done" }));
      } else {
        navigate("/cart");
        setBuyStatus((st) => ({ ...st, [key]: "idle" }));
      }
      await wait(600);
    } catch {
      showToast("Could not start checkout. Please try again.", "info");
    }
    setBuyStatus((st) => ({ ...st, [key]: "idle" }));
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
    const liked = isWishlisted(p.id);
    return (
      <button
        type="button"
        className={`pm-heart${liked ? " is-liked" : ""}`}
        aria-pressed={liked}
        aria-label={`${liked ? "Remove from wishlist" : "Add to wishlist"} ${p.name}`}
        onClick={() => toggleWishlist(p)}
      >
        {liked ? "♥" : "♡"}
      </button>
    );
  };

  const actions = (p) => {
    const qty = getItemQty(p.id);
    const bState = buyStatus[p.id] ?? "idle";
    return (
      <div className="pm-actions">
        {qty > 0 ? (
          <div className="pm-counter" role="group" aria-label={`Quantity for ${p.name}`}>
            <button
              type="button"
              className="pm-counter-btn"
              onClick={() => decrementQty(p.id)}
              aria-label={`Decrease quantity of ${p.name}`}
            >
              −
            </button>
            <span className="pm-counter-val" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              className="pm-counter-btn"
              onClick={() => incrementQty(p.id)}
              aria-label={`Increase quantity of ${p.name}`}
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="pm-btn"
            onClick={() => handleAdd(p)}
          >
            Add to Cart
          </button>
        )}

        <button
          type="button"
          disabled={bState !== "idle"}
          aria-live="polite"
          className={`pm-btn pm-btn-solid is-${bState}`}
          onClick={() => handleBuy(p)}
        >
          {bState === "busy" && <span className="pm-spin" />}
          {bState === "busy" ? "Please wait…" : bState === "done" ? "✓ Done" : "Buy Now"}
        </button>
      </div>
    );
  };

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
    </section>
  );
}