import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import "./ShopContext.css";

const CART_KEY = "solarex_cart";
const WISHLIST_KEY = "solarex_likes";

const ShopContext = createContext(null);

const readList = (key) => {
  try {
    const raw = JSON.parse(localStorage.getItem(key));
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.items) ? raw.items : [];
    return list.filter((item) => item && item.id !== undefined && item.id !== null);
  } catch {
    return [];
  }
};

const writeList = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (err) {
    console.error("Failed to save shop state:", err);
  }
};

const normalizeQty = (item) => Math.max(0, Number(item?.quantity ?? item?.qty ?? 1) || 0);

const normalizeProduct = (product) => ({
  id: product.id ?? product._id,
  name: String(product.name ?? "Solar Product"),
  price: Number(String(product.price ?? 0).replace(/[^\d.]/g, "")) || 0,
  image: product.image ?? product.images?.[0] ?? "",
  category: product.category ?? "",
  subCategory: product.subCategory ?? "",
});

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() =>
    readList(CART_KEY)
      .map((item) => ({ ...normalizeProduct(item), quantity: normalizeQty(item) }))
      .filter((item) => item.quantity > 0)
  );
  const [wishlist, setWishlist] = useState(() =>
    readList(WISHLIST_KEY).map((item) => normalizeProduct(item))
  );
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist cart & wishlist whenever they change
  useEffect(() => {
    writeList(CART_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeList(WISHLIST_KEY, wishlist);
  }, [wishlist]);

  // Keep synced across browser tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === CART_KEY) {
        setCart(
          readList(CART_KEY)
            .map((item) => ({ ...normalizeProduct(item), quantity: normalizeQty(item) }))
            .filter((item) => item.quantity > 0)
        );
      }
      if (e.key === WISHLIST_KEY) {
        setWishlist(readList(WISHLIST_KEY).map((item) => normalizeProduct(item)));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addToCart = useCallback(
    (product, amount = 1) => {
      const normalized = normalizeProduct(product);
      if (normalized.id === undefined || normalized.id === null) return;
      const delta = Math.max(1, Number(amount) || 1);

      setCart((prev) => {
        const exists = prev.find((item) => item.id === normalized.id);
        if (exists) {
          return prev.map((item) =>
            item.id === normalized.id
              ? { ...item, quantity: item.quantity + delta }
              : item
          );
        }
        return [...prev, { ...normalized, quantity: delta }];
      });
      showToast(`${normalized.name} added to cart`);
    },
    [showToast]
  );

  const updateQty = useCallback((id, nextQty) => {
    const qty = Math.max(0, Number(nextQty) || 0);
    setCart((prev) =>
      qty === 0
        ? prev.filter((item) => item.id !== id)
        : prev.map((item) => (item.id === id ? { ...item, quantity: qty } : item))
    );
  }, []);

  const incrementQty = useCallback((id) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }, []);

  const decrementQty = useCallback((id) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (id) => {
      setCart((prev) => {
        const target = prev.find((item) => item.id === id);
        if (target) showToast(`${target.name} removed from cart`, "info");
        return prev.filter((item) => item.id !== id);
      });
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    showToast("Cart cleared", "info");
  }, [showToast]);

  const toggleWishlist = useCallback(
    (product) => {
      const normalized = normalizeProduct(product);
      if (normalized.id === undefined || normalized.id === null) return;

      setWishlist((prev) => {
        const exists = prev.some((item) => item.id === normalized.id);
        if (exists) {
          showToast(`${normalized.name} removed from wishlist`, "info");
          return prev.filter((item) => item.id !== normalized.id);
        }
        showToast(`${normalized.name} saved to wishlist`);
        return [...prev, normalized];
      });
    },
    [showToast]
  );

  const removeFromWishlist = useCallback(
    (id) => {
      setWishlist((prev) => {
        const target = prev.find((item) => item.id === id);
        if (target) showToast(`${target.name} removed from wishlist`, "info");
        return prev.filter((item) => item.id !== id);
      });
    },
    [showToast]
  );

  const moveWishlistToCart = useCallback(
    (product) => {
      const normalized = normalizeProduct(product);
      addToCart(normalized, 1);
      setWishlist((prev) => prev.filter((item) => item.id !== normalized.id));
    },
    [addToCart]
  );

  const clearWishlist = useCallback(() => {
    setWishlist([]);
    showToast("Wishlist cleared", "info");
  }, [showToast]);

  const getItemQty = useCallback(
    (id) => cart.find((item) => item.id === id)?.quantity ?? 0,
    [cart]
  );

  const isWishlisted = useCallback(
    (id) => wishlist.some((item) => item.id === id),
    [wishlist]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );
  const wishlistCount = wishlist.length;
  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      cartCount,
      wishlistCount,
      cartTotal,
      getItemQty,
      isWishlisted,
      addToCart,
      updateQty,
      incrementQty,
      decrementQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      removeFromWishlist,
      moveWishlistToCart,
      clearWishlist,
      showToast,
    }),
    [
      cart,
      wishlist,
      cartCount,
      wishlistCount,
      cartTotal,
      getItemQty,
      isWishlisted,
      addToCart,
      updateQty,
      incrementQty,
      decrementQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      removeFromWishlist,
      moveWishlistToCart,
      clearWishlist,
      showToast,
    ]
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
      {toast && (
        <div
          key={toast.id}
          className={`sxd-toast sxd-toast--${toast.type}`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error("useShop must be used inside a ShopProvider");
  }
  return ctx;
}
