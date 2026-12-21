import * as cart from "../services/cartService.js";

export const get = async (req, res) => res.json({ data: await cart.getCart(req.db, req.user.id) });
export const add = async (req, res) => res.status(201).json({ data: await cart.addItem(req.db, req.user.id, req.valid.body) });
export const update = async (req, res) =>
  res.json({ data: await cart.updateItem(req.db, req.user.id, req.valid.params.id, req.valid.body.quantity) });
export const remove = async (req, res) => res.json({ data: await cart.removeItem(req.db, req.user.id, req.valid.params.id) });
export const clear = async (req, res) => res.json({ data: await cart.clearCart(req.db, req.user.id) });
