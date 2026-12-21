import { Link } from "react-router-dom";
import StatusBadge from "../../components/orders/StatusBadge.jsx";
import { STATUS_LABEL } from "../../components/orders/orderStatus.js";
import useAsync from "../../hooks/useAsync.js";
import { api } from "../../lib/api.js";
import { formatDate, formatMoney } from "../../utils/format.js";

function Stat({ label, value, to, alert }) {
  const body = (
    <div className={`border p-5 ${alert ? "border-[#9b4a3c]" : "border-line"}`}>
      <dt className="text-sm text-stone">{label}</dt>
      <dd className="mt-2 font-display text-4xl font-light">{value}</dd>
    </div>
  );
  return to ? <Link to={to} className="block transition-colors hover:bg-sand/40">{body}</Link> : body;
}

export default function AdminDashboard() {
  const { data: d, error, loading } = useAsync(async () => (await api("/admin/dashboard")).data, []);
  if (loading) return <p role="status" className="text-stone">Loading</p>;
  if (error || !d) return <p role="alert" className="text-[#9b4a3c]">Couldn't load the dashboard. {error?.message}</p>;

  return (
    <div>
      <h1 className="font-display text-6xl font-light leading-none md:text-8xl">Overview</h1>
      <dl className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Orders today" value={d.ordersToday} />
        <Stat label="Waiting to be processed" value={d.ordersByStatus.pending ?? 0} to="/admin/orders?status=pending" />
        <Stat label="All orders" value={d.ordersTotal} to="/admin/orders" />
        <Stat label="Active products" value={d.productsActive} to="/admin/products" />
        <Stat label="Sales booked (30 days)" value={formatMoney(d.revenue30d)} />
        <Stat label="Sales booked (all time)" value={formatMoney(d.revenueBooked)} />
        <Stat label="Cash collected" value={formatMoney(d.revenueCollected)} />
        <Stat label={`Low stock (${d.lowStockThreshold} or fewer)`} value={d.lowStock} to="/admin/inventory?stock=low" alert={d.lowStock > 0} />
        <Stat label="Out of stock" value={d.outOfStock} to="/admin/inventory?stock=out" alert={d.outOfStock > 0} />
      </dl>

      <div className="mt-14 grid gap-12 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <h2 className="font-display text-3xl font-light">Recent orders</h2>
          {d.recentOrders.length === 0 ? <p className="mt-4 text-sm text-stone">No orders yet.</p> : (
            <table className="mt-4 w-full text-left text-sm">
              <thead className="border-b border-ink text-stone"><tr><th className="py-3 pr-4 font-normal">Order</th><th className="pr-4 font-normal">Customer</th><th className="pr-4 font-normal">Date</th><th className="pr-4 font-normal">Status</th><th className="text-right font-normal">Total</th></tr></thead>
              <tbody>
                {d.recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-line">
                    <td className="py-4 pr-4"><Link to={`/admin/orders/${o.id}`} className="underline underline-offset-4">#{o.orderNumber}</Link></td>
                    <td className="pr-4">{o.customer}</td>
                    <td className="pr-4 text-stone">{formatDate(o.createdAt)}</td>
                    <td className="pr-4"><StatusBadge status={o.status} /></td>
                    <td className="text-right">{formatMoney(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className="lg:col-span-4">
          <h2 className="font-display text-3xl font-light">By status</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {Object.keys(STATUS_LABEL).map((s) => <li key={s} className="flex justify-between border-b border-line pb-3"><span>{STATUS_LABEL[s]}</span><span>{d.ordersByStatus[s] ?? 0}</span></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
