
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import {
  CATEGORIES,
  DUMMY_PRODUCTS,
  slugifyProduct,
} from "../../data/productsData";
import "./ProductMain.css";

export { DUMMY_PRODUCTS };

const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");

const SLIDERS = [
  {
    key: "price",
    label: "Price Range",
    min: 5000,
    max: 700000,
    step: 500,
    show: rupee,
  },
  {
    key: "power",
    label: "Power / Capacity",
    min: 0.5,
    max: 10,
    step: 0.1,
    show: (v) => `${v} kW`,
  },
  {
    key: "area",
    label: "Area Required",
    min: 5,
    max: 1000,
    step: 1,
    show: (v) => `${v} sqft`,
  },
  {
    key: "backup",
    label: "Battery Backup",
    min: 0,
    max: 24,
    step: 1,
    show: (v) => `${v} Hr`,
  },
];

const MAX = Object.fromEntries(
  SLIDERS.map((s) => [s.key, s.max])
);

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

    if (ref.current) {
      io.observe(ref.current);
    }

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
  images:
    Array.isArray(p.images) && p.images.length
      ? p.images
      : [p.image].filter(Boolean),
  price: toNum(p.price),
  power: toNum(p.power),
  area: toNum(p.area),
  backup: toNum(p.backup),
});

