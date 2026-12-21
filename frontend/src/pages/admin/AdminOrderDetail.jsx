import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "../../components/ui/Button.jsx";
import StatusBadge from "../../components/orders/StatusBadge.jsx";
import OrderTimeline from "../../components/orders/OrderTimeline.jsx";
import OrderItems from "../../components/orders/OrderItems.jsx";
import AddressBlock from "../../components/orders/AddressBlock.jsx";
import { NEXT_STATUSES, STATUS_LABEL } from "../../components/orders/orderStatus.js";
import useAsync from "../../hooks/useAsync.js";
import { api } from "../../lib/api.js";
import { formatDateTime, formatMoney } from "../../utils/format.js";

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { data: o, error, loading, reload } = useAsync(async () => (await api(`/admin/orders/${id}`)).data, [id]);
  const [pending, setPending] = useState(null); // status waiting for confirmation
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  if (loading && !o) return <p role="status" className="text-stone">Loading</p>;
  if (error || !o) return <p role="alert" className="text-[#9b4a3c]">Order not found.</p>;

  const apply = async (status) => {
    setBusy(true);
    setActionError("");
    try {
      await api(`/admin/orders/${o.id}/status`, { method: "PATCH", body: { status } });
      setPending(null);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
      reload();
    }
  };
  const next = NEXT_STATUSES[o.status];

  return (
    <div>
      <Link to="/admin/orders" className="text-sm text-stone underline underline-offset-4">All orders</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-6xl font-light leading-none md:text-7xl">Order #{o.orderNumber}</h1>
        <StatusBadge status={o.status} />
      </div>
      <p className="mt-3 text-sm text-stone">Placed {formatDateTime(o.createdAt)}</p>
      <div className="mt-10"><OrderTimeline status={o.status} /></div>

      <section className="mt-10 border border-line p-6">
        <h2 className="font-display text-3xl font-light">Update status</h2>
        {next.length === 0 ? (
          <p className="mt-3 text-sm text-stone">This order is {STATUS_LABEL[o.status].toLowerCase()} and can't be changed.</p>
        ) : pending ? (
          <div className="mt-4">
            <p className="mb-4 text-sm">Mark this order as {STATUS_LABEL[pending].toLowerCase()}?{pending === "cancelled" && " Stock will be put back."}{pending === "delivered" && " Cash will be recorded as collected."}</p>
            <div className="flex gap-3">
              <Button as="button" onClick={() => apply(pending)} disabled={busy}>{busy ? "Saving" : "Confirm"}</Button>
              <Button as="button" variant="outline" onClick={() => setPending(null)}>Back</Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap gap-3">
            {next.map((s) => <Button key={s} as="button" variant={s === "cancelled" ? "outline" : "solid"} onClick={() => setPending(s)}>{s === "cancelled" ? "Cancel order" : `Mark as ${STATUS_LABEL[s].toLowerCase()}`}</Button>)}
          </div>
        )}
        {actionError && <p role="alert" className="mt-4 text-sm text-[#9b4a3c]">{actionError}</p>}
      </section>

      <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7"><OrderItems items={o.items} /></div>
        <div className="space-y-10 lg:col-span-5">
          <section>
            <h2 className="mb-3 font-display text-3xl font-light">Customer</h2>
            <p className="text-sm">{o.customer.name}</p>
            <p className="text-sm text-stone">{o.customer.phone}</p>
          </section>
          <section><h2 className="mb-3 font-display text-3xl font-light">Deliver to</h2><AddressBlock a={o.shippingAddress} /></section>
          <section>
            <h2 className="mb-3 font-display text-3xl font-light">Payment</h2>
            <p className="text-sm text-stone">Cash on delivery: {o.paymentStatus === "paid" ? "collected" : "to collect"}</p>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(o.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd>{o.shippingCost === 0 ? "Free" : formatMoney(o.shippingCost)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 font-medium"><dt>Total</dt><dd>{formatMoney(o.total)}</dd></div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
