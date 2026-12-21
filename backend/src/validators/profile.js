import { z } from "zod";

// Only these two fields can be edited by a customer. `role` is not accepted anywhere in the API.
export const updateProfileBody = z
  .object({
    fullName: z.string().trim().min(1, "Name cannot be empty").max(100),
    phone: z.string().trim().max(30).nullable(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "Send fullName and/or phone" });
