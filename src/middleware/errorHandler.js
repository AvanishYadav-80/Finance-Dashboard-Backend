const { sendError } = require("../utils/response");

/**
 * Global error-handling middleware.
 * Must have exactly 4 parameters so Express recognises it as an error handler.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(`[${new Date().toISOString()}] ERROR:`, err.message, "\n", err.stack);

  // SQLite unique constraint violation (e.g. duplicate email)
  if (err.code === "SQLITE_CONSTRAINT_UNIQUE" || err.message?.includes("UNIQUE constraint failed")) {
    const field = err.message?.match(/\.(\w+)$/)?.[1] ?? "field";
    return sendError(res, 409, `A record with this ${field} already exists.`);
  }

  // SQLite general DB error
  if (err.code?.startsWith("SQLITE_")) {
    return sendError(res, 500, "A database error occurred. Please try again.");
  }

  // Express JSON parse errors
  if (err.type === "entity.parse.failed") {
    return sendError(res, 400, "Invalid JSON in request body.");
  }

  // Generic server error — don't leak internals in production
  const isDev = process.env.NODE_ENV !== "production";
  return res.status(err.status ?? 500).json({
    success: false,
    message: err.message ?? "An unexpected server error occurred.",
    ...(isDev && { stack: err.stack }),
  });
}

module.exports = { errorHandler };
