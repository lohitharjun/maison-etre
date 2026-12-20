import { ApiError } from "../utils/ApiError.js";

// validate({ params, query, body }) -> parsed, typed values land on req.valid.
// (Express 5 makes req.query read-only, so we never overwrite the originals.)
export const validate = (schemas) => (req, res, next) => {
  const valid = {};
  for (const part of ["params", "query", "body"]) {
    if (!schemas[part]) continue;
    const result = schemas[part].safeParse(req[part] ?? {});
    if (!result.success) {
      throw new ApiError(
        400,
        "Validation failed",
        result.error.issues.map((i) => ({ field: [part, ...i.path].join("."), message: i.message }))
      );
    }
    valid[part] = result.data;
  }
  req.valid = valid;
  next();
};
