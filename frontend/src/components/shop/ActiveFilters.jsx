import { X } from "lucide-react";
import { categories, priceRanges } from "../../data/shopConfig.js";

export default function ActiveFilters({ filters, update, toggle, clearAll }) {
  const chips = [];
  if (filters.q) chips.push({ key: "q", label: `"${filters.q}"`, remove: () => update({ q: "" }) });
  if (filters.category !== "all")
    chips.push({ key: "cat", label: categories.find((c) => c.id === filters.category)?.label, remove: () => update({ category: "all" }) });
  if (filters.price !== "any")
    chips.push({ key: "price", label: priceRanges.find((r) => r.id === filters.price)?.label, remove: () => update({ price: "any" }) });
  filters.sizes.forEach((s) => chips.push({ key: `s-${s}`, label: `Size ${s}`, remove: () => toggle("sizes", s) }));
  filters.colors.forEach((c) => chips.push({ key: `c-${c}`, label: c, remove: () => toggle("colors", c) }));

  if (!chips.length) return null;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button key={c.key} onClick={c.remove} className="flex items-center gap-2 bg-sand px-3 py-1.5 text-xs transition-colors hover:bg-taupe" aria-label={`Remove filter ${c.label}`}>
          {c.label}
          <X size={12} strokeWidth={1.5} />
        </button>
      ))}
      <button onClick={clearAll} className="ml-2 text-xs underline underline-offset-4">Clear all</button>
    </div>
  );
}
