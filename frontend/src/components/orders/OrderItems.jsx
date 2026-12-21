import SmartImage from "../ui/SmartImage.jsx";
import { formatMoney } from "../../utils/format.js";

export default function OrderItems({ items }) {
  return (
    <ul className="border-t border-line">
      {items.map((i) => (
        <li key={i.id} className="flex gap-5 border-b border-line py-5">
          <SmartImage src={i.image} alt={i.name} className="aspect-[3/4] w-20 shrink-0 bg-sand" />
          <div className="flex flex-1 items-start justify-between gap-4 text-sm">
            <div>
              <p className="font-display text-2xl font-light leading-tight">{i.name}</p>
              <p className="mt-1 text-stone">{i.color}, size {i.size}</p>
              <p className="mt-1 text-stone">{i.quantity} × {formatMoney(i.unitPrice)}</p>
            </div>
            <p>{formatMoney(i.lineTotal)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
