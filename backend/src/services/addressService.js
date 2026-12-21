import { ApiError } from "../utils/ApiError.js";
import { check } from "../utils/dbError.js";
import { toAddress } from "../utils/mappers.js";

const toRow = (b) => {
  const map = { label: "label", fullName: "full_name", phone: "phone", line1: "line1", line2: "line2", city: "city",
                state: "state", postalCode: "postal_code", country: "country", isDefault: "is_default_shipping" };
  return Object.fromEntries(Object.entries(map).filter(([k]) => b[k] !== undefined).map(([k, col]) => [col, b[k]]));
};

export async function listAddresses(db, userId) {
  const { data, error } = await db.from("addresses").select("*").eq("user_id", userId)
    .order("is_default_shipping", { ascending: false }).order("created_at");
  check(error);
  return data.map(toAddress);
}

export async function createAddress(db, userId, body) {
  const { data, error } = await db.from("addresses").insert({ ...toRow(body), user_id: userId }).select("*").single();
  check(error);
  return toAddress(data);
}

export async function updateAddress(db, userId, id, body) {
  const { data, error } = await db.from("addresses").update(toRow(body)).eq("id", id).eq("user_id", userId).select("*").maybeSingle();
  check(error);
  if (!data) throw new ApiError(404, "Address not found");
  return toAddress(data);
}

export async function deleteAddress(db, userId, id) {
  const { data, error } = await db.from("addresses").delete().eq("id", id).eq("user_id", userId).select("id");
  check(error);
  if (!data.length) throw new ApiError(404, "Address not found");
}
