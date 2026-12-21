import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { cartKey, cartReducer } from "./cartReducer.js";
import { useAuth } from "./AuthContext.jsx";
import { api } from "../lib/api.js";
import { FLAT_SHIPPING, FREE_SHIPPING_THRESHOLD } from "../data/cartConfig.js";

const CartContext = createContext(null);
const STORAGE_KEY = "maison-etre-cart";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMPTY = { items: [], count: 0, subtotal: 0, shipping: 0, total: 0 };
const round2 = (n) => Math.round(n * 100) / 100;

function readGuest() {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

// Guests: the bag lives in this browser. Signed in: the bag lives in the database (GET/POST /cart),
// so it follows the customer across devices, and the server checks prices and stock.
// When a guest signs in, their local bag is merged into their saved one.
export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;

  const [guest, dispatch] = useReducer(cartReducer, [], readGuest);
  const [server, setServer] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const merge = useRef(null);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(guest)); } catch { /* storage unavailable */ }
  }, [guest]);

  useEffect(() => {
    if (authLoading) return;
    if (!userId) {
      merge.current = null;
      setServer(EMPTY);
      return;
    }
    // One merge per sign-in (a ref keeps React StrictMode's double effect from merging twice).
    if (merge.current?.userId !== userId) {
      const run = async () => {
        let cart = null;
        for (const line of readGuest().filter((l) => UUID.test(l.id))) {
          try {
            cart = (await api("/cart/items", { method: "POST", body: { productId: line.id, size: line.size, color: line.color, quantity: line.qty } })).data;
          } catch { /* that item is no longer available: skip it */ }
        }
        dispatch({ type: "clear" });
        return cart ?? (await api("/cart")).data;
      };
      merge.current = { userId, promise: run() };
    }
    let cancelled = false;
    setLoading(true);
    setError("");
    merge.current.promise
      .then((cart) => !cancelled && setServer(cart))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [userId, authLoading]);

  const call = useCallback(async (path, options) => {
    setError("");
    try {
      const res = await api(path, options);
      setServer(res.data);
    } catch (e) {
      setError(e.message);
      throw e;
    }
  }, []);

  const addItem = useCallback(
    async (product, { size, color, qty = 1 }) => {
      if (userId) return call("/cart/items", { method: "POST", body: { productId: product.id, size, color, quantity: qty } });
      dispatch({
        type: "add",
        item: { key: cartKey(product.id, size, color), id: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image, category: product.category, size, color, qty },
      });
    },
    [userId, call]
  );
  const setQty = useCallback(
    (key, qty) => (userId ? call(`/cart/items/${key}`, { method: "PATCH", body: { quantity: qty } }).catch(() => {}) : dispatch({ type: "setQty", key, qty })),
    [userId, call]
  );
  const removeItem = useCallback(
    (key) => (userId ? call(`/cart/items/${key}`, { method: "DELETE" }).catch(() => {}) : dispatch({ type: "remove", key })),
    [userId, call]
  );
  const refresh = useCallback(() => (userId ? call("/cart").catch(() => {}) : Promise.resolve()), [userId, call]);

  const view = useMemo(() => {
    if (userId) {
      return {
        items: server.items.map((i) => ({ key: i.id, productId: i.productId, slug: i.slug, name: i.name, image: i.image, size: i.size, color: i.color, qty: i.quantity, price: i.unitPrice, available: i.available })),
        count: server.count, subtotal: server.subtotal, shipping: server.shipping, total: server.total,
      };
    }
    const items = guest.map((i) => ({ key: i.key, productId: i.id, slug: i.slug, name: i.name, image: i.image, size: i.size, color: i.color, qty: i.qty, price: i.price, available: true }));
    const subtotal = round2(items.reduce((s, i) => s + i.price * i.qty, 0));
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
    return { items, count: items.reduce((n, i) => n + i.qty, 0), subtotal, shipping, total: round2(subtotal + shipping) };
  }, [userId, server, guest]);

  const value = useMemo(
    () => ({ ...view, loading, error, isServerCart: Boolean(userId), addItem, setQty, removeItem, refresh }),
    [view, loading, error, userId, addItem, setQty, removeItem, refresh]
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
