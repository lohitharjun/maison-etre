import { z } from "zod";

const text = (max) => z.string().trim().min(1).max(max);
const optional = (max) => z.string().trim().max(max).optional().nullable();

export const addressBody = z.object({
  label: optional(40),
  fullName: text(100),
  phone: optional(30),
  line1: text(150),
  line2: optional(150),
  city: text(80),
  state: optional(80),
  postalCode: text(20),
  country: z.string().regex(/^[A-Z]{2}$/, "Use a 2-letter country code such as IN or US"),
  isDefault: z.boolean().default(false),
});
export const addressPatchBody = addressBody.partial().refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to update" });
