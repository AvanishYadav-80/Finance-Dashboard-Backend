const { sendError } = require("../utils/response");

// Role hierarchy: higher index = higher privilege
const ROLE_HIERARCHY = { viewer: 0, analyst: 1, admin: 2 };

/**
 * Middleware factory: restrict access to users who have AT LEAST the given role.
 * Usage: requireRole('analyst')  — allows analyst and admin
 *        requireRole('admin')    — allows admin only
 *
 * @param {string} minimumRole - 'viewer' | 'analyst' | 'admin'
 */
function requireRole(minimumRole) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, "Authentication required.");
    }

    const userLevel = ROLE_HIERARCHY[req.user.role] ?? -1;
    const requiredLevel = ROLE_HIERARCHY[minimumRole] ?? 99;

    if (userLevel < requiredLevel) {
      return sendError(
        res,
        403,
        `Access denied. This action requires '${minimumRole}' role or higher. Your role: '${req.user.role}'.`
      );
    }

    next();
  };
}

/**
 * Middleware factory: restrict access to EXACTLY the listed roles.
 * Usage: requireExactRoles(['admin', 'analyst'])
 *
 * @param {string[]} roles
 */
function requireExactRoles(roles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, "Authentication required.");
    }

    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Access denied. Allowed roles: ${roles.join(", ")}. Your role: '${req.user.role}'.`
      );
    }

    next();
  };
}

module.exports = { requireRole, requireExactRoles };
