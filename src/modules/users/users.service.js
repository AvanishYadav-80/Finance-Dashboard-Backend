const { db } = require("../../config/database");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

const SAFE_USER_FIELDS = "id, name, email, role, status, created_at, updated_at";

/**
 * Get a paginated list of all users with optional filtering.
 * @param {object} query
 */
function getAllUsers(query = {}) {
  const { page, limit, offset } = parsePagination(query);

  const conditions = [];
  const params = [];

  if (query.role) {
    conditions.push("role = ?");
    params.push(query.role);
  }

  if (query.status) {
    conditions.push("status = ?");
    params.push(query.status);
  }

  if (query.search) {
    conditions.push("(name LIKE ? OR email LIKE ?)");
    const term = `%${query.search}%`;
    params.push(term, term);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const total = db
    .prepare(`SELECT COUNT(*) as count FROM users ${whereClause}`)
    .get(...params).count;

  const users = db
    .prepare(
      `SELECT ${SAFE_USER_FIELDS} FROM users ${whereClause}
       ORDER BY created_at DESC LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return { users, meta: buildPaginationMeta(total, page, limit) };
}

/**
 * Get a single user by ID.
 */
function getUserById(id) {
  return db
    .prepare(`SELECT ${SAFE_USER_FIELDS} FROM users WHERE id = ?`)
    .get(id);
}

/**
 * Update user name and/or role.
 */
function updateUser(id, data) {
  const user = getUserById(id);
  if (!user) return null;

  const fields = [];
  const values = [];

  if (data.name !== undefined) { fields.push("name = ?"); values.push(data.name); }
  if (data.role !== undefined) { fields.push("role = ?"); values.push(data.role); }

  if (fields.length === 0) return user; // Nothing to update

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`).run(...values);

  return getUserById(id);
}

/**
 * Update a user's active/inactive status.
 */
function updateUserStatus(id, status) {
  const user = getUserById(id);
  if (!user) return null;

  db.prepare("UPDATE users SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);

  return getUserById(id);
}

/**
 * Soft-delete a user — sets status to inactive.
 * Note: We don't hard-delete users to preserve financial record audit trails.
 */
function deleteUser(id, requesterId) {
  if (id === requesterId) {
    const err = new Error("You cannot delete your own account.");
    err.status = 400;
    throw err;
  }

  const user = getUserById(id);
  if (!user) return null;

  db.prepare("UPDATE users SET status = 'inactive', updated_at = datetime('now') WHERE id = ?").run(id);
  return { deleted: true, userId: id };
}

module.exports = { getAllUsers, getUserById, updateUser, updateUserStatus, deleteUser };
