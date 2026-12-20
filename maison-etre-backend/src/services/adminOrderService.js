import { ApiError } from "../utils/ApiError.js";
import { check } from "../utils/dbError.js";
import { pageMeta, rangeFor } from "../utils/helpers.js";
import { toAdminOrder } from "../utils/mappers.js";

const SELECT =
  "*, profiles(full_name, phone), order_items(id, product_id, product_name, size, color, unit_price, quantity, line_total, image_url)";

export async function listOrders(db, { status, q, page, limit }) {
  let query = db.from("orders").select(SELECT, { count: "exact" });
  if (status) query = query.eq("status", status);
  if (q) query = /^\d+$/.test(q) ? query.eq("order_number", Number(q)) : query.ilike("shipping_address->>full_name", `%${q}%`);
  const [from, to] = rangeFor(page, limit);
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, to);
  check(error);
  return { data: data.map(toAdminOrder), meta: pageMeta(page, limit, count ?? 0) };
}

export async function getOrder(db, id) {
  const { data, error } = await db.from("orders").select(SELECT).eq("id", id).maybeSingle();
  check(error);
  if (!data) throw new ApiError(404, "Order not found");
  return toAdminOrder(data);
}

// The database function enforces who may do this and which transitions are allowed.
export async function setStatus(db, id, status) {
  const { error } = await db.rpc("admin_set_order_status", { p_order_id: id, p_status: status });
  check(error);
  return getOrder(db, id);
}