const wait = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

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

  const {
    loading = false,
    error = null,
    onAddToCart,
    onBuyNow,
  } = props;

  const {
    getItemQty,
    isWishlisted,
    addToCart,
    incrementQty,
    decrementQty,
    toggleWishlist,
    showToast,
  } = useShop();

  // Product data
  const source =
    "products" in props
      ? props.products
      : DUMMY_PRODUCTS;

  const products = (Array.isArray(source) ? source : [])
    .filter(Boolean)
    .map(clean);

  // Categories
  const categories = props.categories?.length
    ? props.categories
    : CATEGORIES;

  // States
  const [open, setOpen] = useState({});
  const [cat, setCat] = useState("");
  const [sub, setSub] = useState("");
  const [range, setRange] = useState(MAX);
  const [more, setMore] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const [buyStatus, setBuyStatus] = useState({});

  const locks = useRef(new Set());

  // Category selection
  const choose = (category, subCategory = "") => {
    setCat(category);
    setSub(subCategory);

    setOpen((current) => ({
      ...current,
      [category]: true,
    }));
  };

  // Reset filters
  const reset = () => {
    setCat("");
    setSub("");
    setRange(MAX);
    setQuery("");
    setSort("");
    setOpen({});
  };

  // Navigate to separate product detail page
  const view = (product) => {
    const slug =
      product.raw?.slug ||
      slugifyProduct(product.name);

    navigate(`/product/${slug}`);
  };

  // Add to cart
  const handleAdd = (product) => {
    addToCart(product, 1);
    onAddToCart?.(product.raw);
  };

  // Buy now
  const handleBuy = async (product) => {
    const key = product.id;

    if (locks.current.has(key)) return;

    locks.current.add(key);

    setBuyStatus((current) => ({
      ...current,
      [key]: "busy",
    }));

    try {
      if (getItemQty(product.id) === 0) {
        addToCart(product, 1);
      }

      if (onBuyNow) {
        await Promise.all([
          onBuyNow(product.raw),
          wait(350),
        ]);

        setBuyStatus((current) => ({
          ...current,
          [key]: "done",
        }));

        await wait(600);
      } else {
        navigate("/cart");
      }
    } catch (err) {
      console.error("Buy Now Error:", err);

      showToast(
        "Could not start checkout. Please try again.",
        "info"
      );
    } finally {
      setBuyStatus((current) => ({
        ...current,
        [key]: "idle",
      }));

      locks.current.delete(key);
    }
  };

  // Product filtering
  const list = products.filter((product) => {
    const categoryMatch =
      !cat || same(product.category, cat);

    const subCategoryMatch =
      !sub || same(product.subCategory, sub);

    const sliderMatch = SLIDERS.every(
      ({ key }) =>
        range[key] >= MAX[key] ||
        product[key] <= range[key]
    );

    const searchMatch = product.name
      .toLowerCase()
      .includes(query.trim().toLowerCase());

    return (
      categoryMatch &&
      subCategoryMatch &&
      sliderMatch &&
      searchMatch
    );
  });

  // Sorting
  if (sort === "low") {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    list.sort((a, b) => b.price - a.price);
  }

  // Wishlist
  const heart = (product) => {
    const liked = isWishlisted(product.id);

    return (
      <button
        type="button"
        className={`pm-heart${liked ? " is-liked" : ""}`}
        aria-pressed={liked}
        aria-label={
          `${liked ? "Remove from wishlist" : "Add to wishlist"} ${product.name}`
        }
        onClick={(event) => {
          event.stopPropagation();
          toggleWishlist(product);
        }}
      >
        {liked ? "♥" : "♡"}
      </button>
    );
  };

  // Cart and purchase actions
  const actions = (product) => {
    const qty = getItemQty(product.id);

    const bState =
      buyStatus[product.id] ?? "idle";

    return (
      <div
        className="pm-actions"
        onClick={(event) => event.stopPropagation()}
      >
        {qty > 0 ? (
          <div
            className="pm-counter"
            role="group"
            aria-label={`Quantity for ${product.name}`}
          >
            <button
              type="button"
              className="pm-counter-btn"
              onClick={() =>
                decrementQty(product.id)
              }
              aria-label={`Decrease quantity of ${product.name}`}
            >
              −
            </button>

            <span
              className="pm-counter-val"
              aria-live="polite"
            >
              {qty}
            </span>

            <button
              type="button"
              className="pm-counter-btn"
              onClick={() =>
                incrementQty(product.id)
              }
              aria-label={`Increase quantity of ${product.name}`}
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="pm-btn"
            onClick={() => handleAdd(product)}
          >
            Add to Cart
          </button>
        )}

        <button
          type="button"
          disabled={bState !== "idle"}
          aria-live="polite"
          className={`pm-btn pm-btn-solid is-${bState}`}
          onClick={() => handleBuy(product)}
        >
          {bState === "busy" && (
            <span className="pm-spin" />
          )}

          {bState === "busy"
            ? "Please wait…"
            : bState === "done"
              ? "✓ Done"
              : "Buy Now"}
        </button>
      </div>
    );
  };

  // Main product listing
  return (
    <section className="pm">

      {/* CATEGORY PANEL */}
      <div className="pm-panel">

        <p className="pm-eyebrow">
          Browse Collection
        </p>

        <h2>All Categories</h2>

        <div className="pm-cats">
          {categories.map(({ name, subs = [] }) => (
            <div key={name}>

              <div className="pm-cat">

                <button
                  type="button"
                  className={`pm-cat-name${
                    cat === name ? " is-active" : ""
                  }`}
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
                        className={
                          sub === subName
                            ? "is-active"
                            : ""
                        }
                        onClick={() =>
                          choose(name, subName)
                        }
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

        {/* FILTER HEADER */}
        <div className="pm-refine">

          <div>
            <p className="pm-eyebrow">
              Customize Results
            </p>

            <h2>Refine Your Search</h2>
          </div>

          <button
            type="button"
            className="pm-btn"
            onClick={reset}
          >
            ↺ Reset
          </button>

        </div>

        {/* FILTER SLIDERS */}
        <div className="pm-sliders">

          {SLIDERS.map((slider) => (
            <label key={slider.key}>

              <span className="pm-row">
                <span>{slider.label}</span>

                <b>
                  {slider.show(range[slider.key])}
                </b>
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
                  setRange((current) => ({
                    ...current,
                    [slider.key]: Number(
                      event.target.value
                    ),
                  }))
                }
              />

              <span className="pm-row">
                <span>
                  {slider.show(slider.min)}
                </span>

                <span>
                  {slider.show(slider.max)}
                </span>
              </span>

            </label>
          ))}

        </div>

        {/* MORE FILTERS */}
        <button
          type="button"
          className="pm-more"
          aria-expanded={more}
          onClick={() =>
            setMore((current) => !current)
          }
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
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />

            <select
              aria-label="Sort by price"
              value={sort}
              onChange={(event) =>
                setSort(event.target.value)
              }
            >
              <option value="">
                Default order
              </option>

              <option value="low">
                Price: low to high
              </option>

              <option value="high">
                Price: high to low
              </option>
            </select>

          </div>
        )}

      </div>

      {/* PRODUCT RESULT HEADER */}
      <div className="pm-row pm-result">
        <h3>
          {sub || cat || "All Products"} ({list.length})
        </h3>
      </div>

      {/* LOADING */}
      {loading ? (
        <p className="pm-empty">
          Loading products…
        </p>

      ) : error ? (

        /* ERROR */
        <p className="pm-empty">
          Could not load products. Please refresh.
        </p>

      ) : list.length === 0 ? (

        /* EMPTY PRODUCTS */
        <div className="pm-empty">

          <p>
            No products match these filters.
          </p>

          <button
            type="button"
            className="pm-btn"
            onClick={reset}
          >
            Reset filters
          </button>

        </div>

      ) : (

        /* PRODUCT GRID */
        <div className="pm-grid">

          {list.map((product, index) => (
            <Reveal
              key={product.id}
              delay={(index % 4) * 70}
            >

              <article
                className="pm-card"
                role="button"
                tabIndex={0}
                aria-label={`View ${product.name} details`}
                onClick={() => view(product)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();
                    view(product);
                  }
                }}
              >

                {/* WISHLIST */}
                {heart(product)}

                {/* PRODUCT IMAGE AND NAME */}
                <div className="pm-open">

                  <Photo
                    src={product.image}
                    alt={product.name}
                  />

                  <strong>
                    {product.name}
                  </strong>

                </div>

                {/* DESCRIPTION */}
                <p>
                  {product.description}
                </p>

                {/* PRICE */}
                <p className="pm-price">
                  {rupee(product.price)}
                </p>

                {/* CART AND BUY BUTTONS */}
                {actions(product)}

              </article>

            </Reveal>
          ))}

        </div>
      )}

    </section>
  );
}
