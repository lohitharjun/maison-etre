import * as products from "../services/productService.js";

export const list = async (req, res) => res.json(await products.listProducts(req.db, req.valid.query));
export const get = async (req, res) => res.json({ data: await products.getProduct(req.db, req.valid.params.idOrSlug) });
export const related = async (req, res) => res.json({ data: await products.relatedProducts(req.db, req.valid.params.idOrSlug) });
