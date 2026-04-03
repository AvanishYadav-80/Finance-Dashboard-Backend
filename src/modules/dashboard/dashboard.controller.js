const dashboardService = require("./dashboard.service");
const { sendSuccess, sendError } = require("../../utils/response");

function getSummary(req, res, next) {
  try {
    const summary = dashboardService.getSummary();
    return sendSuccess(res, { summary }, "Dashboard summary retrieved successfully");
  } catch (err) {
    next(err);
  }
}

function getCategoryBreakdown(req, res, next) {
  try {
    const { type } = req.query;

    if (type && !["income", "expense"].includes(type)) {
      return sendError(res, 400, "Type filter must be 'income' or 'expense'");
    }

    const breakdown = dashboardService.getCategoryBreakdown(type);
    return sendSuccess(res, { breakdown }, "Category breakdown retrieved successfully");
  } catch (err) {
    next(err);
  }
}

function getTrends(req, res, next) {
  try {
    const { period = "monthly", months, weeks } = req.query;

    if (!["monthly", "weekly"].includes(period)) {
      return sendError(res, 400, "Period must be 'monthly' or 'weekly'");
    }

    let trends;
    if (period === "monthly") {
      const m = Math.min(Math.max(parseInt(months, 10) || 12, 1), 24);
      trends = dashboardService.getMonthlyTrends(m);
    } else {
      const w = Math.min(Math.max(parseInt(weeks, 10) || 8, 1), 52);
      trends = dashboardService.getWeeklyTrends(w);
    }

    return sendSuccess(res, { period, trends }, "Trend data retrieved successfully");
  } catch (err) {
    next(err);
  }
}

function getRecentActivity(req, res, next) {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const activities = dashboardService.getRecentActivity(limit);
    return sendSuccess(res, { activities }, "Recent activity retrieved successfully");
  } catch (err) {
    next(err);
  }
}

function getTopCategories(req, res, next) {
  try {
    const { type = "expense", limit } = req.query;

    if (!["income", "expense"].includes(type)) {
      return sendError(res, 400, "Type must be 'income' or 'expense'");
    }

    const n = Math.min(Math.max(parseInt(limit, 10) || 5, 1), 20);
    const categories = dashboardService.getTopCategories(type, n);

    return sendSuccess(
      res,
      { type, categories },
      `Top ${type} categories retrieved successfully`
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { getSummary, getCategoryBreakdown, getTrends, getRecentActivity, getTopCategories };
