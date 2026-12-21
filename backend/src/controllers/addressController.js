import * as addresses from "../services/addressService.js";

export const list = async (req, res) => res.json({ data: await addresses.listAddresses(req.db, req.user.id) });
export const create = async (req, res) => res.status(201).json({ data: await addresses.createAddress(req.db, req.user.id, req.valid.body) });
export const update = async (req, res) =>
  res.json({ data: await addresses.updateAddress(req.db, req.user.id, req.valid.params.id, req.valid.body) });
export const remove = async (req, res) => {
  await addresses.deleteAddress(req.db, req.user.id, req.valid.params.id);
  res.status(204).end();
};
