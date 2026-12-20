import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "../../data/cartConfig.js";

export default function QuantitySelector({ value, onChange, min = 1, max = MAX_QTY, className = "" }) {
  const btn = "p-3 transition-colors hover:bg-sand disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div role="group" aria-label="Quantity" className={`inline-flex items-center border border-line ${className}`}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)} className={btn}>
        <Minus size={14} strokeWidth={1.5} />
      </button>
      <span className="w-10 text-center text-sm" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className={btn}>
        <Plus size={14} strokeWidth={1.5} />
      </button>
    </div>
  );
}
