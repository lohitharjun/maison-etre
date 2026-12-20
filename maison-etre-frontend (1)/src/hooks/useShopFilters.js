import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { categories, priceRanges, sortOptions } from "../data/shopConfig.js";
import { applyFilters, sortProducts, uniqueColors, uniqueSizes } from "../utils/shopFilters.js";

const list = (v) => (v ? v.split(",").filter(Boolean) : []);
const DEFAULTS = { category: "all", price: "any", sort: "featured" };

// Filter state lives in the URL (?category=women&sizes=M,L&sort=newest),
// so filtered views can be linked, shared and survive a refresh.
export default function useShopFilters(products) {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(() => {
    const category = params.get("category");
    const price = params.get("price");
    const sort = params.get("sort");
    return {
      q: params.get("q") ?? "",
      category: categories.some((c) => c.id === category) ? category : "all",
      price: priceRanges.some((r) => r.id === price) ? price : "any",
      sort: sortOptions.some((s) => s.id === sort) ? sort : "featured",
      sizes: list(params.get("sizes")),
      colors: list(params.get("colors")),
    };
  }, [params]);

  const update = useCallback(
    (patch) => {
      const next = new URLSearchParams(params);
      Object.entries(patch).forEach(([key, value]) => {
        const isEmpty =
          value == null || value === "" || (Array.isArray(value) && value.length === 0) || value === DEFAULTS[key];
        if (isEmpty) next.delete(key);
        else next.set(key, Array.isArray(value) ? value.join(",") : value);
      });
      setParams(next, { replace: true });
    },
    [params, setParams]
  );

  const toggle = (key, value) => {
    const current = filters[key];
    update({ [key]: current.includes(value) ? current.filter((x) => x !== value) : [...current, value] });
  };

  const clearAll = () => setParams({}, { replace: true });

  const derived = useMemo(() => {
    const results = sortProducts(applyFilters(products, filters), filters.sort);
    const withoutCategory = applyFilters(products, filters, "category");
    const counts = { all: withoutCategory.length };
    categories.forEach((c) => (counts[c.id] = withoutCategory.filter((p) => p.category === c.id).length));
    const inCategory = filters.category === "all" ? products : products.filter((p) => p.category === filters.category);
    return { results, counts, sizes: uniqueSizes(inCategory), colors: uniqueColors(products) };
  }, [products, filters]);

  const hasActive =
    filters.q || filters.category !== "all" || filters.price !== "any" || filters.sizes.length || filters.colors.length;

  return { filters, update, toggle, clearAll, hasActive: Boolean(hasActive), queryKey: params.toString(), ...derived };
}
