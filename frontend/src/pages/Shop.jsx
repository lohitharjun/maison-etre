import { useEffect, useState } from "react";
import Container from "../components/layout/Container.jsx";
import ProductCard from "../components/product/ProductCard.jsx";
import ShopToolbar from "../components/shop/ShopToolbar.jsx";
import FilterPanel from "../components/shop/FilterPanel.jsx";
import ActiveFilters from "../components/shop/ActiveFilters.jsx";
import MobileFilterDrawer from "../components/shop/MobileFilterDrawer.jsx";
import Button from "../components/ui/Button.jsx";
import useShopFilters from "../hooks/useShopFilters.js";
import useAsync from "../hooks/useAsync.js";
import { fetchAllProducts } from "../lib/catalog.js";
import { categories, PAGE_SIZE } from "../data/shopConfig.js";

const NONE = [];

export default function Shop() {
  const { data: products, loading, error } = useAsync(fetchAllProducts, []);
  const shop = useShopFilters(products ?? NONE);
  const { filters, update, toggle, clearAll, results, counts, sizes, colors, hasActive, queryKey } = shop;
  const [drawer, setDrawer] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Start from the first page again whenever the filters change.
  useEffect(() => setVisible(PAGE_SIZE), [queryKey]);

  const title = categories.find((c) => c.id === filters.category)?.label ?? "All pieces";
  const activeCount = (filters.category !== "all") + (filters.price !== "any") + filters.sizes.length + filters.colors.length;
  const panelProps = { filters, counts, sizes, colors, update, toggle };

  return (
    <main>
      <Container className="pb-8 pt-10 md:pb-10 md:pt-16">
        <h1 className="font-display text-6xl font-light leading-none md:text-8xl">{title}</h1>
        <p className="mt-5 max-w-md leading-relaxed text-stone">
          Considered pieces in black, ivory and sand. Filter by size, colour and price.
        </p>
      </Container>

      <Container className="pb-20 md:pb-28">
        <ShopToolbar
          query={filters.q}
          onQuery={(q) => update({ q })}
          sort={filters.sort}
          onSort={(sort) => update({ sort })}
          onOpenFilters={() => setDrawer(true)}
          activeCount={activeCount}
        />

        <div className="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
              <FilterPanel idPrefix="d" {...panelProps} />
            </div>
          </aside>

          <section aria-live="polite">
            <p className="mb-6 text-sm text-stone">{loading ? "" : `${results.length} ${results.length === 1 ? "piece" : "pieces"}`}</p>
            <ActiveFilters filters={filters} update={update} toggle={toggle} clearAll={clearAll} />

            {loading ? (
              <p role="status" className="py-20 text-center text-stone">Loading pieces</p>
            ) : error ? (
              <p role="alert" className="border border-line px-6 py-20 text-center text-[#9b4a3c]">We couldn't load the shop right now. Please try again in a moment.</p>
            ) : results.length === 0 ? (
              <div className="border border-line px-6 py-20 text-center">
                <h2 className="font-display text-4xl font-light">No pieces match</h2>
                <p className="mx-auto mt-3 max-w-sm text-stone">Remove a filter or try a different search term.</p>
                <Button as="button" variant="outline" onClick={clearAll} className="mt-8">Clear all filters</Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-12">
                  {results.slice(0, visible).map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
                {visible < results.length && (
                  <div className="mt-14 text-center">
                    <Button as="button" variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                      Show more
                    </Button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </Container>

      <MobileFilterDrawer
        open={drawer}
        onClose={() => setDrawer(false)}
        resultCount={results.length}
        hasActive={hasActive}
        onClear={clearAll}
        {...panelProps}
      />
    </main>
  );
}
