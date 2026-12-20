import { ApiError } from "./ApiError.js";

// Postgres / PostgREST error codes -> friendly API errors. Anything unknown becomes a 500
// (logged server-side, generic message to the client).
const MAP = {
  "23505": [409, "That already exists"],
  "23503": [409, "A related record was not found or is still in use"],
  "23514": [400, "A value is out of the allowed range"],
  "22P02": [400, "Invalid value"],
  "42501": [403, "You don't have permission to do that"],
  "28000": [401, "Not authenticated"],
};

export function check(error) {
  if (!error) return;
  if (error.code === "P0001") throw new ApiError(409, error.message); // business-rule messages raised by our SQL functions
  if (error.code === "P0002") throw new ApiError(404, error.message);
  const mapped = MAP[error.code];
  if (mapped) throw new ApiError(mapped[0], mapped[1]);
  throw error;
}
