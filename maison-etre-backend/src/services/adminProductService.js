import { ApiError } from "../utils/ApiError.js";
import { check } from "../utils/dbError.js";
import { pageMeta, rangeFor, slugify } from "../utils/helpers.js";
import { toProduct } from "../utils/mappers.js";
import { PRODUCT_SELECT } from "./productService.js";
import { LOW_STOCK_THRESHOLD } from "../config/constants.js";

// API field -> column. Only fields listed here can ever be written (no mass assignment).
const COLUMNS = {
  categoryId: "category_id", name: "name", slug: "slug", description: "description", material: "material", fit: "fit",
  price: "price", compareAtPrice: "compare_at_price", sizes: "sizes", colors: "colors", stockQuantity: "stock_quantity",
  tag: "tag", isFeatured: "is_featured", isActive: "is_active",
};
const toRow = (body) =>
  Object.fromEntries(Object.entries(COLUMNS).filter(([k]) => body[k] !== undefined).map(([k, col]) => [col, body[k]]));

async function fetchProduct(db, id) {
  const { data, error } = await db.from("products").select(PRODUCT_SELECT).eq("id", id).maybeSingle();
  check(error);
  if (!data) throw new ApiError(404, "Product not found");
  return toProduct(data);
}

export async function listAll(db, { q, status, stock = "all", page, limit }) {
  let query = db.from("products").select(PRODUCT_SELECT, { count: "exact" });
  if (q) query = query.ilike("name", `%${q}%`);
  if (status !== "all") query = query.eq("is_active", status === "active");
  if (stock === "out") query = query.eq("stock_quantity", 0);
  if (stock === "low") query = query.gt("stock_quantity", 0).lte("stock_quantity", LOW_STOCK_THRESHOLD);
  const [from, to] = rangeFor(page, limit);
  const { data, error, count } = await query.order("created_at", { ascending: false }).order("id").range(from, to);
  check(error);
  return { data: data.map(toProduct), meta: pageMeta(page, limit, count ?? 0) };
}

export const getOne = fetchProduct;

export async function createProduct(db, body) {
  const row = toRow({ ...body, slug: body.slug ?? slugify(body.name) });
  const { data: created, error } = await db.from("products").insert(row).select("id").single();
  if (error?.code === "23505") throw new ApiError(409, "A product with that slug already exists");
  check(error);

  if (body.images?.length) {
    const hasPrimary = body.images.some((i) => i.isPrimary);
    const rows = body.images.map((img, idx) => ({
      product_id: created.id, url: img.url, alt_text: img.altText ?? body.name,
      sort_order: img.sortOrder ?? idx, is_primary: hasPrimary ? Boolean(img.isPrimary) : idx === 0,
    }));
    const { error: imgError } = await db.from("product_images").insert(rows);
    if (imgError) {
      await db.from("products").delete().eq("id", created.id); // undo, so we never leave a half-created product
      check(imgError);
    }
  }
  return fetchProduct(db, created.id);
}

export async function updateProduct(db, id, body) {
  const { data, error } = await db.from("products").update(toRow(body)).eq("id", id).select("id");
  if (error?.code === "23505") throw new ApiError(409, "A product with that slug already exists");
  check(error);
  if (!data.length) throw new ApiError(404, "Product not found");
  return fetchProduct(db, id);
}

// Archive instead of deleting: past orders and reports keep working, and it can be restored with isActive: true.
export async function archiveProduct(db, id) {
  const { data, error } = await db.from("products").update({ is_active: false }).eq("id", id).select("id");
  check(error);
  if (!data.length) throw new ApiError(404, "Product not found");
}

export async function addImage(db, id, img) {
  await fetchProduct(db, id); // 404 if the product does not exist
  if (img.isPrimary) {
    const { error } = await db.from("product_images").update({ is_primary: false }).eq("product_id", id);
    check(error);
  }
  let sortOrder = img.sortOrder;
  if (sortOrder == null) {
    const { data } = await db.from("product_images").select("sort_order").eq("product_id", id).order("sort_order", { ascending: false }).limit(1);
    sortOrder = (data?.[0]?.sort_order ?? -1) + 1;
  }
  const { error } = await db.from("product_images").insert({
    product_id: id, url: img.url, alt_text: img.altText ?? null, sort_order: sortOrder, is_primary: Boolean(img.isPrimary),
  });
  check(error);
  return fetchProduct(db, id);
}

export async function deleteImage(db, id, imageId) {
  const { data, error } = await db.from("product_images").delete().eq("id", imageId).eq("product_id", id).select("id");
  check(error);
  if (!data.length) throw new ApiError(404, "Image not found");
  return fetchProduct(db, id);
}

// Removes the product for good. Past orders keep their own copy of name/price/size, so order history is unaffected.
export async function deleteProduct(db, id) {
  const { data, error } = await db.from("products").delete().eq("id", id).select("id");
  check(error);
  if (!data.length) throw new ApiError(404, "Product not found");
}

export async function adjustStock(db, id, delta) {
  const { error } = await db.rpc("admin_adjust_stock", { p_product_id: id, p_delta: delta });
  check(error);
  return fetchProduct(db, id);
}
