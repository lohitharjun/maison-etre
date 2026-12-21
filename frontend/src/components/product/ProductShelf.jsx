import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Container from "../layout/Container.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import ProductCard from "./ProductCard.jsx";

// layout="grid"   -> static responsive grid
// layout="scroll" -> horizontal snap carousel with arrow buttons
export default function ProductShelf({ id, title, linkLabel, href, products, layout = "grid", className = "" }) {
  const track = useRef(null);
  const scrollBy = (dir) => {
    const el = track.current;
    el?.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <Container as="section" id={id} className={`py-16 md:py-24 ${className}`}>
      <SectionHeading title={title} linkLabel={linkLabel} href={href} />

      {layout === "grid" ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <>
          <div ref={track} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:-mx-10 md:gap-6 md:px-10">
            {products.map((p) => (
              <div key={p.id} className="w-[68%] shrink-0 snap-start sm:w-[38%] lg:w-[23.5%]">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
          <div className="mt-8 hidden justify-end gap-2 md:flex">
            <button onClick={() => scrollBy(-1)} aria-label="Previous" className="border border-ink p-3 transition-colors hover:bg-ink hover:text-ivory"><ChevronLeft size={18} strokeWidth={1.5} /></button>
            <button onClick={() => scrollBy(1)} aria-label="Next" className="border border-ink p-3 transition-colors hover:bg-ink hover:text-ivory"><ChevronRight size={18} strokeWidth={1.5} /></button>
          </div>
        </>
      )}
    </Container>
  );
}
