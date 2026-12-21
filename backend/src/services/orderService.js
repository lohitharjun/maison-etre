import { ApiError } from "../utils/ApiError.js";
import { check } from "../utils/dbError.js";
import { pageMeta, rangeFor } from "../utils/helpers.js";
import { toOrder } from "../utils/mappers.js";

const ORDER_SELECT = "*, order_items(id, product_id, product_name, size, color, unit_price, quantity, line_total, image_url)";

export async function createOrder(db, userId, addressId) {
  // Friendly 404 before the RPC (RLS only lets the owner see their addresses)
  const { data: address, error } = await db.from("addresses").select("id").eq("id", addressId).eq("user_id", userId).maybeSingle();
  check(error);
  if (!address) throw new ApiError(404, "Shipping address not found");

  // place_order() runs in the database: prices come from the products table, never from the client.
  const { data: orderId, error: rpcError } = await db.rpc("place_order", { p_address_id: addressId });
  check(rpcError);
  return getOrder(db, userId, orderId);
}

export async function listOrders(db, userId, { page, limit }) {
  const [from, to] = rangeFor(page, limit);
  const { data, error, count } = await db
    .from("orders").select(ORDER_SELECT, { count: "exact" }).eq("user_id", userId)
    .order("created_at", { ascending: false }).range(from, to);
  check(error);
  return { data: data.map(toOrder), meta: pageMeta(page, limit, count ?? 0) };
}

export async function getOrder(db, userId, id) {
  const { data, error } = await db.from("orders").select(ORDER_SELECT).eq("id", id).eq("user_id", userId).maybeSingle();
  check(error);
  if (!data) throw new ApiError(404, "Order not found");
  return toOrder(data);
}

export async function cancelOrder(db, userId, id) {
  await getOrder(db, userId, id); // 404 unless it is yours
  const { error } = await db.rpc("cancel_my_order", { p_order_id: id });
  check(error);
  return getOrder(db, userId, id);
}
