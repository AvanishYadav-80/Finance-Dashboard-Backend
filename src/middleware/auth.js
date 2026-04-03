const jwt = require("jsonwebtoken");
const { db } = require("../config/database");
const { sendError } = require("../utils/response");

/**
 * Middleware: Verify JWT and attach the authenticated user to req.user.
 * Rejects if the token is missing, malformed, expired, or the user account
 * is inactive / deleted.
 */
function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(res, 401, "Authentication required. Provide a Bearer token.");
    }

    const token = authHeader.split(" ")[1];
    let payload;

    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const message =
        err.name === "TokenExpiredError"
          ? "Token has expired. Please log in again."
          : "Invalid token. Please log in again.";
      return sendError(res, 401, message);
    }

    // Reload user from DB to pick up any role/status changes after token issuance
    const user = db
      .prepare("SELECT id, name, email, role, status FROM users WHERE id = ?")
      .get(payload.userId);

    if (!user) {
      return sendError(res, 401, "User account not found.");
    }

    if (user.status === "inactive") {
      return sendError(res, 403, "Your account has been deactivated. Contact an admin.");
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { authenticate };
