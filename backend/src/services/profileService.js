import { ApiError } from "../utils/ApiError.js";
import { check } from "../utils/dbError.js";

const toProfile = (user, row) => ({
  id: user.id,
  email: user.email,
  fullName: row?.full_name ?? null,
  phone: row?.phone ?? null,
  role: row?.role ?? "customer", // the role always comes from the profiles table, never from the token or user metadata
});

export async function getProfile(db, user) {
  const { data, error } = await db.from("profiles").select("full_name, phone, role").eq("id", user.id).maybeSingle();
  check(error);
  return toProfile(user, data);
}

export async function updateProfile(db, user, body) {
  const patch = {};
  if (body.fullName !== undefined) patch.full_name = body.fullName;
  if (body.phone !== undefined) patch.phone = body.phone === "" ? null : body.phone;

  const { data, error } = await db.from("profiles").update(patch).eq("id", user.id).select("full_name, phone, role").maybeSingle();
  check(error);
  if (!data) throw new ApiError(404, "Profile not found");
  return toProfile(user, data);
}
