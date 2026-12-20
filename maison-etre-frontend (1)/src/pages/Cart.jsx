import Container from "../components/layout/Container.jsx";
import Button from "../components/ui/Button.jsx";
import CartItem from "../components/cart/CartItem.jsx";
import OrderSummary from "../components/cart/OrderSummary.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Cart() {
  const { items, count, subtotal, shipping, total, setQty, removeItem, loading, error, isServerCart } = useCart();

  return (
    <main>
      <Container className="pb-20 pt-10 md:pb-28 md:pt-16">
        <h1 className="font-display text-6xl font-light leading-none md:text-8xl">Your bag</h1>
        {error && <p role="alert" className="mt-6 text-sm text-[#9b4a3c]">{error}</p>}
        {!isServerCart && items.length > 0 && (
          <p className="mt-6 text-sm text-stone">Sign in at checkout to save your bag to your account.</p>
        )}

        {loading && items.length === 0 ? (
          <p role="status" className="mt-14 text-stone">Loading your bag</p>
        ) : items.length === 0 ? (
          <div className="mt-14 border border-line px-6 py-20 text-center">
            <h2 className="font-display text-4xl font-light">Your bag is empty</h2>
            <p className="mx-auto mt-3 max-w-sm text-stone">Pieces you add will wait for you here.</p>
            <Button href="/shop" className="mt-8">Shop all pieces</Button>
          </div>
        ) : (
          <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-16">
            <ul className="border-t border-line lg:col-span-8">
              {items.map((item) => <CartItem key={item.key} item={item} onQty={setQty} onRemove={removeItem} />)}
            </ul>
            <div className="lg:col-span-4"><OrderSummary subtotal={subtotal} shipping={shipping} total={total} count={count} /></div>
          </div>
        )}
      </Container>
    </main>
  );
}
