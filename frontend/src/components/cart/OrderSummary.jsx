import { Link } from "react-router-dom";
import Button from "../ui/Button.jsx";
import { formatMoney } from "../../utils/format.js";
import { FREE_SHIPPING_THRESHOLD } from "../../data/cartConfig.js";

// Used on the bag page and at checkout. `children` replaces the default checkout button.
export default function OrderSummary({ subtotal, shipping, total, count, children, sticky = true }) {
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const row = "flex items-center justify-between";
  return (
    <aside className={`bg-sand p-6 md:p-8 ${sticky ? "lg:sticky lg:top-28" : ""}`}>
      <h2 className="font-display text-3xl font-light">Order summary</h2>
      <dl className="mt-6 space-y-4 text-sm">
        <div className={row}><dt>Subtotal ({count} {count === 1 ? "item" : "items"})</dt><dd>{formatMoney(subtotal)}</dd></div>
        <div className={row}><dt>Shipping</dt><dd>{shipping === 0 ? "Free" : formatMoney(shipping)}</dd></div>
        <div className={`${row} border-t border-ink/20 pt-4 text-base font-medium`}><dt>Total</dt><dd>{formatMoney(total)}</dd></div>
      </dl>
      <p className="mt-3 text-xs text-stone">
        {subtotal > 0 && remaining > 0 ? `Add ${formatMoney(remaining)} more for free shipping. ` : ""}Prices and stock are confirmed when you place the order.
      </p>
      {children ?? (
        <>
          <Button href="/checkout" className="mt-8 w-full">Proceed to checkout</Button>
          <Link to="/shop" className="mt-4 block text-center text-sm underline underline-offset-4">Continue shopping</Link>
        </>
      )}
    </aside>
  );
}
