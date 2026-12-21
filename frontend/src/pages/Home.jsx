import Hero from "../sections/Hero.jsx";
import FeaturedCollections from "../sections/FeaturedCollections.jsx";
import ProductShelf from "../components/product/ProductShelf.jsx";
import PromoBanner from "../sections/PromoBanner.jsx";
import Newsletter from "../sections/Newsletter.jsx";
import useAsync from "../hooks/useAsync.js";
import { api } from "../lib/api.js";
import { collections, promo } from "../data/content.js";

export default function Home() {
  const { data } = useAsync(async () => {
    const [fresh, popular] = await Promise.all([api("/products?sort=newest&limit=4"), api("/products?sort=popular&limit=5")]);
    return { fresh: fresh.data, popular: popular.data };
  }, []);

  return (
    <main>
      <Hero
        title="Clothes made to be kept."
        text="Tailoring, knitwear and leather goods in black, ivory and sand. Fewer pieces, built to last."
        primary={{ label: "Shop women", href: "/shop?category=women" }}
        secondary={{ label: "Shop men", href: "/shop?category=men" }}
        image="/images/hero.jpg"
        alt="Model in a tailored black coat against a sand wall"
      />
      <FeaturedCollections collections={collections} />
      {data?.fresh.length > 0 && <ProductShelf id="new" title="New arrivals" linkLabel="View all" href="/shop?sort=newest" products={data.fresh} />}
      <PromoBanner {...promo} />
      {data?.popular.length > 0 && <ProductShelf id="best" title="Best sellers" linkLabel="View all" href="/shop?sort=popular" products={data.popular} layout="scroll" />}
      <Newsletter />
    </main>
  );
}
