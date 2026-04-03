const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Finance Dashboard API",
      version: "1.0.0",
      description: `
## Finance Dashboard System — REST API

A backend API for a role-based finance dashboard with:
- **JWT Authentication**
- **Role-Based Access Control** (Viewer, Analyst, Admin)
- **Financial Records** CRUD with filtering & pagination
- **Dashboard Analytics** — summaries, trends, category breakdowns

### Roles
| Role | Permissions |
|------|------------|
| **Viewer** | Dashboard summary only |
| **Analyst** | Dashboard + read financial records |
| **Admin** | Full access including user management & record mutations |

### Authentication
Use \`/api/auth/login\` to get a token, then click **Authorize** and enter \`Bearer <token>\`.
      `,
      contact: { name: "Finance Dashboard API" },
    },
    servers: [
      { url: process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 3000}`, description: "API Server" },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Alice Admin" },
            email: { type: "string", format: "email", example: "admin@finance.dev" },
            role: { type: "string", enum: ["viewer", "analyst", "admin"] },
            status: { type: "string", enum: ["active", "inactive"] },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
          },
        },
        FinancialRecord: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            amount: { type: "number", format: "float", example: 2500.0 },
            type: { type: "string", enum: ["income", "expense"] },
            category: { type: "string", example: "Salary" },
            date: { type: "string", format: "date", example: "2024-03-15" },
            notes: { type: "string", example: "Monthly salary payment" },
            created_by: { type: "integer", example: 1 },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
          },
        },
        ApiResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: { type: "object" },
          },
        },
        PaginatedResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            data: { type: "array", items: { type: "object" } },
            meta: {
              type: "object",
              properties: {
                total: { type: "integer" },
                page: { type: "integer" },
                limit: { type: "integer" },
                totalPages: { type: "integer" },
              },
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Error description" },
            errors: { type: "array", items: { type: "object" } },
          },
        },
      },
    },
    security: [{ BearerAuth: [] }],
  },
  apis: ["./src/modules/**/*.routes.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
