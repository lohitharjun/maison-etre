import { Search, SlidersHorizontal, X } from "lucide-react";
import { sortOptions } from "../../data/shopConfig.js";

export default function ShopToolbar({ query, onQuery, sort, onSort, onOpenFilters, activeCount }) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-y border-line py-4 md:flex-row md:items-center md:justify-between">
      <div className="relative md:w-full md:max-w-md">
        <label htmlFor="shop-search" className="sr-only">Search products</label>
        <Search size={18} strokeWidth={1.5} className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-stone" />
        <input
          id="shop-search"
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search by name, colour or category"
          className="w-full bg-transparent py-2 pl-8 pr-8 text-base placeholder:text-stone focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button onClick={() => onQuery("")} aria-label="Clear search" className="absolute right-0 top-1/2 -translate-y-1/2 p-1">
            <X size={16} strokeWidth={1.5} />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 md:justify-end">
        <button onClick={onOpenFilters} className="flex items-center gap-2 border border-ink px-4 py-2.5 text-sm lg:hidden">
          <SlidersHorizontal size={16} strokeWidth={1.5} />
          Filters{activeCount > 0 && ` (${activeCount})`}
        </button>
        <div className="flex items-center gap-3 text-sm">
          <label htmlFor="shop-sort" className="text-stone">Sort by</label>
          <select
            id="shop-sort"
            value={sort}
            onChange={(e) => onSort(e.target.value)}
            className="cursor-pointer border-b border-ink bg-transparent py-1.5 pr-2 text-base focus:outline-none md:text-sm"
          >
            {sortOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}
