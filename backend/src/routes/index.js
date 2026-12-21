import { Router } from "express";
import { publicDb, requireAuth, requireAdmin } from "../middleware/auth.js";
import me from "./me.js";
import products from "./products.js";
import categories from "./categories.js";
import cart from "./cart.js";
import addresses from "./addresses.js";
import orders from "./orders.js";
import admin from "./admin.js";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

// Public catalogue
router.use("/products", publicDb, products);
router.use("/categories", publicDb, categories);

// Signed-in customers
router.use("/me", requireAuth, me);
router.use("/cart", requireAuth, cart);
router.use("/addresses", requireAuth, addresses);
router.use("/orders", requireAuth, orders);

// Admins only
router.use("/admin", requireAuth, requireAdmin, admin);

export default router;
