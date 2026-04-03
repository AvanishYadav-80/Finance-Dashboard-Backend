require("dotenv").config();
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const { initDatabase } = require("./config/database");
const swaggerSpec = require("./config/swagger");
const { errorHandler } = require("./middleware/errorHandler");
const { sendSuccess, sendError } = require("./utils/response");

// Route modules
const authRoutes = require("./modules/auth/auth.routes");
const usersRoutes = require("./modules/users/users.routes");
const recordsRoutes = require("./modules/records/records.routes");
const dashboardRoutes = require("./modules/dashboard/dashboard.routes");

// ─── App Setup ────────────────────────────────────────────────────────────────
const app = express();

// Initialize database tables on startup
initDatabase();

// ─── Global Middleware ─────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Request logger (dev-friendly)
if (process.env.NODE_ENV !== "test") {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── API Documentation ─────────────────────────────────────────────────────────
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "Finance Dashboard API Docs",
    customCss: `
      .swagger-ui .topbar { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); }
      .swagger-ui .topbar-wrapper .link { content: "Finance Dashboard API"; }
    `,
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: "none",
      filter: true,
    },
  })
);

// Raw swagger spec (useful for tooling)
app.get("/api-docs.json", (_req, res) => res.json(swaggerSpec));

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  sendSuccess(
    res,
    {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || "development",
    },
    "Server is running"
  );
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/records", recordsRoutes);
app.use("/api/dashboard", dashboardRoutes);

// ─── Landing redirect ─────────────────────────────────────────────────────────
app.get("/", (_req, res) => res.redirect("/api-docs"));

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  sendError(
    res,
    404,
    `Route '${req.method} ${req.originalUrl}' not found. See /api-docs for available endpoints.`
  );
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
