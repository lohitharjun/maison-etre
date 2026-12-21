import { Link } from "react-router-dom";
import Container from "../components/layout/Container.jsx";
import Button from "../components/ui/Button.jsx";
import StatusBadge from "../components/orders/StatusBadge.jsx";
import useAsync from "../hooks/useAsync.js";
import { api } from "../lib/api.js";
import { formatDate, formatMoney } from "../utils/format.js";

export default function Orders() {
  const { data, error, loading } = useAsync(() => api("/orders?limit=50"), []);
  const orders = data?.data ?? [];

  return (
    <main>
      <Container className="pb-20 pt-10 md:pb-28 md:pt-16">
        <h1 className="font-display text-6xl font-light leading-none md:text-8xl">Your orders</h1>
        {loading ? (
          <p role="status" className="mt-14 text-stone">Loading</p>
        ) : error ? (
          <p role="alert" className="mt-14 text-[#9b4a3c]">We couldn't load your orders. Please try again.</p>
        ) : orders.length === 0 ? (
          <div className="mt-14 border border-line px-6 py-20 text-center">
            <h2 className="font-display text-4xl font-light">No orders yet</h2>
            <Button href="/shop" className="mt-8">Start shopping</Button>
          </div>
        ) : (
          <ul className="mt-12 border-t border-line">
            {orders.map((o) => (
              <li key={o.id} className="border-b border-line">
                <Link to={`/orders/${o.id}`} className="grid items-center gap-3 py-6 transition-colors hover:bg-sand/40 sm:grid-cols-[1fr_auto_auto] sm:gap-10 sm:px-3">
                  <div>
                    <p className="font-display text-3xl font-light">Order #{o.orderNumber}</p>
                    <p className="mt-1 text-sm text-stone">{formatDate(o.createdAt)}, {o.items.reduce((n, i) => n + i.quantity, 0)} items</p>
                  </div>
                  <StatusBadge status={o.status} />
                  <p className="text-sm sm:text-right">{formatMoney(o.total)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </main>
  );
}
