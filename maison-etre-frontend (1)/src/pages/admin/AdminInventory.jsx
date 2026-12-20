import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import useAsync from "../../hooks/useAsync.js";
import { api } from "../../lib/api.js";

const FILTERS = [["all", "All"], ["low", "Low stock"], ["out", "Out of stock"]];

function Row({ p, onChanged }) {
  const [delta, setDelta] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const apply = async (e) => {
    e.preventDefault();
    const n = parseInt(delta, 10);
    if (!n) { setError("Enter a number such as 10 or -2"); return; }
    setBusy(true);
    setError("");
    try {
      await api(`/admin/products/${p.id}/stock`, { method: "POST", body: { delta: n } });
      setDelta("");
      onChanged();
    } catch (err) {
      setError(err.details?.[0]?.message ?? err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <tr className="border-b border-line align-top">
      <td className="py-4 pr-4">{p.name}</td>
      <td className={`pr-4 ${p.stock === 0 ? "text-[#9b4a3c]" : p.stock <= 5 ? "text-[#9b4a3c]" : ""}`}>{p.stock}{p.stock === 0 ? " (out)" : p.stock <= 5 ? " (low)" : ""}</td>
      <td className="pr-4">{p.sold}</td>
      <td>
        <form onSubmit={apply} className="flex items-center gap-3">
          <label htmlFor={`adj-${p.id}`} className="sr-only">Adjust stock of {p.name} by</label>
          <input id={`adj-${p.id}`} type="number" step="1" value={delta} onChange={(e) => setDelta(e.target.value)} placeholder="+10 or -2" className="w-28 border border-line bg-transparent px-3 py-2 text-sm focus:border-ink focus:outline-none" />
          <button type="submit" disabled={busy} className="underline underline-offset-4 disabled:opacity-50" aria-label={`Apply adjustment to ${p.name}`}>{busy ? "Saving" : "Apply"}</button>
        </form>
        {error && <p role="alert" className="mt-2 text-xs text-[#9b4a3c]">{error}</p>}
      </td>
    </tr>
  );
}

export default function AdminInventory() {
  const [params, setParams] = useSearchParams();
  const stock = FILTERS.some(([v]) => v === params.get("stock")) ? params.get("stock") : "all";
  const { data, error, loading, reload } = useAsync(() => api(`/admin/products?status=active&limit=100&stock=${stock}`), [stock]);
  const rows = data?.data ?? [];

  return (
    <div>
      <h1 className="font-display text-6xl font-light leading-none md:text-8xl">Inventory</h1>
      <p className="mt-4 max-w-lg text-sm text-stone">Add stock when new pieces arrive (a positive number) or write off damaged ones (a negative number). Orders reduce stock automatically and cancellations put it back.</p>
      <div className="mt-8 flex gap-3" role="group" aria-label="Stock filter">
        {FILTERS.map(([v, label]) => (
          <button key={v} aria-pressed={stock === v} onClick={() => setParams(v === "all" ? {} : { stock: v }, { replace: true })}
            className={`border px-4 py-2 text-sm transition-colors ${stock === v ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink"}`}>{label}</button>
        ))}
      </div>
      {error && <p role="alert" className="mt-6 text-sm text-[#9b4a3c]">{error.message}</p>}
      <p className="mt-6 text-sm text-stone">{loading ? "Loading" : `${rows.length} products`}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-ink text-stone"><tr><th className="py-3 pr-4 font-normal">Product</th><th className="pr-4 font-normal">In stock</th><th className="pr-4 font-normal">Sold</th><th className="font-normal">Adjust by</th></tr></thead>
          <tbody>{rows.map((p) => <Row key={p.id} p={p} onChanged={reload} />)}</tbody>
        </table>
      </div>
    </div>
  );
}
