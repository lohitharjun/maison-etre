import { Link } from "react-router-dom";
import SmartImage from "../ui/SmartImage.jsx";
import QuantitySelector from "../ui/QuantitySelector.jsx";
import { formatMoney } from "../../utils/format.js";

export default function CartItem({ item, onQty, onRemove }) {
  const href = item.slug ? `/product/${item.slug}` : "/shop";
  return (
    <li className="grid grid-cols-[6.5rem_1fr] gap-5 border-b border-line py-6 sm:grid-cols-[8.5rem_1fr] sm:gap-8">
      <Link to={href} className="bg-sand">
        <SmartImage src={item.image} alt={item.name} className="aspect-[3/4] w-full" />
      </Link>
      <div className="flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-light leading-tight sm:text-3xl"><Link to={href}>{item.name}</Link></h3>
            <dl className="mt-2 space-y-0.5 text-sm text-stone">
              <div className="flex gap-2"><dt>Colour:</dt><dd>{item.color}</dd></div>
              <div className="flex gap-2"><dt>Size:</dt><dd>{item.size}</dd></div>
            </dl>
            {!item.available && <p role="alert" className="mt-2 text-sm text-[#9b4a3c]">Not available in this quantity. Lower it or remove it to check out.</p>}
          </div>
          <p className="text-sm">{formatMoney(item.price * item.qty)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <QuantitySelector value={item.qty} onChange={(q) => onQty(item.key, q)} />
          <div className="flex items-center gap-4 text-sm">
            {item.qty > 1 && <span className="text-stone">{formatMoney(item.price)} each</span>}
            <button onClick={() => onRemove(item.key)} className="underline underline-offset-4 transition-opacity hover:opacity-60" aria-label={`Remove ${item.name} from bag`}>Remove</button>
          </div>
        </div>
      </div>
    </li>
  );
}
