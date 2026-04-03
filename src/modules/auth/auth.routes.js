const express = require("express");
const router = express.Router();
const controller = require("./auth.controller");
const { validate } = require("../../middleware/validate");
const { authenticate } = require("../../middleware/auth");
const { registerSchema, loginSchema } = require("./auth.schemas");

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication and session management
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user account
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Alice Admin
 *               email:
 *                 type: string
 *                 format: email
 *                 example: alice@finance.dev
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: secret123
 *               role:
 *                 type: string
 *                 enum: [viewer, analyst, admin]
 *                 default: viewer
 *                 example: admin
 *     responses:
 *       201:
 *         description: Account created — returns user profile and JWT token
 *       409:
 *         description: Email already registered
 *       422:
 *         description: Validation error
 */
router.post("/register", validate(registerSchema), controller.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login and obtain a JWT token
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@finance.dev
 *               password:
 *                 type: string
 *                 example: admin123
 *     responses:
 *       200:
 *         description: Login successful — returns user profile and JWT token
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Account inactive
 */
router.post("/login", validate(loginSchema), controller.login);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get the currently authenticated user's profile
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 *       401:
 *         description: Not authenticated
 */
router.get("/me", authenticate, controller.getMe);

module.exports = router;
