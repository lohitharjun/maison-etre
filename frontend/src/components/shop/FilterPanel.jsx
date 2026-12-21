import FilterGroup from "./FilterGroup.jsx";
import { categories, priceRanges } from "../../data/shopConfig.js";

function RadioList({ name, options, value, onChange, counts }) {
  return (
    <ul className="space-y-3 text-sm">
      {options.map((o) => (
        <li key={o.id}>
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="flex items-center gap-3">
              <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="accent-ink" />
              {o.label}
            </span>
            {counts && <span className="text-stone">{counts[o.id]}</span>}
          </label>
        </li>
      ))}
    </ul>
  );
}

// idPrefix keeps radio groups separate when the panel is rendered twice (sidebar + mobile drawer).
export default function FilterPanel({ idPrefix, filters, counts, sizes, colors, update, toggle }) {
  return (
    <div>
      <FilterGroup title="Category">
        <RadioList
          name={`${idPrefix}-category`}
          options={[{ id: "all", label: "All" }, ...categories]}
          value={filters.category}
          onChange={(v) => update({ category: v })}
          counts={counts}
        />
      </FilterGroup>

      <FilterGroup title="Price">
        <RadioList name={`${idPrefix}-price`} options={priceRanges} value={filters.price} onChange={(v) => update({ price: v })} />
      </FilterGroup>

      <FilterGroup title="Size">
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => {
            const on = filters.sizes.includes(s);
            return (
              <button
                key={s}
                aria-pressed={on}
                onClick={() => toggle("sizes", s)}
                className={`min-w-11 border px-3 py-2 text-sm transition-colors ${on ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink"}`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Colour">
        <div className="grid grid-cols-2 gap-x-3 gap-y-3">
          {colors.map((c) => {
            const on = filters.colors.includes(c.name);
            return (
              <button
                key={c.name}
                aria-pressed={on}
                onClick={() => toggle("colors", c.name)}
                className={`flex items-center gap-3 border px-3 py-2 text-left text-sm transition-colors ${on ? "border-ink" : "border-line hover:border-ink"}`}
              >
                <span className="h-4 w-4 shrink-0 rounded-full border border-line" style={{ background: c.hex }} />
                {c.name}
              </button>
            );
          })}
        </div>
      </FilterGroup>
    </div>
  );
}
