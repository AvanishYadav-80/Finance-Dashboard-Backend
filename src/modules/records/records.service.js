const { db } = require("../../config/database");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

const ALLOWED_SORT_COLUMNS = {
  date: "date",
  amount: "amount",
  created_at: "created_at",
};

/**
 * List financial records with filters, sorting, and pagination.
 * Only returns records where is_deleted = 0.
 */
function listRecords(query = {}) {
  const { page, limit, offset } = parsePagination(query);
  const sortCol = ALLOWED_SORT_COLUMNS[query.sort] ?? "date";
  const sortDir = query.order === "asc" ? "ASC" : "DESC";

  const conditions = ["r.is_deleted = 0"];
  const params = [];

  if (query.type) {
    conditions.push("r.type = ?");
    params.push(query.type);
  }

  if (query.category) {
    conditions.push("r.category LIKE ?");
    params.push(`%${query.category}%`);
  }

  if (query.date_from) {
    conditions.push("r.date >= ?");
    params.push(query.date_from);
  }

  if (query.date_to) {
    conditions.push("r.date <= ?");
    params.push(query.date_to);
  }

  if (query.search) {
    conditions.push("(r.category LIKE ? OR r.notes LIKE ?)");
    const term = `%${query.search}%`;
    params.push(term, term);
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const total = db
    .prepare(`SELECT COUNT(*) as count FROM financial_records r ${whereClause}`)
    .get(...params).count;

  const records = db
    .prepare(
      `SELECT r.*, u.name as created_by_name, u.email as created_by_email
       FROM financial_records r
       LEFT JOIN users u ON r.created_by = u.id
       ${whereClause}
       ORDER BY r.${sortCol} ${sortDir}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return { records, meta: buildPaginationMeta(total, page, limit) };
}

/**
 * Get a single record by ID (excludes soft-deleted).
 */
function getRecordById(id) {
  return db
    .prepare(
      `SELECT r.*, u.name as created_by_name, u.email as created_by_email
       FROM financial_records r
       LEFT JOIN users u ON r.created_by = u.id
       WHERE r.id = ? AND r.is_deleted = 0`
    )
    .get(id);
}

/**
 * Create a new financial record.
 */
function createRecord({ amount, type, category, date, notes }, userId) {
  const result = db
    .prepare(
      `INSERT INTO financial_records (amount, type, category, date, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(amount, type, category, date, notes ?? "", userId);

  return getRecordById(result.lastInsertRowid);
}

/**
 * Update an existing record's fields (partial update).
 */
function updateRecord(id, data) {
  const record = getRecordById(id);
  if (!record) return null;

  const fields = [];
  const values = [];

  if (data.amount !== undefined) { fields.push("amount = ?"); values.push(data.amount); }
  if (data.type !== undefined)   { fields.push("type = ?");   values.push(data.type);   }
  if (data.category !== undefined) { fields.push("category = ?"); values.push(data.category); }
  if (data.date !== undefined)   { fields.push("date = ?");   values.push(data.date);   }
  if (data.notes !== undefined)  { fields.push("notes = ?");  values.push(data.notes);  }

  if (fields.length === 0) return record;

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE financial_records SET ${fields.join(", ")} WHERE id = ?`).run(...values);

  return getRecordById(id);
}

/**
 * Soft-delete a record by setting is_deleted = 1.
 */
function deleteRecord(id) {
  const record = getRecordById(id);
  if (!record) return null;

  db.prepare(
    "UPDATE financial_records SET is_deleted = 1, updated_at = datetime('now') WHERE id = ?"
  ).run(id);

  return { deleted: true, recordId: id };
}

/**
 * Get distinct categories in use (for filter dropdowns etc.).
 */
function getCategories() {
  return db
    .prepare("SELECT DISTINCT category FROM financial_records WHERE is_deleted = 0 ORDER BY category")
    .all()
    .map((r) => r.category);
}

module.exports = { listRecords, getRecordById, createRecord, updateRecord, deleteRecord, getCategories };
