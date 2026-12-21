import { z } from "zod";
import { uuid, slug, money, pagination } from "./common.js";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #e8dfd1");
const image = z.object({
  url: z.string().url().max(500).refine((u) => /^https?:\/\//i.test(u), "Use an http or https address"),
  altText: z.string().max(200).optional(),
  isPrimary: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(100).optional(),
});

const productFields = {
  categoryId: uuid,
  name: z.string().trim().min(2).max(120),
  slug: slug.optional(),
  description: z.string().max(2000).nullable().optional(),
  material: z.string().max(200).nullable().optional(),
  fit: z.string().max(200).nullable().optional(),
  price: money,
  compareAtPrice: money.nullable().optional(),
  sizes: z.array(z.string().trim().min(1).max(12)).min(1).max(15).refine((a) => new Set(a).size === a.length, "Sizes must be unique"),
  colors: z.array(z.object({ name: z.string().regex(/^[A-Za-z ]{1,24}$/), hex })).min(1, "Add at least one colour").max(12),
  stockQuantity: z.number().int().min(0).max(100000),
  tag: z.string().max(30).nullable().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
};

const priceCheck = (v) => v.compareAtPrice == null || v.price == null || v.compareAtPrice > v.price;
const priceMsg = { message: "compareAtPrice must be higher than price", path: ["compareAtPrice"] };

export const createProductBody = z
  .object({ ...productFields, stockQuantity: productFields.stockQuantity.default(0), images: z.array(image).max(10).default([]) })
  .refine(priceCheck, priceMsg);

export const updateProductBody = z
  .object(productFields)
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to update" })
  .refine(priceCheck, priceMsg);

export const adminListQuery = z.object({
  q: z.string().max(60).transform((s) => s.replace(/[%_\\*,()]/g, " ").trim()).optional(),
  status: z.enum(["all", "active", "inactive"]).default("all"),
  stock: z.enum(["all", "low", "out"]).default("all"),
  ...pagination,
});

export const addImageBody = image;
export const imageParams = z.object({ id: uuid, imageId: uuid });

export const deleteProductQuery = z.object({ permanent: z.enum(["true", "false"]).default("false").transform((v) => v === "true") });
export const stockAdjustBody = z.object({ delta: z.number().int().min(-100000).max(100000).refine((n) => n !== 0, "Adjustment cannot be zero") });

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];
export const adminOrdersQuery = z.object({
  status: z.enum(STATUSES).optional(),
  q: z.string().max(60).transform((s) => s.replace(/[%_\\*,()]/g, " ").trim()).optional(),
  ...pagination,
});
export const orderStatusBody = z.object({ status: z.enum(STATUSES) });
