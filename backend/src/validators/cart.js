import { z } from "zod";
import { uuid } from "./common.js";
import { MAX_QTY } from "../config/constants.js";

const quantity = z.number().int().min(1).max(MAX_QTY);

export const addCartItemBody = z.object({
  productId: uuid,
  size: z.string().min(1).max(12),
  color: z.string().min(1).max(24),
  quantity: quantity.default(1),
});
export const updateCartItemBody = z.object({ quantity });
