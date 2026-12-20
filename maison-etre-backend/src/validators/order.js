import { z } from "zod";
import { uuid, pagination } from "./common.js";

export const createOrderBody = z.object({ addressId: uuid, paymentMethod: z.literal("cod").default("cod") }); // Cash on Delivery only
export const listOrdersQuery = z.object({ ...pagination });
