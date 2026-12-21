import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "../components/layout/Container.jsx";
import Button from "../components/ui/Button.jsx";
import SmartImage from "../components/ui/SmartImage.jsx";
import QuantitySelector from "../components/ui/QuantitySelector.jsx";
import ProductShelf from "../components/product/ProductShelf.jsx";
import { PageLoader } from "../components/auth/ProtectedRoute.jsx";
import { useCart } from "../context/CartContext.jsx";
import useAsync from "../hooks/useAsync.js";
import { api } from "../lib/api.js";
import { categories } from "../data/shopConfig.js";
import { formatMoney } from "../utils/format.js";
import { FREE_SHIPPING_THRESHOLD } from "../data/cartConfig.js";

function Accordion({ title, children }) {
  return (
    <details className="group border-b border-line py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <span className="text-lg font-light leading-none transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pt-4 text-sm leading-relaxed text-stone">{children}</div>
    </details>
  );
}

function ProductView({ product, related }) {
  const { addItem } = useCart();
  const images = product.images.length ? product.images : [{ url: product.image, alt: product.name }];
  const oneSize = product.sizes.length === 1;

  const [imgIndex, setImgIndex] = useState(0);
  const [size, setSize] = useState(oneSize ? product.sizes[0] : null);
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const [qty, setQty] = useState(1);
  const [needsSize, setNeedsSize] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const categoryLabel = categories.find((c) => c.id === product.category)?.label ?? product.categoryName;
  const change = (setter) => (value) => { setter(value); setAdded(false); setError(""); };

  const handleAdd = async () => {
    if (!size) { setNeedsSize(true); return; }
    setBusy(true);
    setError("");
    try {
      await addItem(product, { size, color, qty });
      setAdded(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main>
      <Container className="py-8 md:py-12">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-stone">
          <Link to="/shop" className="hover:text-ink">Shop</Link>
          <span className="mx-2">/</span>
          <Link to={`/shop?category=${product.category}`} className="hover:text-ink">{categoryLabel}</Link>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col-reverse gap-3 md:flex-row md:gap-4 lg:col-span-7">
            <div className="flex gap-3 md:w-20 md:flex-col">
              {images.map((img, i) => (
                <button key={img.url} onClick={() => setImgIndex(i)} aria-label={`Show image ${i + 1}`} aria-current={i === imgIndex}
                  className={`w-20 overflow-hidden border transition-colors md:w-full ${i === imgIndex ? "border-ink" : "border-transparent hover:border-taupe"}`}>
                  <SmartImage src={img.url} alt={`${product.name}, view ${i + 1}`} className="aspect-[3/4] w-full" />
                </button>
              ))}
            </div>
            <div className="flex-1 bg-sand">
              <SmartImage key={images[imgIndex].url} src={images[imgIndex].url} alt={`${product.name}, view ${imgIndex + 1}`} loading="eager" className="aspect-[4/5] w-full" />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h1 className="font-display text-5xl font-light leading-none md:text-6xl">{product.name}</h1>
              <p className="mt-4 text-xl">
                {formatMoney(product.price)}
                {product.compareAtPrice && <span className="ml-3 text-base text-stone line-through">{formatMoney(product.compareAtPrice)}</span>}
              </p>
              {product.description && <p className="mt-6 max-w-md leading-relaxed text-stone">{product.description}</p>}

              <div className="mt-8">
                <p className="mb-3 text-sm">Colour: <span className="text-stone">{color}</span></p>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map((c) => (
                    <button key={c.name} aria-label={c.name} aria-pressed={color === c.name} title={c.name} onClick={() => change(setColor)(c.name)}
                      className={`h-9 w-9 rounded-full border border-line p-0.5 ring-offset-2 ring-offset-ivory transition ${color === c.name ? "ring-1 ring-ink" : "hover:ring-1 hover:ring-taupe"}`}>
                      <span className="block h-full w-full rounded-full border border-line" style={{ background: c.hex }} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                <p className="mb-3 text-sm">Size{size && <>: <span className="text-stone">{size}</span></>}</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button key={s} aria-pressed={size === s} onClick={() => { change(setSize)(s); setNeedsSize(false); }}
                      className={`min-w-12 border px-4 py-3 text-sm transition-colors ${size === s ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink"}`}>
                      {s}
                    </button>
                  ))}
                </div>
                {needsSize && <p role="alert" className="mt-3 text-sm text-[#9b4a3c]">Select a size to add this to your bag.</p>}
              </div>

              {product.inStock ? (
                <div className="mt-8 flex gap-3">
                  <QuantitySelector value={qty} onChange={change(setQty)} />
                  <Button as="button" onClick={handleAdd} disabled={busy} className="flex-1 disabled:opacity-60">{busy ? "Adding" : "Add to bag"}</Button>
                </div>
              ) : (
                <p className="mt-8 border border-line px-5 py-4 text-sm">Out of stock</p>
              )}
              <p role="status" className="mt-4 min-h-5 text-sm">
                {added && <>Added to your bag. <Link to="/cart" className="underline underline-offset-4">View bag</Link></>}
              </p>
              {error && <p role="alert" className="text-sm text-[#9b4a3c]">{error}</p>}

              <div className="mt-6 border-t border-line">
                <Accordion title="Details"><ul className="space-y-1.5">{product.material && <li>{product.material}</li>}{product.fit && <li>{product.fit}</li>}</ul></Accordion>
                <Accordion title="Shipping and returns">
                  Free shipping on orders over {formatMoney(FREE_SHIPPING_THRESHOLD)}. Pay with cash on delivery. Return unworn items with tags within 30 days.
                </Accordion>
              </div>
            </div>
          </div>
        </div>
      </Container>
      {related.length > 0 && <ProductShelf title="You may also like" linkLabel="Shop all" href="/shop" products={related} className="border-t border-line" />}
    </main>
  );
}

export default function Product() {
  const { slug } = useParams();
  const { data, error, loading } = useAsync(async () => {
    const [product, related] = await Promise.all([api(`/products/${slug}`), api(`/products/${slug}/related`).catch(() => ({ data: [] }))]);
    return { product: product.data, related: related.data };
  }, [slug]);

  if (loading) return <PageLoader />;
  if (error || !data) {
    return (
      <main>
        <Container className="py-32 text-center">
          <h1 className="font-display text-5xl font-light">We can't find that piece</h1>
          <p className="mt-4 text-stone">{error?.status === 404 ? "It may have been removed or the link is wrong." : "Something went wrong loading it. Please try again."}</p>
          <Button href="/shop" className="mt-10">Back to shop</Button>
        </Container>
      </main>
    );
  }
  // key resets the selected size, colour and image when you move between products
  return <ProductView key={data.product.id} product={data.product} related={data.related} />;
}
