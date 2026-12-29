import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { FaPhoneAlt, FaWhatsapp, FaEnvelope, FaFacebookF, FaInstagram, FaHeart, FaShoppingCart, FaTimes } from "react-icons/fa";
import "./Topbar.css";

const HIDE_AT = 80;
const SHOW_AT = 10;
const CART_KEY = "solarex_cart";
const LIKES_KEY = "solarex_likes";

const contacts = [
  { label: "Call us", text: "+91 84569 04181", href: "tel:+918456904181", icon: <FaPhoneAlt />, modifier: "phone" },
  { label: "WhatsApp us", text: "WhatsApp", href: "https://wa.me/918456904181", icon: <FaWhatsapp />, modifier: "whatsapp" },
  { label: "Email us", text: "solarexgoldensparxenergy@gmail.com", href: "mailto:solarexgoldensparxenergy@gmail.com", icon: <FaEnvelope />, modifier: "mail" },
];

const socials = [
  { name: "Facebook", href: "https://www.facebook.com/soalrexgreenenergy", icon: <FaFacebookF /> },
  { name: "Instagram", href: "https://www.instagram.com/solarex_goldensparx?cnvx=czg4ZjhhcHEyb2U=", icon: <FaInstagram /> },
];

const readList = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
  } catch {
    return [];
  }
};
const saveList = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (error) {
    console.error("Unable to save:", error);
  }
};
const qty = (item) => Math.max(0, Number(item.quantity ?? item.qty ?? 1) || 0);
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

const Topbar = () => {
  const [hidden, setHidden] = useState(false);
  const [cart, setCart] = useState(() => readList(CART_KEY));
  const [likes, setLikes] = useState(() => readList(LIKES_KEY));
  const [panel, setPanel] = useState(null);

  const addItem = useCallback((product) => {
    const list = readList(CART_KEY);
    const next = list.some((i) => i.id === product.id)
      ? list.map((i) => (i.id === product.id ? { ...i, quantity: qty(i) + 1 } : i))
      : [...list, { ...product, quantity: 1 }];
    saveList(CART_KEY, next);
    setCart(next);
  }, []);

  const changeQty = (id, step) => {
    const next = readList(CART_KEY)
      .map((i) => (i.id === id ? { ...i, quantity: qty(i) + step } : i))
      .filter((i) => qty(i) > 0);
    saveList(CART_KEY, next);
    setCart(next);
  };

  const toggleLike = useCallback((product) => {
    const list = readList(LIKES_KEY);
    const next = list.some((i) => i.id === product.id)
      ? list.filter((i) => i.id !== product.id)
      : [...list, product];
    saveList(LIKES_KEY, next);
    setLikes(next);
    window.dispatchEvent(new Event("solarex-likes-updated"));
  }, []);

  useEffect(() => {
    const sync = () => {
      setCart(readList(CART_KEY));
      setLikes(readList(LIKES_KEY));
    };
    const events = [
      ["solarex:add-cart", (e) => addItem(e.detail)],
      ["solarex:toggle-like", (e) => toggleLike(e.detail)],
      ["solarex-cart-updated", sync],
      ["storage", sync],
      ["keydown", (e) => e.key === "Escape" && setPanel(null)],
    ];
    events.forEach(([name, fn]) => window.addEventListener(name, fn));
    return () => events.forEach(([name, fn]) => window.removeEventListener(name, fn));
  }, [addItem, toggleLike]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden((prev) => (y > HIDE_AT ? true : y < SHOW_AT ? false : prev));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!panel) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [panel]);

  const cartCount = cart.reduce((sum, i) => sum + qty(i), 0);
  const total = cart.reduce((sum, i) => sum + Number(i.price || 0) * qty(i), 0);
  const isCart = panel === "cart";
  const items = isCart ? cart : likes;

  const shopButton = (name, label, icon, count) => (
    <button type="button" className="Topbar__shop" onClick={() => setPanel(name)} aria-label={`${label}, ${count} items`} title={label}>
      {icon}
      <span key={count} className="Topbar__badge">{count > 99 ? "99+" : count}</span>
    </button>
  );

  return (
    <div className={`Topbar ${hidden ? "Topbar--hidden" : ""}`} aria-hidden={hidden}>
      <div className="Topbar__wrapper">
        <div className="Topbar__container">
          <ul className="Topbar__contacts">
            {contacts.map((c) => (
              <li key={c.modifier} className={`Topbar__contact Topbar__contact--${c.modifier}`}>
                <a
                  href={c.href}
                  className="Topbar__contact-link"
                  aria-label={`${c.label}: ${c.text}`}
                  {...(c.modifier === "whatsapp" && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <span className="Topbar__contact-icon">{c.icon}</span>
                  <span className="Topbar__contact-text">{c.text}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="Topbar__actions">
            <ul className="Topbar__socials" aria-label="Social media">
              {socials.map((s) => (
                <li key={s.name} className="Topbar__social">
                  <a href={s.href} className="Topbar__social-link" target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name}>
                    {s.icon}
                  </a>
                </li>
              ))}
            </ul>
            {shopButton("likes", "Liked products", <FaHeart />, likes.length)}
            {shopButton("cart", "Cart", <FaShoppingCart />, cartCount)}
          </div>
        </div>
      </div>

      {panel &&
        createPortal(
          <div className="Shop__overlay" onClick={() => setPanel(null)}>
            <aside className="Shop__drawer" role="dialog" aria-label={isCart ? "Cart" : "Liked products"} onClick={(e) => e.stopPropagation()}>
              <header>
                <h2>{isCart ? "Your Cart" : "Liked Products"}</h2>
                <button type="button" aria-label="Close" onClick={() => setPanel(null)}><FaTimes /></button>
              </header>
              <div className="Shop__list">
                {!items.length && <p>{isCart ? "Your cart is empty." : "Tap a heart to save a product."}</p>}
                {items.map((i) => (
                  <div className="Shop__item" key={i.id}>
                    {i.image ? <img src={i.image} alt="" /> : <span />}
                    <div>
                      <strong>{i.name}</strong>
                      <p>{money(i.price)}</p>
                      <div className="Shop__actions">
                        {isCart ? (
                          <>
                            <button type="button" aria-label="Decrease" onClick={() => changeQty(i.id, -1)}>−</button>
                            <span>{qty(i)}</span>
                            <button type="button" aria-label="Increase" onClick={() => changeQty(i.id, 1)}>+</button>
                            <button type="button" onClick={() => changeQty(i.id, -qty(i))}>Remove</button>
                          </>
                        ) : (
                          <>
                            <button type="button" onClick={() => addItem(i)}>Add to Cart</button>
                            <button type="button" onClick={() => toggleLike(i)}>Remove</button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {isCart && cart.length > 0 && (
                <footer><span>Total</span><strong>{money(total)}</strong></footer>
              )}
            </aside>
          </div>,
          document.body
        )}
    </div>
  );
};

export default Topbar;