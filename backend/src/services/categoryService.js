import { ApiError } from "../utils/ApiError.js";
import { check } from "../utils/dbError.js";
import { toCategory } from "../utils/mappers.js";

const COLUMNS = "id, slug, name, description, parent_id, sort_order";

export async function listCategories(db) {
  const { data, error } = await db.from("categories").select(COLUMNS).order("sort_order").order("name");
  check(error);
  return data.map(toCategory);
}

export async function getCategory(db, slug) {
  const { data, error } = await db.from("categories").select(COLUMNS).eq("slug", slug).maybeSingle();
  check(error);
  if (!data) throw new ApiError(404, "Category not found");
  return toCategory(data);
}
