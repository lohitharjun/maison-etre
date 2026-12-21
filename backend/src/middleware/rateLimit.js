import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";

const base = { standardHeaders: "draft-7", legacyHeaders: false, message: { error: { message: "Too many requests, please slow down" } } };

export const apiLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: env.RATE_LIMIT_MAX });
export const orderLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: env.ORDER_RATE_LIMIT });
