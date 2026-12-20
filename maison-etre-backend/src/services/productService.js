import { ApiError } from "../utils/ApiError.js";
import { check } from "../utils/dbError.js";
import { isUuid, pageMeta, rangeFor } from "../utils/helpers.js";
import { toProduct } from "../utils/mappers.js";

export const PRODUCT_SELECT =
  "id, slug, name, description, material, fit, price, compare_at_price, currency, sizes, colors, stock_quantity, tag, sold_count, is_featured, is_active, created_at, " +
  "categories!inner(slug, name), product_images(id, url, alt_text, sort_order, is_primary)";

const SORTS = {
  featured: [["is_featured", false], ["sold_count", false]],
  newest: [["created_at", false]],
  popular: [["sold_count", false]],
  "price-asc": [["price", true]],
  "price-desc": [["price", false]],
};

export async function listProducts(db, f) {
  let q = db.from("products").select(PRODUCT_SELECT, { count: "exact" });

  if (f.category) q = q.eq("categories.slug", f.category);
  if (f.q) q = q.ilike("name", `%${f.q}%`);
  if (f.minPrice != null) q = q.gte("price", f.minPrice);
  if (f.maxPrice != null) q = q.lte("price", f.maxPrice);
  if (f.sizes.length) q = q.overlaps("sizes", f.sizes);
  if (f.colors.length) q = q.or(f.colors.map((c) => `colors.cs.[{"name":"${c}"}]`).join(","));

  for (const [col, asc] of SORTS[f.sort]) q = q.order(col, { ascending: asc });
  q = q.order("id");

  const [from, to] = rangeFor(f.page, f.limit);
  const { data, error, count } = await q.range(from, to);
  check(error);
  return { data: data.map(toProduct), meta: pageMeta(f.page, f.limit, count ?? 0) };
}

export async function getProduct(db, idOrSlug) {
  const { data, error } = await db
    .from("products")
    .select(PRODUCT_SELECT)
    .eq(isUuid(idOrSlug) ? "id" : "slug", idOrSlug)
    .maybeSingle();
  check(error);
  if (!data) throw new ApiError(404, "Product not found");
  return toProduct(data);
}

export async function relatedProducts(db, idOrSlug, limit = 4) {
  const product = await getProduct(db, idOrSlug);
  const sameCategory = await db
    .from("products").select(PRODUCT_SELECT).eq("categories.slug", product.category).neq("id", product.id)
    .order("sold_count", { ascending: false }).limit(limit);
  check(sameCategory.error);
  let rows = sameCategory.data;

  if (rows.length < limit) {
    const others = await db
      .from("products").select(PRODUCT_SELECT).neq("categories.slug", product.category)
      .order("sold_count", { ascending: false }).limit(limit - rows.length);
    check(others.error);
    rows = [...rows, ...others.data];
  }
  return rows.map(toProduct);
}
