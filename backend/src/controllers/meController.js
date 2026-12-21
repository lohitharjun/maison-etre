import * as profiles from "../services/profileService.js";

export const get = async (req, res) => res.json({ data: await profiles.getProfile(req.db, req.user) });
export const update = async (req, res) => res.json({ data: await profiles.updateProfile(req.db, req.user, req.valid.body) });
