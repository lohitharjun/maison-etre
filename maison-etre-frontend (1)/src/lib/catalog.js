import { api } from "./api.js";

// The shop page filters in the browser, so it loads the whole (small) catalogue once.
// For a large catalogue, switch to the server-side filters on GET /products.
export async function fetchAllProducts() {
  const res = await api("/products?limit=100&sort=newest");
  return res.data.map((p) => ({ ...p, addedAt: p.createdAt }));
}
