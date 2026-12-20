import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import Container from "../components/layout/Container.jsx";
import Button from "../components/ui/Button.jsx";
import StatusBadge from "../components/orders/StatusBadge.jsx";
import OrderTimeline from "../components/orders/OrderTimeline.jsx";
import OrderItems from "../components/orders/OrderItems.jsx";
import AddressBlock from "../components/orders/AddressBlock.jsx";
import { PAYMENT_LABEL } from "../components/orders/orderStatus.js";
import { PageLoader } from "../components/auth/ProtectedRoute.jsx";
import useAsync from "../hooks/useAsync.js";
import { api } from "../lib/api.js";
import { formatDateTime, formatMoney } from "../utils/format.js";

export default function OrderDetail() {
  const { id } = useParams();
  const placed = useLocation().state?.placed;
  const { data, error, loading, reload } = useAsync(async () => (await api(`/orders/${id}`)).data, [id]);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  if (loading && !data) return <PageLoader />;
  if (error || !data) {
    return (
      <main><Container className="py-32 text-center">
        <h1 className="font-display text-5xl font-light">Order not found</h1>
        <Button href="/orders" className="mt-10">Your orders</Button>
      </Container></main>
    );
  }
  const o = data;

  const cancel = async () => {
    setBusy(true);
    setActionError("");
    try {
      await api(`/orders/${o.id}/cancel`, { method: "POST" });
      setConfirming(false);
      reload();
    } catch (err) {
      setActionError(err.message);
      reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <main>
      <Container className="pb-20 pt-10 md:pb-28 md:pt-16">
        {placed && (
          <p role="status" className="mb-10 bg-sand px-6 py-5">Thank you. Your order is placed. Pay {formatMoney(o.total)} in cash when it arrives.</p>
        )}
        <Link to="/orders" className="text-sm text-stone underline underline-offset-4">All orders</Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-6xl font-light leading-none md:text-7xl">Order #{o.orderNumber}</h1>
          <StatusBadge status={o.status} />
        </div>
        <p className="mt-3 text-sm text-stone">Placed {formatDateTime(o.createdAt)}</p>

        <div className="mt-10"><OrderTimeline status={o.status} /></div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7"><OrderItems items={o.items} /></div>
          <div className="space-y-10 lg:col-span-5">
            <section>
              <h2 className="mb-3 font-display text-3xl font-light">Delivery</h2>
              <AddressBlock a={o.shippingAddress} />
            </section>
            <section>
              <h2 className="mb-3 font-display text-3xl font-light">Payment</h2>
              <p className="text-sm text-stone">{PAYMENT_LABEL[o.paymentMethod] ?? o.paymentMethod}: {o.paymentStatus === "paid" ? "paid" : "to be paid on delivery"}</p>
              <dl className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(o.subtotal)}</dd></div>
                <div className="flex justify-between"><dt>Shipping</dt><dd>{o.shippingCost === 0 ? "Free" : formatMoney(o.shippingCost)}</dd></div>
                <div className="flex justify-between border-t border-line pt-3 font-medium"><dt>Total</dt><dd>{formatMoney(o.total)}</dd></div>
              </dl>
            </section>
            {o.status === "pending" && (
              <section>
                {!confirming ? (
                  <Button as="button" variant="outline" onClick={() => setConfirming(true)}>Cancel order</Button>
                ) : (
                  <div>
                    <p className="mb-4 text-sm">Cancel this order? This can't be undone.</p>
                    <div className="flex gap-3">
                      <Button as="button" onClick={cancel} disabled={busy}>{busy ? "Cancelling" : "Yes, cancel"}</Button>
                      <Button as="button" variant="outline" onClick={() => setConfirming(false)}>Keep order</Button>
                    </div>
                  </div>
                )}
                {actionError && <p role="alert" className="mt-4 text-sm text-[#9b4a3c]">{actionError}</p>}
              </section>
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
