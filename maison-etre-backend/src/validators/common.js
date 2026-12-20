import { z } from "zod";
import { UUID_RE } from "../utils/helpers.js";

export const uuid = z.string().regex(UUID_RE, "Must be a valid id");
export const slug = z.string().min(1).max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only");
export const idParam = z.object({ id: uuid });
export const pagination = {
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
};

// "M,L,XL" -> ["M","L","XL"]
export const csv = (item) =>
  z.string().optional().transform((v) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : [])).pipe(z.array(item).max(20));
export const sizeItem = z.string().regex(/^[A-Za-z0-9 ]{1,12}$/, "Invalid size");
export const colorItem = z.string().regex(/^[A-Za-z ]{1,24}$/, "Invalid colour");
export const money = z.number().min(0).max(1_000_000).multipleOf(0.01);
