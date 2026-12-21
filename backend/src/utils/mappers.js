import { round2 } from "./helpers.js";

// Database rows (snake_case) -> API objects (camelCase, shaped like the frontend's sample data).

const sortImages = (imgs = []) =>
  [...imgs].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);

export function toProduct(r) {
  const images = sortImages(r.product_images);
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    material: r.material,
    fit: r.fit,
    price: Number(r.price),
    compareAtPrice: r.compare_at_price == null ? null : Number(r.compare_at_price),
    currency: r.currency,
    category: r.categories?.slug ?? null,
    categoryName: r.categories?.name ?? null,
    sizes: r.sizes,
    colors: r.colors,
    stock: r.stock_quantity,
    inStock: r.stock_quantity > 0,
    tag: r.tag,
    sold: r.sold_count,
    isFeatured: r.is_featured,
    isActive: r.is_active,
    image: images[0]?.url ?? null,
    images: images.map((i) => ({ id: i.id, url: i.url, alt: i.alt_text, isPrimary: i.is_primary })),
    createdAt: r.created_at,
  };
}

export const toCategory = (r) => ({
  id: r.id, slug: r.slug, name: r.name, description: r.description, parentId: r.parent_id, sortOrder: r.sort_order,
});

export function toCartLine(r) {
  const p = r.product; // null when the product was archived (RLS hides it)
  const unitPrice = p ? Number(p.price) : 0;
  const image = p ? sortImages(p.product_images)[0]?.url ?? null : null;
  return {
    id: r.id,
    productId: p?.id ?? null,
    slug: p?.slug ?? null,
    name: p?.name ?? "No longer available",
    image,
    size: r.size,
    color: r.color,
    quantity: r.quantity,
    unitPrice,
    lineTotal: round2(unitPrice * r.quantity),
    available: Boolean(p && p.is_active && p.stock_quantity >= r.quantity),
  };
}

export const toAddress = (r) => ({
  id: r.id, label: r.label, fullName: r.full_name, phone: r.phone, line1: r.line1, line2: r.line2,
  city: r.city, state: r.state, postalCode: r.postal_code, country: r.country, isDefault: r.is_default_shipping,
});

export const toOrder = (r) => ({
  id: r.id,
  orderNumber: r.order_number,
  status: r.status,
  subtotal: Number(r.subtotal),
  shippingCost: Number(r.shipping_cost),
  tax: Number(r.tax),
  total: Number(r.total),
  currency: r.currency,
  paymentMethod: r.payment_method,
  paymentStatus: r.payment_status,
  shippingAddress: r.shipping_address,
  createdAt: r.created_at,
  items: (r.order_items ?? []).map((i) => ({
    id: i.id, productId: i.product_id, name: i.product_name, size: i.size, color: i.color,
    unitPrice: Number(i.unit_price), quantity: i.quantity, lineTotal: Number(i.line_total), image: i.image_url,
  })),
});

// Admin view of an order: same data plus who placed it
export const toAdminOrder = (r) => ({
  ...toOrder(r),
  customer: { userId: r.user_id, name: r.profiles?.full_name || r.shipping_address?.full_name || null, phone: r.profiles?.phone ?? r.shipping_address?.phone ?? null },
});
