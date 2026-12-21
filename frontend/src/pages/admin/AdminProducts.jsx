import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/ui/Button.jsx";
import useAsync from "../../hooks/useAsync.js";
import { api } from "../../lib/api.js";
import { formatMoney } from "../../utils/format.js";

export default function AdminProducts() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [actionError, setActionError] = useState("");
  const { data, error, loading, reload } = useAsync(() => api(`/admin/products?status=all&limit=100&q=${encodeURIComponent(query)}`), [query]);
  const rows = data?.data ?? [];

  const run = async (fn) => {
    setActionError("");
    try { await fn(); setConfirmId(null); } catch (err) { setActionError(err.message); } finally { reload(); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-6xl font-light leading-none md:text-8xl">Products</h1>
        <Button href="/admin/products/new">Add product</Button>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); setQuery(q.trim()); }} className="mt-10 flex gap-3">
        <label htmlFor="admin-q" className="sr-only">Search products</label>
        <input id="admin-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name" className="w-full max-w-sm border border-line bg-transparent px-4 py-3 text-sm focus:border-ink focus:outline-none" />
        <Button as="button" type="submit" variant="outline">Search</Button>
      </form>
      {(error || actionError) && <p role="alert" className="mt-6 text-sm text-[#9b4a3c]">{actionError || error.message}</p>}
      <p className="mt-6 text-sm text-stone">{loading ? "Loading" : `${rows.length} of ${data?.meta.total ?? 0} products`}</p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-ink text-stone"><tr><th className="py-3 pr-4 font-normal">Name</th><th className="pr-4 font-normal">Category</th><th className="pr-4 font-normal">Price</th><th className="pr-4 font-normal">Stock</th><th className="pr-4 font-normal">Status</th><th /></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-line">
                <td className="py-4 pr-4">{p.name}</td>
                <td className="pr-4 text-stone">{p.categoryName}</td>
                <td className="pr-4">{formatMoney(p.price)}</td>
                <td className="pr-4">{p.stock}</td>
                <td className="pr-4">{p.isActive ? "Active" : "Archived"}</td>
                <td className="whitespace-nowrap text-right">
                  {confirmId === p.id ? (
                    <span className="flex items-center justify-end gap-3">
                      <span>Delete for good?</span>
                      <button onClick={() => run(() => api(`/admin/products/${p.id}?permanent=true`, { method: "DELETE" }))} className="underline underline-offset-4" aria-label={`Confirm delete ${p.name}`}>Yes, delete</button>
                      <button onClick={() => setConfirmId(null)} className="underline underline-offset-4">No</button>
                    </span>
                  ) : (
                    <span className="flex items-center justify-end gap-4">
                      <Link to={`/admin/products/${p.id}`} className="underline underline-offset-4" aria-label={`Edit ${p.name}`}>Edit</Link>
                      <button onClick={() => run(() => (p.isActive ? api(`/admin/products/${p.id}`, { method: "DELETE" }) : api(`/admin/products/${p.id}`, { method: "PATCH", body: { isActive: true } })))} className="underline underline-offset-4" aria-label={`${p.isActive ? "Archive" : "Restore"} ${p.name}`}>{p.isActive ? "Archive" : "Restore"}</button>
                      <button onClick={() => setConfirmId(p.id)} className="underline underline-offset-4" aria-label={`Delete ${p.name}`}>Delete</button>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-xs text-stone">Archive hides a product from the shop and can be undone. Delete removes it for good. Past orders keep their own record either way.</p>
    </div>
  );
}
