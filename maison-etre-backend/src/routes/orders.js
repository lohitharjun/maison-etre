import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { orderLimiter } from "../middleware/rateLimit.js";
import { idParam } from "../validators/common.js";
import { createOrderBody, listOrdersQuery } from "../validators/order.js";
import * as c from "../controllers/orderController.js";

const router = Router();
router.post("/", orderLimiter, validate({ body: createOrderBody }), c.create);
router.get("/", validate({ query: listOrdersQuery }), c.list);
router.get("/:id", validate({ params: idParam }), c.get);
router.post("/:id/cancel", validate({ params: idParam }), c.cancel);
export default router;
