import * as orders from "../services/orderService.js";

export const create = async (req, res) =>
  res.status(201).json({ data: await orders.createOrder(req.db, req.user.id, req.valid.body.addressId) });
export const list = async (req, res) => res.json(await orders.listOrders(req.db, req.user.id, req.valid.query));
export const get = async (req, res) => res.json({ data: await orders.getOrder(req.db, req.user.id, req.valid.params.id) });
export const cancel = async (req, res) => res.json({ data: await orders.cancelOrder(req.db, req.user.id, req.valid.params.id) });
