const { sendError } = require("../utils/response");

/**
 * Middleware factory: validates req.body against a Zod schema.
 * Returns a structured 422 error listing all field-level validation failures.
 *
 * @param {import('zod').ZodSchema} schema
 */
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      }));

      return sendError(res, 422, "Validation failed. Please check the request body.", errors);
    }

    // Replace req.body with the parsed (and coerced) data
    req.body = result.data;
    next();
  };
}

/**
 * Middleware factory: validates req.query against a Zod schema.
 * Useful for validating and coercing query string parameters.
 *
 * @param {import('zod').ZodSchema} schema
 */
function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      }));

      return sendError(res, 422, "Invalid query parameters.", errors);
    }

    req.query = result.data;
    next();
  };
}

module.exports = { validate, validateQuery };
