import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { categoryParam } from "../validators/product.js";
import * as c from "../controllers/categoryController.js";

const router = Router();
router.get("/", c.list);
router.get("/:slug", validate({ params: categoryParam }), c.get);
export default router;
