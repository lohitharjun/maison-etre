import { MAX_QTY } from "../data/cartConfig.js";

// Pure reducer: easy to test, and the same actions can later sync with the backend.
export const cartKey = (id, size, color) => `${id}|${size}|${color}`;
const clamp = (n) => Math.max(1, Math.min(MAX_QTY, n));

export function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const { item } = action;
      const existing = state.find((i) => i.key === item.key);
      if (existing) return state.map((i) => (i.key === item.key ? { ...i, qty: clamp(i.qty + item.qty) } : i));
      return [...state, { ...item, qty: clamp(item.qty) }];
    }
    case "setQty":
      return state.map((i) => (i.key === action.key ? { ...i, qty: clamp(action.qty) } : i));
    case "remove":
      return state.filter((i) => i.key !== action.key);
    case "clear":
      return [];
    default:
      return state;
  }
}

export const totals = (items) => ({
  count: items.reduce((n, i) => n + i.qty, 0),
  subtotal: items.reduce((n, i) => n + i.price * i.qty, 0),
});
