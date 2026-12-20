import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { idParam } from "../validators/common.js";
import {
  adminListQuery, createProductBody, updateProductBody, addImageBody, imageParams,
  deleteProductQuery, stockAdjustBody, adminOrdersQuery, orderStatusBody,
} from "../validators/admin.js";
import * as products from "../controllers/adminProductController.js";
import * as orders from "../controllers/adminOrderController.js";

const router = Router();

router.get("/dashboard", orders.stats);

router.get("/products", validate({ query: adminListQuery }), products.list);
router.post("/products", validate({ body: createProductBody }), products.create);
router.get("/products/:id", validate({ params: idParam }), products.get);
router.patch("/products/:id", validate({ params: idParam, body: updateProductBody }), products.update);
router.delete("/products/:id", validate({ params: idParam, query: deleteProductQuery }), products.remove);
router.post("/products/:id/stock", validate({ params: idParam, body: stockAdjustBody }), products.adjustStock);
router.post("/products/:id/images", validate({ params: idParam, body: addImageBody }), products.addImage);
router.delete("/products/:id/images/:imageId", validate({ params: imageParams }), products.deleteImage);

router.get("/orders", validate({ query: adminOrdersQuery }), orders.list);
router.get("/orders/:id", validate({ params: idParam }), orders.get);
router.patch("/orders/:id/status", validate({ params: idParam, body: orderStatusBody }), orders.setStatus);

export default router;
