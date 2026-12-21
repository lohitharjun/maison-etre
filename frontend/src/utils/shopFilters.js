import { priceRanges, sizeOrder } from "../data/shopConfig.js";

// Pure functions: no React, easy to test and to reuse when filtering moves to the API.

export function applyFilters(products, f, omit) {
  const q = f.q.trim().toLowerCase();
  const range = priceRanges.find((r) => r.id === f.price) ?? priceRanges[0];

  return products.filter((p) => {
    if (omit !== "category" && f.category !== "all" && p.category !== f.category) return false;
    if (q) {
      const haystack = `${p.name} ${p.category} ${p.colors.map((c) => c.name).join(" ")}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (p.price < range.min || p.price > range.max) return false;
    if (f.sizes.length && !f.sizes.some((s) => p.sizes.includes(s))) return false;
    if (f.colors.length && !f.colors.some((c) => p.colors.some((pc) => pc.name === c))) return false;
    return true;
  });
}

const sorters = {
  featured: (a, b) => a.id - b.id,
  newest: (a, b) => new Date(b.addedAt) - new Date(a.addedAt),
  popular: (a, b) => b.sold - a.sold,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
};

export const sortProducts = (list, sort) => [...list].sort(sorters[sort] ?? sorters.featured);

export function uniqueSizes(products) {
  const set = new Set(products.flatMap((p) => p.sizes));
  return [...set].sort((a, b) => {
    const ia = sizeOrder.indexOf(a), ib = sizeOrder.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

export function uniqueColors(products) {
  const map = new Map();
  products.forEach((p) => p.colors.forEach((c) => map.set(c.name, c)));
  return [...map.values()];
}
