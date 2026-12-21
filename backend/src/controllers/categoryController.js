import * as categories from "../services/categoryService.js";

export const list = async (req, res) => res.json({ data: await categories.listCategories(req.db) });
export const get = async (req, res) => res.json({ data: await categories.getCategory(req.db, req.valid.params.slug) });
