import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Button from "../../components/ui/Button.jsx";
import StatusBadge from "../../components/orders/StatusBadge.jsx";
import { STATUS_LABEL } from "../../components/orders/orderStatus.js";
import useAsync from "../../hooks/useAsync.js";
import { api } from "../../lib/api.js";
import { formatDate, formatMoney } from "../../utils/format.js";

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "";
  const q = params.get("q") ?? "";
  const page = Number(params.get("page") ?? 1);
  const [search, setSearch] = useState(q);

  const { data, error, loading } = useAsync(
    () => api(`/admin/orders?limit=20&page=${page}${status ? `&status=${status}` : ""}${q ? `&q=${encodeURIComponent(q)}` : ""}`),
    [status, q, page]
  );
  const set = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: "1", ...patch }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };
  const orders = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div>
      <h1 className="font-display text-6xl font-light leading-none md:text-8xl">Orders</h1>
      <div className="mt-10 flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="o-status" className="mb-2 block text-sm">Status</label>
          <select id="o-status" value={status} onChange={(e) => set({ status: e.target.value })} className="border border-line bg-transparent px-4 py-3 text-sm focus:border-ink focus:outline-none">
            <option value="">All</option>
            {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); set({ q: search.trim() }); }} className="flex items-end gap-3">
          <div>
            <label htmlFor="o-q" className="mb-2 block text-sm">Order number or customer</label>
            <input id="o-q" value={search} onChange={(e) => setSearch(e.target.value)} className="border border-line bg-transparent px-4 py-3 text-sm focus:border-ink focus:outline-none" />
          </div>
          <Button as="button" type="submit" variant="outline">Search</Button>
        </form>
      </div>

      {error && <p role="alert" className="mt-6 text-sm text-[#9b4a3c]">{error.message}</p>}
      <p className="mt-6 text-sm text-stone">{loading ? "Loading" : `${meta?.total ?? 0} orders`}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-ink text-stone"><tr><th className="py-3 pr-4 font-normal">Order</th><th className="pr-4 font-normal">Date</th><th className="pr-4 font-normal">Customer</th><th className="pr-4 font-normal">Status</th><th className="pr-4 font-normal">Payment</th><th className="text-right font-normal">Total</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-line">
                <td className="py-4 pr-4"><Link to={`/admin/orders/${o.id}`} className="underline underline-offset-4">#{o.orderNumber}</Link></td>
                <td className="pr-4 text-stone">{formatDate(o.createdAt)}</td>
                <td className="pr-4">{o.customer.name}</td>
                <td className="pr-4"><StatusBadge status={o.status} /></td>
                <td className="pr-4 text-stone">{o.paymentStatus === "paid" ? "Cash collected" : "Cash on delivery"}</td>
                <td className="text-right">{formatMoney(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {meta && meta.totalPages > 1 && (
        <div className="mt-8 flex items-center gap-4 text-sm">
          <Button as="button" variant="outline" disabled={page <= 1} onClick={() => set({ page: String(page - 1) })} className="disabled:opacity-40">Previous</Button>
          <span className="text-stone">Page {meta.page} of {meta.totalPages}</span>
          <Button as="button" variant="outline" disabled={page >= meta.totalPages} onClick={() => set({ page: String(page + 1) })} className="disabled:opacity-40">Next</Button>
        </div>
      )}
    </div>
  );
}
