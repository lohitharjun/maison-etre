import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "../components/layout/Container.jsx";
import Button from "../components/ui/Button.jsx";
import OrderSummary from "../components/cart/OrderSummary.jsx";
import AddressForm from "../components/checkout/AddressForm.jsx";
import AddressBlock from "../components/orders/AddressBlock.jsx";
import { PageLoader } from "../components/auth/ProtectedRoute.jsx";
import { useCart } from "../context/CartContext.jsx";
import useAsync from "../hooks/useAsync.js";
import { api } from "../lib/api.js";
import { formatMoney } from "../utils/format.js";

export default function Checkout() {
  const navigate = useNavigate();
  const { items, count, subtotal, shipping, total, loading: cartLoading, error: cartError, refresh } = useCart();
  const { data: addresses, loading: addressesLoading, reload } = useAsync(async () => (await api("/addresses")).data, []);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!addresses) return;
    if (!addresses.length) setShowForm(true);
    setSelected((current) => current ?? (addresses.find((a) => a.isDefault) ?? addresses[0])?.id ?? null);
  }, [addresses]);

  if (cartLoading || addressesLoading) return <PageLoader />;

  if (items.length === 0 && cartError) {
    return (
      <main><Container className="py-32 text-center">
        <h1 className="font-display text-5xl font-light">We couldn't load your bag</h1>
        <p role="alert" className="mt-4 text-stone">{cartError}</p>
        <Button as="button" onClick={refresh} className="mt-10">Try again</Button>
      </Container></main>
    );
  }
  if (items.length === 0) {
    return (
      <main>
        <Container className="py-32 text-center">
          <h1 className="font-display text-5xl font-light">Your bag is empty</h1>
          <Button href="/shop" className="mt-10">Shop all pieces</Button>
        </Container>
      </main>
    );
  }

  const chosen = addresses?.find((a) => a.id === selected);
  const unavailable = items.some((i) => !i.available);
  const canPlace = Boolean(chosen?.phone) && !unavailable && !busy;

  const place = async () => {
    setBusy(true);
    setError("");
    try {
      // Only the address and payment method are sent. Prices and stock are re-checked by the server.
      const res = await api("/orders", { method: "POST", body: { addressId: selected, paymentMethod: "cod" } });
      await refresh();
      navigate(`/orders/${res.data.id}`, { replace: true, state: { placed: true } });
    } catch (err) {
      setError(err.message);
      refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <main>
      <Container className="pb-20 pt-10 md:pb-28 md:pt-16">
        <h1 className="font-display text-6xl font-light leading-none md:text-8xl">Checkout</h1>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-14 lg:col-span-7">
            <section aria-labelledby="delivery-heading">
              <h2 id="delivery-heading" className="font-display text-3xl font-light">Delivery address</h2>
              {addresses?.length > 0 && (
                <ul className="mt-6 space-y-3">
                  {addresses.map((a) => (
                    <li key={a.id}>
                      <label className={`flex cursor-pointer gap-4 border p-5 ${selected === a.id ? "border-ink" : "border-line"}`}>
                        <input type="radio" name="address" className="mt-1 accent-ink" checked={selected === a.id} onChange={() => setSelected(a.id)} />
                        <span><AddressBlock a={a} />{!a.phone && <span className="mt-2 block text-sm text-[#9b4a3c]">No phone number. Add a new address with one to use cash on delivery.</span>}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
              {showForm ? (
                <div className="mt-8">
                  <AddressForm makeDefault={!addresses?.length} onSaved={(a) => { setSelected(a.id); setShowForm(false); reload(); }} onCancel={addresses?.length ? () => setShowForm(false) : undefined} />
                </div>
              ) : (
                <Button as="button" variant="outline" className="mt-6" onClick={() => setShowForm(true)}>Add a new address</Button>
              )}
            </section>

            <section aria-labelledby="payment-heading">
              <h2 id="payment-heading" className="font-display text-3xl font-light">Payment</h2>
              <label className="mt-6 flex gap-4 border border-ink p-5">
                <input type="radio" name="payment" checked readOnly className="mt-1 accent-ink" />
                <span className="text-sm"><span className="block text-ink">Cash on delivery</span><span className="text-stone">Pay in cash when your order arrives. Online payments are coming soon.</span></span>
              </label>
            </section>
          </div>

          <div className="lg:col-span-5">
            <OrderSummary subtotal={subtotal} shipping={shipping} total={total} count={count}>
              <ul className="mt-6 space-y-2 border-t border-ink/20 pt-5 text-sm">
                {items.map((i) => <li key={i.key} className="flex justify-between gap-4"><span>{i.qty} × {i.name} <span className="text-stone">({i.color}, {i.size})</span></span><span>{formatMoney(i.price * i.qty)}</span></li>)}
              </ul>
              {unavailable && <p role="alert" className="mt-5 text-sm text-[#9b4a3c]">Some items are no longer available. <Link to="/cart" className="underline underline-offset-4">Review your bag</Link></p>}
              {error && <p role="alert" className="mt-5 text-sm text-[#9b4a3c]">{error} <Link to="/cart" className="underline underline-offset-4">Review your bag</Link></p>}
              <Button as="button" onClick={place} disabled={!canPlace} className="mt-6 w-full disabled:opacity-50">
                {busy ? "Placing order" : `Place order, pay ${formatMoney(total)} on delivery`}
              </Button>
              {!chosen && <p className="mt-3 text-xs text-stone">Choose or add a delivery address to continue.</p>}
            </OrderSummary>
          </div>
        </div>
      </Container>
    </main>
  );
}
