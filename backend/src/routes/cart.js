import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { idParam } from "../validators/common.js";
import { addCartItemBody, updateCartItemBody } from "../validators/cart.js";
import * as c from "../controllers/cartController.js";

const router = Router();
router.get("/", c.get);
router.post("/items", validate({ body: addCartItemBody }), c.add);
router.patch("/items/:id", validate({ params: idParam, body: updateCartItemBody }), c.update);
router.delete("/items/:id", validate({ params: idParam }), c.remove);
router.delete("/", c.clear);
export default router;
