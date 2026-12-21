import { ApiError } from "../utils/ApiError.js";

export const notFound = (req, res) =>
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: { message: err.message, ...(err.details && { details: err.details }) } });
  }
  if (err?.type === "entity.parse.failed") return res.status(400).json({ error: { message: "Request body is not valid JSON" } });
  if (err?.type === "entity.too.large") return res.status(413).json({ error: { message: "Request body is too large" } });

  console.error(err); // full detail stays in the server log only
  res.status(500).json({ error: { message: "Something went wrong" } });
}
