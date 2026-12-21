import SmartImage from "../ui/SmartImage.jsx";
import SmartLink from "../ui/SmartLink.jsx";
import { currency } from "../../data/content.js";

export default function ProductCard({ product }) {
  const href = `/product/${product.slug}`;
  return (
    <article className="group">
      <div className="relative overflow-hidden bg-sand">
        <SmartLink href={href} aria-label={product.name}>
          <SmartImage
            src={product.image}
            alt={product.name}
            className="aspect-[3/4] w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </SmartLink>
        {product.tag && (
          <span className="absolute left-3 top-3 bg-ivory px-2.5 py-1 text-xs">{product.tag}</span>
        )}
        <SmartLink
          href={href}
          className="absolute inset-x-0 bottom-0 translate-y-full bg-ink py-3.5 text-center text-sm text-ivory transition-transform duration-300 hover:bg-taupe hover:text-ink focus-visible:translate-y-0 group-hover:translate-y-0 [@media(hover:none)]:translate-y-0"
        >
          Choose options
        </SmartLink>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4 text-sm">
        <div>
          <h3>{product.name}</h3>
          <p className="mt-1 text-stone">{product.category}</p>
        </div>
        <p>{currency}{product.price}</p>
      </div>
      {product.colors?.length > 0 && (
        <ul className="mt-3 flex gap-1.5" aria-label="Available colours">
          {product.colors.map((c) => (
            <li key={c.name} title={c.name} className="h-3.5 w-3.5 rounded-full border border-line" style={{ background: c.hex }} />
          ))}
        </ul>
      )}
    </article>
  );
}
