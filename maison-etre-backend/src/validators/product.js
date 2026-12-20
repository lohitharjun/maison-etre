import { z } from "zod";
import { slug, csv, sizeItem, colorItem, pagination } from "./common.js";

export const SORTS = ["featured", "newest", "popular", "price-asc", "price-desc"];

export const listProductsQuery = z
  .object({
    category: slug.optional(),
    q: z.string().max(60).transform((s) => s.replace(/[%_\\*,()]/g, " ").trim()).optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    sizes: csv(sizeItem),
    colors: csv(colorItem),
    sort: z.enum(SORTS).default("featured"),
    ...pagination,
  })
  .refine((v) => v.minPrice == null || v.maxPrice == null || v.minPrice <= v.maxPrice, {
    message: "minPrice cannot be greater than maxPrice",
    path: ["minPrice"],
  });

export const productParam = z.object({ idOrSlug: z.string().min(1).max(120).regex(/^[A-Za-z0-9-]+$/, "Invalid product id or slug") });
export const categoryParam = z.object({ slug });
