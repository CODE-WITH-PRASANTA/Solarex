import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import { slugifyProduct } from "../../data/productsData";
import { resolveMediaUrl } from "../../utils/resolveMediaUrl";
import "./ProductMain.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const PRODUCTS_API = `${API_BASE}/api/products?active=true`;

const rupee = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const stripHtml = (html = "") =>
  String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const toNum = (v) => Number(String(v ?? "").replace(/[^\d.]/g, "")) || 0;
const same = (a, b) =>
  String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();

const normalizeProduct = (p, i) => {
  const mrp = toNum(p.price);
  const discount = Math.min(100, Math.max(0, toNum(p.discountPercentage)));
  const finalPrice =
    toNum(p.finalPrice) > 0
      ? toNum(p.finalPrice)
      : Math.round(mrp - (mrp * discount) / 100);
  const photos = Array.isArray(p.photos)
    ? p.photos.map(resolveMediaUrl).filter(Boolean)
    : Array.isArray(p.images)
      ? p.images.map(resolveMediaUrl).filter(Boolean)
      : [];

  return {
    raw: p,
    id: p._id ?? p.id ?? `row-${i}`,
    slug: p.slug || slugifyProduct(p.title ?? p.name),
    name: String(p.title ?? p.name ?? "Unnamed product"),
    category: p.category || "Solar",
    subCategory: p.type || p.subCategory || "",
    description: stripHtml(p.description ?? ""),
    image: photos[0] || resolveMediaUrl(p.image) || "",
    photos,
    mrp,
    discount,
    price: finalPrice || mrp,
    power: toNum(p.powerCapacity ?? p.power),
    powerLabel: String(p.powerCapacity ?? (p.power ? `${p.power} kW` : "")),
    area: toNum(p.areaRequired ?? p.area),
    backup: toNum(p.backup),
  };
};

