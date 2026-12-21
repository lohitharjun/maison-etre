import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { listProductsQuery, productParam } from "../validators/product.js";
import * as c from "../controllers/productController.js";

const router = Router();
router.get("/", validate({ query: listProductsQuery }), c.list);
router.get("/:idOrSlug", validate({ params: productParam }), c.get);
router.get("/:idOrSlug/related", validate({ params: productParam }), c.related);
export default router;
