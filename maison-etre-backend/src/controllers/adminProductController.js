import * as admin from "../services/adminProductService.js";

export const list = async (req, res) => res.json(await admin.listAll(req.db, req.valid.query));
export const get = async (req, res) => res.json({ data: await admin.getOne(req.db, req.valid.params.id) });
export const create = async (req, res) => res.status(201).json({ data: await admin.createProduct(req.db, req.valid.body) });
export const update = async (req, res) => res.json({ data: await admin.updateProduct(req.db, req.valid.params.id, req.valid.body) });
export const remove = async (req, res) => {
  if (req.valid.query.permanent) await admin.deleteProduct(req.db, req.valid.params.id);
  else await admin.archiveProduct(req.db, req.valid.params.id);
  res.status(204).end();
};
export const adjustStock = async (req, res) => res.json({ data: await admin.adjustStock(req.db, req.valid.params.id, req.valid.body.delta) });
export const addImage = async (req, res) => res.status(201).json({ data: await admin.addImage(req.db, req.valid.params.id, req.valid.body) });
export const deleteImage = async (req, res) =>
  res.json({ data: await admin.deleteImage(req.db, req.valid.params.id, req.valid.params.imageId) });
