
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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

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
  const [selectedId, setSelectedId] = useState(null);
  const [buyStatus, setBuyStatus] = useState({});
  const locks = useRef(new Set());
  const top = useRef(null);
  const lastScroll = useRef(0);

  const choose = (category, subCategory = "") => {
    setCat(category);
    setSub(subCategory);
    setOpen((current) => ({ ...current, [category]: true }));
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
    </section>
  );
}
