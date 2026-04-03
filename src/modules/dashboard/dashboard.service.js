const { db } = require("../../config/database");

/**
 * High-level summary: total income, total expenses, net balance,
 * and record counts by type.
 */
function getSummary() {
  const row = db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS total_income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses,
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE -amount END), 0) AS net_balance,
         COUNT(*)                                                               AS total_records,
         SUM(CASE WHEN type = 'income'  THEN 1 ELSE 0 END)                     AS income_count,
         SUM(CASE WHEN type = 'expense' THEN 1 ELSE 0 END)                     AS expense_count
       FROM financial_records
       WHERE is_deleted = 0`
    )
    .get();

  return {
    total_income: round(row.total_income),
    total_expenses: round(row.total_expenses),
    net_balance: round(row.net_balance),
    total_records: row.total_records,
    income_count: row.income_count,
    expense_count: row.expense_count,
  };
}

/**
 * Category-wise breakdown of income and expenses.
 * Returns each category's total amount, type, and percentage of its type total.
 */
function getCategoryBreakdown(type) {
  const whereType = type ? `AND type = '${type === "income" ? "income" : "expense"}'` : "";

  const totalsRow = db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS total_income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses
       FROM financial_records WHERE is_deleted = 0`
    )
    .get();

  const rows = db
    .prepare(
      `SELECT
         category,
         type,
         COALESCE(SUM(amount), 0) AS total,
         COUNT(*) AS record_count
       FROM financial_records
       WHERE is_deleted = 0 ${whereType}
       GROUP BY category, type
       ORDER BY total DESC`
    )
    .all();

  return rows.map((r) => {
    const typeTotal = r.type === "income" ? totalsRow.total_income : totalsRow.total_expenses;
    const percentage = typeTotal > 0 ? round((r.total / typeTotal) * 100) : 0;
    return {
      category: r.category,
      type: r.type,
      total: round(r.total),
      record_count: r.record_count,
      percentage,
    };
  });
}

/**
 * Monthly trend data for the past N months.
 * Returns income, expenses, and net for each month.
 *
 * @param {number} months  Number of past months to return (default 12)
 */
function getMonthlyTrends(months = 12) {
  const rows = db
    .prepare(
      `SELECT
         strftime('%Y-%m', date) AS month,
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses,
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE -amount END), 0) AS net
       FROM financial_records
       WHERE is_deleted = 0
         AND date >= date('now', '-${months} months')
       GROUP BY strftime('%Y-%m', date)
       ORDER BY month ASC`
    )
    .all();

  return rows.map((r) => ({
    month: r.month,
    income: round(r.income),
    expenses: round(r.expenses),
    net: round(r.net),
  }));
}

/**
 * Weekly trend data for the past N weeks.
 */
function getWeeklyTrends(weeks = 8) {
  const rows = db
    .prepare(
      `SELECT
         strftime('%Y-W%W', date) AS week,
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses,
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE -amount END), 0) AS net
       FROM financial_records
       WHERE is_deleted = 0
         AND date >= date('now', '-${weeks} weeks')
       GROUP BY strftime('%Y-W%W', date)
       ORDER BY week ASC`
    )
    .all();

  return rows.map((r) => ({
    week: r.week,
    income: round(r.income),
    expenses: round(r.expenses),
    net: round(r.net),
  }));
}

/**
 * The N most recently added financial records.
 * @param {number} limit
 */
function getRecentActivity(limit = 10) {
  return db
    .prepare(
      `SELECT r.id, r.amount, r.type, r.category, r.date, r.notes, r.created_at,
              u.name AS created_by_name
       FROM financial_records r
       LEFT JOIN users u ON r.created_by = u.id
       WHERE r.is_deleted = 0
       ORDER BY r.created_at DESC
       LIMIT ?`
    )
    .all(limit);
}

/**
 * Top N categories by total spend/earn.
 * @param {string} type  'income' | 'expense'
 * @param {number} limit
 */
function getTopCategories(type, limit = 5) {
  return db
    .prepare(
      `SELECT category, SUM(amount) AS total, COUNT(*) AS record_count
       FROM financial_records
       WHERE is_deleted = 0 AND type = ?
       GROUP BY category
       ORDER BY total DESC
       LIMIT ?`
    )
    .all(type, limit)
    .map((r) => ({ ...r, total: round(r.total) }));
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function round(n) {
  return Math.round((n ?? 0) * 100) / 100;
}

module.exports = {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getWeeklyTrends,
  getRecentActivity,
  getTopCategories,
};
