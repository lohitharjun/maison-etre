import { ApiError } from "../utils/ApiError.js";
import { check } from "../utils/dbError.js";
import { round2 } from "../utils/helpers.js";
import { toCartLine } from "../utils/mappers.js";
import { FLAT_SHIPPING, FREE_SHIPPING_THRESHOLD, MAX_QTY } from "../config/constants.js";

const CART_SELECT =
  "id, size, color, quantity, product:products(id, slug, name, price, sizes, colors, stock_quantity, is_active, product_images(url, sort_order, is_primary))";

export async function getCart(db, userId) {
  const { data, error } = await db.from("cart_items").select(CART_SELECT).eq("user_id", userId).order("created_at");
  check(error);

  const items = data.map(toCartLine);
  const subtotal = round2(items.filter((i) => i.available).reduce((sum, i) => sum + i.lineTotal, 0));
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  return {
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal,
    shipping,
    total: round2(subtotal + shipping),
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
}

const stockMessage = (stock) => (stock === 0 ? "This item is out of stock" : `Only ${stock} left in stock`);

export async function addItem(db, userId, { productId, size, color, quantity }) {
  const { data: product, error } = await db
    .from("products").select("id, sizes, colors, stock_quantity, is_active").eq("id", productId).maybeSingle();
  check(error);
  if (!product || !product.is_active) throw new ApiError(404, "Product not found");
  if (!product.sizes.includes(size)) throw new ApiError(400, `Size "${size}" is not available for this product`);
  if (!product.colors.some((c) => c.name === color)) throw new ApiError(400, `Colour "${color}" is not available for this product`);

  const find = () =>
    db.from("cart_items").select("id, quantity")
      .eq("user_id", userId).eq("product_id", productId).eq("size", size).eq("color", color).maybeSingle();

  const { data: existing, error: findError } = await find();
  check(findError);

  const newQty = Math.min(MAX_QTY, (existing?.quantity ?? 0) + quantity);
  if (product.stock_quantity < newQty) throw new ApiError(409, stockMessage(product.stock_quantity));

  if (existing) {
    const { error: e } = await db.from("cart_items").update({ quantity: newQty }).eq("id", existing.id);
    check(e);
  } else {
    const { error: e } = await db.from("cart_items").insert({ user_id: userId, product_id: productId, size, color, quantity: newQty });
    if (e?.code === "23505") {
      // two requests raced: the line now exists, so bump it instead
      const { data: again } = await find();
      const { error: e2 } = await db.from("cart_items").update({ quantity: Math.min(MAX_QTY, (again?.quantity ?? 0) + quantity) }).eq("id", again.id);
      check(e2);
    } else check(e);
  }
  return getCart(db, userId);
}

export async function updateItem(db, userId, id, quantity) {
  const { data: line, error } = await db
    .from("cart_items").select("id, product:products(stock_quantity, is_active)").eq("id", id).eq("user_id", userId).maybeSingle();
  check(error);
  if (!line) throw new ApiError(404, "Cart item not found");
  if (!line.product?.is_active) throw new ApiError(409, "This item is no longer available");
  if (line.product.stock_quantity < quantity) throw new ApiError(409, stockMessage(line.product.stock_quantity));

  const { error: e } = await db.from("cart_items").update({ quantity }).eq("id", id).eq("user_id", userId);
  check(e);
  return getCart(db, userId);
}

export async function removeItem(db, userId, id) {
  const { data, error } = await db.from("cart_items").delete().eq("id", id).eq("user_id", userId).select("id");
  check(error);
  if (!data.length) throw new ApiError(404, "Cart item not found");
  return getCart(db, userId);
}

export async function clearCart(db, userId) {
  const { error } = await db.from("cart_items").delete().eq("user_id", userId);
  check(error);
  return getCart(db, userId);
}
