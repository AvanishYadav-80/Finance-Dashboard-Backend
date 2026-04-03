const express = require("express");
const router = express.Router();
const controller = require("./dashboard.controller");
const { authenticate } = require("../../middleware/auth");

// All dashboard routes require authentication — any role can access
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Aggregated analytics and summary data (all authenticated users)
 */

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get overall financial summary (income, expenses, net balance)
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Financial summary totals
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Dashboard summary retrieved successfully
 *               data:
 *                 summary:
 *                   total_income: 85000
 *                   total_expenses: 42000
 *                   net_balance: 43000
 *                   total_records: 120
 *                   income_count: 48
 *                   expense_count: 72
 */
router.get("/summary", controller.getSummary);

/**
 * @swagger
 * /api/dashboard/by-category:
 *   get:
 *     summary: Get income and expense totals grouped by category
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [income, expense]
 *         description: Optional — filter to only income or only expense categories
 *     responses:
 *       200:
 *         description: Category breakdown with totals and percentages
 */
router.get("/by-category", controller.getCategoryBreakdown);

/**
 * @swagger
 * /api/dashboard/trends:
 *   get:
 *     summary: Get income/expense trend data by month or week
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [monthly, weekly]
 *           default: monthly
 *         description: Aggregation period
 *       - in: query
 *         name: months
 *         schema:
 *           type: integer
 *           default: 12
 *         description: Number of past months (when period=monthly, max 24)
 *       - in: query
 *         name: weeks
 *         schema:
 *           type: integer
 *           default: 8
 *         description: Number of past weeks (when period=weekly, max 52)
 *     responses:
 *       200:
 *         description: Trend data — income, expenses, and net per period
 */
router.get("/trends", controller.getTrends);

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     summary: Get the most recent financial activity
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of records to return (max 50)
 *     responses:
 *       200:
 *         description: Recent financial records
 */
router.get("/recent", controller.getRecentActivity);

/**
 * @swagger
 * /api/dashboard/top-categories:
 *   get:
 *     summary: Get top N categories by total amount
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [income, expense]
 *           default: expense
 *         description: Whether to rank income or expense categories
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 5
 *         description: Number of top categories to return (max 20)
 *     responses:
 *       200:
 *         description: Top categories with totals and record counts
 */
router.get("/top-categories", controller.getTopCategories);

module.exports = router;
