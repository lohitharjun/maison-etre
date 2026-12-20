import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { idParam } from "../validators/common.js";
import { addressBody, addressPatchBody } from "../validators/address.js";
import * as c from "../controllers/addressController.js";

const router = Router();
router.get("/", c.list);
router.post("/", validate({ body: addressBody }), c.create);
router.patch("/:id", validate({ params: idParam, body: addressPatchBody }), c.update);
router.delete("/:id", validate({ params: idParam }), c.remove);
export default router;
