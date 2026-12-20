import * as orders from "../services/adminOrderService.js";
import * as dashboard from "../services/adminDashboardService.js";

export const stats = async (req, res) => res.json({ data: await dashboard.getDashboard(req.db) });
export const list = async (req, res) => res.json(await orders.listOrders(req.db, req.valid.query));
export const get = async (req, res) => res.json({ data: await orders.getOrder(req.db, req.valid.params.id) });
export const setStatus = async (req, res) => res.json({ data: await orders.setStatus(req.db, req.valid.params.id, req.valid.body.status) });
