import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { updateProfileBody } from "../validators/profile.js";
import * as c from "../controllers/meController.js";

const router = Router();
router.get("/", c.get);
router.patch("/", validate({ body: updateProfileBody }), c.update);
export default router;
