const express = require("express");
const router = express.Router();
const controller = require("./records.controller");
const { authenticate } = require("../../middleware/auth");
const { requireRole } = require("../../middleware/rbac");
const { validate, validateQuery } = require("../../middleware/validate");
const { createRecordSchema, updateRecordSchema, listRecordsQuerySchema } = require("./records.schemas");

// All records routes require at least authentication
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Financial Records
 *   description: Financial records management (income & expenses)
 */

/**
 * @swagger
 * /api/records:
 *   get:
 *     summary: List financial records with filtering, sorting, and pagination
 *     tags: [Financial Records]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [income, expense]
 *         description: Filter by record type
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category (partial match)
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *           example: "2024-01-01"
 *         description: Filter records on or after this date
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *           example: "2024-12-31"
 *         description: Filter records on or before this date
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in category or notes
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [date, amount, created_at]
 *           default: date
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Paginated list of financial records
 *       403:
 *         description: Analyst or Admin role required
 */
router.get(
  "/",
  requireRole("analyst"),
  validateQuery(listRecordsQuerySchema),
  controller.listRecords
);

/**
 * @swagger
 * /api/records/categories:
 *   get:
 *     summary: Get distinct categories in use
 *     tags: [Financial Records]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of categories
 */
router.get("/categories", requireRole("analyst"), controller.getCategories);

/**
 * @swagger
 * /api/records/{id}:
 *   get:
 *     summary: Get a single financial record by ID
 *     tags: [Financial Records]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Financial record details
 *       404:
 *         description: Record not found
 */
router.get("/:id", requireRole("analyst"), controller.getRecordById);

/**
 * @swagger
 * /api/records:
 *   post:
 *     summary: Create a new financial record
 *     tags: [Financial Records]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category, date]
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 5000.00
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *                 example: income
 *               category:
 *                 type: string
 *                 example: Salary
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2024-03-15"
 *               notes:
 *                 type: string
 *                 example: March salary payment
 *     responses:
 *       201:
 *         description: Record created successfully
 *       403:
 *         description: Admin role required
 *       422:
 *         description: Validation error
 */
router.post("/", requireRole("admin"), validate(createRecordSchema), controller.createRecord);

/**
 * @swagger
 * /api/records/{id}:
 *   put:
 *     summary: Update a financial record
 *     tags: [Financial Records]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *               category:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Record updated
 *       403:
 *         description: Admin role required
 *       404:
 *         description: Record not found
 *       422:
 *         description: Validation error
 */
router.put("/:id", requireRole("admin"), validate(updateRecordSchema), controller.updateRecord);

/**
 * @swagger
 * /api/records/{id}:
 *   delete:
 *     summary: Soft-delete a financial record
 *     tags: [Financial Records]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Record deleted (soft)
 *       403:
 *         description: Admin role required
 *       404:
 *         description: Record not found
 */
router.delete("/:id", requireRole("admin"), controller.deleteRecord);

module.exports = router;