// Scroll reveal helper
function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return setSeen(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 }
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
          style={{ objectFit: "contain", padding: "6px", background: "#fff8ef" }}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export default function ProductMain({ onAddToCart, onBuyNow }) {
  const navigate = useNavigate();
  const {
    getItemQty,
    isWishlisted,
    addToCart,
    incrementQty,
    decrementQty,
    toggleWishlist,
    showToast,
  } = useShop();

  const [rawProducts, setRawProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [open, setOpen] = useState({});
  const [cat, setCat] = useState("");
  const [sub, setSub] = useState("");
  const [more, setMore] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const [maxPrice, setMaxPrice] = useState(1000000);
  const [priceCap, setPriceCap] = useState(1000000);
  const [buyStatus, setBuyStatus] = useState({});
  const locks = useRef(new Set());
  const top = useRef(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(PRODUCTS_API);
        const result = await res.json();
        if (!res.ok) throw new Error(result.message || "Failed to load products.");
        const data = Array.isArray(result.data) ? result.data : [];
        setRawProducts(data);

        const prices = data.map((p) => {
          const mrp = toNum(p.price);
          const d = Math.min(100, Math.max(0, toNum(p.discountPercentage)));
          return toNum(p.finalPrice) > 0 ? toNum(p.finalPrice) : Math.round(mrp - (mrp * d) / 100);
        });
        const highest = prices.length ? Math.max(...prices, 10000) : 1000000;
        const rounded = Math.ceil(highest / 1000) * 1000;
        setMaxPrice(rounded);
        setPriceCap(rounded);
      } catch (err) {
        setError(err.message || "Could not load products.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const products = useMemo(
    () => rawProducts.filter(Boolean).map(normalizeProduct),
    [rawProducts]
  );

  // Build dynamic category tree from database products
  const categories = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      if (!p.category) return;
      if (!map.has(p.category)) map.set(p.category, new Set());
      if (p.subCategory) map.get(p.category).add(p.subCategory);
    });
    return Array.from(map.entries()).map(([name, subsSet]) => ({
      name,
      subs: Array.from(subsSet),
    }));
  }, [products]);

  const choose = (c, s = "") => {
    setCat(c);
    setSub(s);
    setOpen((o) => ({ ...o, [c]: true }));
  };

  const reset = () => {
    setCat("");
    setSub("");
    setPriceCap(maxPrice);
    setQuery("");
    setSort("");
    setOpen({});
  };

  const view = (p) => {
    navigate(`/product/${p.slug || slugifyProduct(p.name)}`);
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
        await onBuyNow(p.raw);
        setBuyStatus((st) => ({ ...st, [key]: "done" }));
      } else {
        navigate("/cart");
        setBuyStatus((st) => ({ ...st, [key]: "idle" }));
      }
    } catch {
      showToast("Could not start checkout. Please try again.", "info");
    }
    setBuyStatus((st) => ({ ...st, [key]: "idle" }));
    locks.current.delete(key);
  };

  const list = useMemo(() => {
    const filtered = products.filter(
      (p) =>
        (!cat || same(p.category, cat)) &&
        (!sub || same(p.subCategory, sub)) &&
        p.price <= priceCap &&
        `${p.name} ${p.category} ${p.subCategory} ${p.powerLabel}`
          .toLowerCase()
          .includes(query.trim().toLowerCase())
    );
    if (sort === "low") filtered.sort((a, b) => a.price - b.price);
    if (sort === "high") filtered.sort((a, b) => b.price - a.price);
    return filtered;
  }, [products, cat, sub, priceCap, query, sort]);

  const heart = (p) => {
    const liked = isWishlisted(p.id);
    return (
      <button
        type="button"
        className={`pm-heart${liked ? " is-liked" : ""}`}
        aria-pressed={liked}
        aria-label={`${liked ? "Remove from wishlist" : "Add to wishlist"} ${p.name}`}
        onClick={(e) => {
          e.stopPropagation();
          toggleWishlist(p);
        }}
      >
        {liked ? "♥" : "♡"}
      </button>
    );
  };

  const actions = (p) => {
    const qty = getItemQty(p.id);
    return (
      <div className="pm-actions" onClick={(e) => e.stopPropagation()}>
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
            className="pm-btn pm-btn-solid"
            onClick={() => handleAdd(p)}
          >
            Add to Cart
          </button>
        )}
      </div>
    );
  };

  return (
    <section className="pm" ref={top}>
      {categories.length > 0 && (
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
                  {subs.length > 0 && (
                    <button
                      type="button"
                      className="pm-toggle"
                      aria-label={`Toggle ${name}`}
                      aria-expanded={!!open[name]}
                      onClick={() => setOpen((o) => ({ ...o, [name]: !o[name] }))}
                    >
                      <i />
                    </button>
                  )}
                </div>
                {open[name] && subs.length > 0 && (
                  <ul>
                    {subs.map((s) => (
                      <li key={s}>
                        <button
                          type="button"
                          className={sub === s ? "is-active" : ""}
                          onClick={() => choose(name, s)}
                        >
                          {s}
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
          <div className="pm-sliders" style={{ gridTemplateColumns: "1fr" }}>
            <label>
              <span className="pm-row">
                <span>Max Price</span>
                <b>{rupee(priceCap)}</b>
              </span>
              <input
                type="range"
                min={0}
                max={maxPrice}
                step={500}
                value={priceCap}
                style={{ "--fill": `${maxPrice ? (priceCap / maxPrice) * 100 : 100}%` }}
                onChange={(e) => setPriceCap(Number(e.target.value))}
              />
              <span className="pm-row">
                <span>₹0</span>
                <span>{rupee(maxPrice)}</span>
              </span>
            </label>
          </div>

          <button
            type="button"
            className="pm-more"
            aria-expanded={more}
            onClick={() => setMore(!more)}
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
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                aria-label="Sort by price"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="">Default order</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </div>
          )}
        </div>
      )}

      <div className="pm-row pm-result">
        <h3>
          {sub || cat || "All Products"} ({list.length})
        </h3>
      </div>

      {loading ? (
        <p className="pm-empty">Loading products…</p>
      ) : error ? (
        <p className="pm-empty">Could not load products: {error}</p>
      ) : list.length === 0 ? (
        <div className="pm-empty">
          <p>
            {products.length === 0
              ? "No products available yet. Add products from the Admin Panel."
              : "No products match these filters."}
          </p>
          {products.length > 0 && (
            <button type="button" className="pm-btn" onClick={reset}>
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="pm-grid">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 60}>
              <article
                className="pm-card"
                onClick={() => view(p)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    view(p);
                  }
                }}
                tabIndex={0}
              >
                {heart(p)}
                <div className="pm-open">
                  <Photo src={p.image} alt={p.name} />
                  <strong>{p.name}</strong>
                </div>
                <p>
                  {p.description
                    ? p.description.length > 90
                      ? `${p.description.slice(0, 90)}…`
                      : p.description
                    : [p.category, p.subCategory, p.powerLabel].filter(Boolean).join(" • ")}
                </p>
                <div className="pm-price" style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                  <span>{rupee(p.price)}</span>
                  {p.discount > 0 && (
                    <>
                      <small style={{ fontSize: "0.82rem", color: "#8c6d60", textDecoration: "line-through", fontWeight: 500 }}>
                        {rupee(p.mrp)}
                      </small>
                      <small style={{ fontSize: "0.72rem", color: "#18794e", fontWeight: 800, background: "#eaf7ef", padding: "2px 6px", borderRadius: "999px" }}>
                        {p.discount}% OFF
                      </small>
                    </>
                  )}
                </div>
                {actions(p)}
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
