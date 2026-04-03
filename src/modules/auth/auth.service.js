const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { db } = require("../../config/database");

const SALT_ROUNDS = 10;

/**
 * Register a new user.
 * @param {{ name, email, password, role }} data
 * @returns {{ user, token }}
 */
function register({ name, email, password, role }) {
  // Check for duplicate email
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    const err = new Error("An account with this email already exists.");
    err.status = 409;
    throw err;
  }

  const hashedPassword = bcrypt.hashSync(password, SALT_ROUNDS);

  const result = db
    .prepare(
      `INSERT INTO users (name, email, password, role)
       VALUES (?, ?, ?, ?)`
    )
    .run(name, email, hashedPassword, role);

  const user = db
    .prepare("SELECT id, name, email, role, status, created_at FROM users WHERE id = ?")
    .get(result.lastInsertRowid);

  const token = generateToken(user.id, user.role);

  return { user, token };
}

/**
 * Authenticate a user with email + password.
 * @param {{ email, password }} credentials
 * @returns {{ user, token }}
 */
function login({ email, password }) {
  const user = db
    .prepare("SELECT id, name, email, password, role, status FROM users WHERE email = ?")
    .get(email);

  // Use constant-time comparison even for "not found" to prevent timing attacks
  const dummyHash = "$2a$10$invalidhashfortimingattackprevention1234567890abcdef";
  const hashToCompare = user ? user.password : dummyHash;
  const isValid = bcrypt.compareSync(password, hashToCompare);

  if (!user || !isValid) {
    const err = new Error("Invalid email or password.");
    err.status = 401;
    throw err;
  }

  if (user.status === "inactive") {
    const err = new Error("Your account has been deactivated. Please contact an admin.");
    err.status = 403;
    throw err;
  }

  const token = generateToken(user.id, user.role);

  // Remove password from returned object
  const { password: _pw, ...safeUser } = user;
  return { user: safeUser, token };
}

/**
 * Get the current authenticated user's profile.
 * @param {number} userId
 */
function getMe(userId) {
  return db
    .prepare("SELECT id, name, email, role, status, created_at, updated_at FROM users WHERE id = ?")
    .get(userId);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateToken(userId, role) {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

module.exports = { register, login, getMe };
