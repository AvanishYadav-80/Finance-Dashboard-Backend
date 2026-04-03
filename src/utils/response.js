/**
 * Standardised API response helpers.
 * Every API response follows the shape:
 *   { success, message, data, meta? }
 */

/**
 * Send a successful 200 (or custom status) response.
 * @param {import('express').Response} res
 * @param {object} data     - Payload to return
 * @param {string} message  - Human-readable success message
 * @param {number} status   - HTTP status code (default 200)
 * @param {object} [meta]   - Optional pagination / extra metadata
 */
function sendSuccess(res, data, message = "Success", status = 200, meta = undefined) {
  const body = { success: true, message, data };
  if (meta !== undefined) body.meta = meta;
  return res.status(status).json(body);
}

/**
 * Send an error response.
 * @param {import('express').Response} res
 * @param {number} status    - HTTP status code (e.g. 400, 401, 403, 404, 422)
 * @param {string} message   - Human-readable error description
 * @param {Array}  [errors]  - Optional array of field-level errors (from validation)
 */
function sendError(res, status, message, errors = undefined) {
  const body = { success: false, message };
  if (errors !== undefined) body.errors = errors;
  return res.status(status).json(body);
}

/**
 * Send 201 Created response.
 */
function sendCreated(res, data, message = "Resource created successfully") {
  return sendSuccess(res, data, message, 201);
}

/**
 * Send 404 Not Found response.
 */
function sendNotFound(res, message = "Resource not found") {
  return sendError(res, 404, message);
}

module.exports = { sendSuccess, sendError, sendCreated, sendNotFound };
