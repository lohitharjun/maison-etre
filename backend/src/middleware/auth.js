import { anonClient, createUserClient } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";
import { check } from "../utils/dbError.js";

// Public routes: read with the anonymous client (RLS only lets it see active catalogue rows).
export function publicDb(req, res, next) {
  req.db = anonClient;
  // The catalogue is the same for everyone, so browsers and CDNs may reuse it briefly. Stock is re-checked at checkout anyway.
  if (req.method === "GET") res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
  next();
}

// Verifies the Supabase access token, then gives the request a database client that acts as that user.
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? "";
  if (!header.startsWith("Bearer ")) throw new ApiError(401, "Missing bearer token");
  const token = header.slice(7).trim();

  const { data, error } = await anonClient.auth.getUser(token);
  if (error || !data?.user) throw new ApiError(401, "Invalid or expired token");

  req.user = { id: data.user.id, email: data.user.email };
  req.db = createUserClient(token);
  next();
}

// Must run after requireAuth. RLS enforces admin rights again in the database.
export async function requireAdmin(req, res, next) {
  const { data, error } = await req.db.from("profiles").select("role").eq("id", req.user.id).maybeSingle();
  check(error);
  if (data?.role !== "admin") throw new ApiError(403, "Admin access required");
  next();
}
