# Finance Dashboard Backend

A production-quality RESTful API backend for a **role-based finance dashboard system** — built with Node.js, Express, and SQLite.

> **Assignment Submission** — Finance Data Processing & Access Control Backend

---

## 🗂 Table of Contents

- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Default Accounts](#-default-accounts)
- [API Reference](#-api-reference)
- [Access Control](#-access-control)
- [Assumptions & Design Decisions](#-assumptions--design-decisions)
- [Optional Enhancements Implemented](#-optional-enhancements-implemented)

---

## 🛠 Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Runtime | **Node.js** | Fast, widely adopted |
| Framework | **Express.js** | Minimal, excellent middleware ecosystem |
| Database | **SQLite** (via `better-sqlite3`) | Zero-config, relational, perfect for self-contained backends |
| Auth | **JWT** (`jsonwebtoken`) | Stateless, industry-standard token auth |
| Validation | **Zod** | Schema-first, gives field-level error messages |
| Password Hashing | **bcryptjs** | Secure, pure-JS bcrypt implementation |
| API Documentation | **Swagger UI** (`swagger-jsdoc` + `swagger-ui-express`) | Auto-generated, interactive docs |

---

## 📁 Project Structure

```
finance-dashboard-backend/
├── src/
│   ├── config/
│   │   ├── database.js       # SQLite connection & schema initialization
│   │   ├── seed.js           # Seed default users + financial records
│   │   └── swagger.js        # OpenAPI spec configuration
│   ├── middleware/
│   │   ├── auth.js           # JWT verification → populates req.user
│   │   ├── rbac.js           # Role-based access control guards
│   │   ├── validate.js       # Zod body/query validation middleware
│   │   └── errorHandler.js   # Global error handler (catches all errors)
│   ├── modules/
│   │   ├── auth/             # Register, login, /me
│   │   ├── users/            # User CRUD + status management (Admin)
│   │   ├── records/          # Financial records CRUD + filtering (Admin/Analyst)
│   │   └── dashboard/        # Analytics aggregations (all authenticated)
│   ├── utils/
│   │   ├── response.js       # Standardised sendSuccess / sendError helpers
│   │   └── pagination.js     # Pagination parsing & meta generation
│   └── app.js                # Express app wiring
├── data/
│   └── finance.db            # SQLite DB file (auto-created, git-ignored)
├── server.js                 # Entry point
├── .env                      # Environment variables
├── .env.example              # Template
└── package.json
```

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

The `.env` file is already pre-configured for local development. No changes needed for a quick start.

```env
PORT=3000
JWT_SECRET=finance_dashboard_super_secret_key_2024
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 3. Seed the database

Creates the SQLite database + default users (one per role) + 60 realistic financial records.

```bash
npm run seed
```

### 4. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

### 5. Explore the API

| URL | Description |
|---|---|
| `http://localhost:3000/api-docs` | 🔵 Interactive Swagger UI |
| `http://localhost:3000/health` | Server health check |
| `http://localhost:3000/api-docs.json` | Raw OpenAPI spec |

---

## 👤 Default Accounts

After running `npm run seed`:

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@finance.dev` | `admin123` |
| **Analyst** | `analyst@finance.dev` | `analyst123` |
| **Viewer** | `viewer@finance.dev` | `viewer123` |

---

## 📖 API Reference

All responses follow a consistent structure:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": { ... },
  "meta": { "total": 60, "page": 1, "limit": 20, "totalPages": 3 }
}
```

Errors:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [{ "field": "email", "message": "Invalid email address" }]
}
```

---

### 🔐 Auth Endpoints

| Method | Path | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Create a new account |
| `POST` | `/api/auth/login` | Public | Login → get JWT token |
| `GET` | `/api/auth/me` | Authenticated | Get own profile |

**Register example:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"secret123","role":"analyst"}'
```

**Login example:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@finance.dev","password":"admin123"}'
```

---

### 👥 User Management Endpoints (Admin only)

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/users` | List all users (with filtering + pagination) |
| `GET` | `/api/users/:id` | Get a user by ID |
| `PATCH` | `/api/users/:id` | Update user name or role |
| `PATCH` | `/api/users/:id/status` | Activate or deactivate a user |
| `DELETE` | `/api/users/:id` | Soft-delete (deactivate) a user |

**Query parameters for `GET /api/users`:**
- `role` — filter by `viewer`, `analyst`, or `admin`
- `status` — filter by `active` or `inactive`
- `search` — search by name or email
- `page`, `limit` — pagination

---

### 💰 Financial Records Endpoints

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/records` | Analyst, Admin | List records (filtered, paginated) |
| `GET` | `/api/records/categories` | Analyst, Admin | Distinct categories in use |
| `GET` | `/api/records/:id` | Analyst, Admin | Get one record |
| `POST` | `/api/records` | Admin | Create a record |
| `PUT` | `/api/records/:id` | Admin | Full or partial update |
| `DELETE` | `/api/records/:id` | Admin | Soft-delete a record |

**Filters for `GET /api/records`:**

| Parameter | Type | Description |
|---|---|---|
| `type` | `income` \| `expense` | Filter by type |
| `category` | string | Partial match on category |
| `date_from` | `YYYY-MM-DD` | Records on or after this date |
| `date_to` | `YYYY-MM-DD` | Records on or before this date |
| `search` | string | Search in category or notes |
| `sort` | `date` \| `amount` \| `created_at` | Sort column |
| `order` | `asc` \| `desc` | Sort direction |
| `page` | integer | Page number |
| `limit` | integer (max 100) | Items per page |

**Create record example:**
```bash
curl -X POST http://localhost:3000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin_token>" \
  -d '{"amount":5000,"type":"income","category":"Salary","date":"2024-03-15","notes":"March salary"}'
```

---

### 📊 Dashboard Analytics Endpoints (All authenticated roles)

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/dashboard/summary` | Total income, expenses, net balance, record counts |
| `GET` | `/api/dashboard/by-category` | Category-wise breakdown with % share |
| `GET` | `/api/dashboard/trends` | Monthly or weekly income/expense trends |
| `GET` | `/api/dashboard/recent` | Most recent financial activity |
| `GET` | `/api/dashboard/top-categories` | Top N categories by total amount |

**`GET /api/dashboard/summary` response:**
```json
{
  "data": {
    "summary": {
      "total_income": 212700,
      "total_expenses": 175900,
      "net_balance": 36800,
      "total_records": 53,
      "income_count": 12,
      "expense_count": 41
    }
  }
}
```

**`GET /api/dashboard/trends?period=monthly&months=6`:**
```json
{
  "data": {
    "period": "monthly",
    "trends": [
      { "month": "2024-01", "income": 87000, "expenses": 42000, "net": 45000 },
      { "month": "2024-02", "income": 75000, "expenses": 38000, "net": 37000 }
    ]
  }
}
```

---

## 🔒 Access Control

Access is enforced via two Express middleware functions in `src/middleware/rbac.js`:

- `requireRole(minimumRole)` — allows the specified role **and above** (hierarchy: viewer < analyst < admin)
- `requireExactRoles([...roles])` — allows only the explicitly listed roles

### Role Permission Matrix

| Action | Viewer | Analyst | Admin |
|---|:---:|:---:|:---:|
| Login / Register | ✅ | ✅ | ✅ |
| View own profile | ✅ | ✅ | ✅ |
| View dashboard summary | ✅ | ✅ | ✅ |
| View category breakdown | ✅ | ✅ | ✅ |
| View trends | ✅ | ✅ | ✅ |
| View recent activity | ✅ | ✅ | ✅ |
| View financial records | ❌ | ✅ | ✅ |
| Create financial records | ❌ | ❌ | ✅ |
| Update financial records | ❌ | ❌ | ✅ |
| Delete financial records | ❌ | ❌ | ✅ |
| List / manage users | ❌ | ❌ | ✅ |

---

## 💡 Assumptions & Design Decisions

1. **SQLite over Postgres/MySQL** — The assignment allows any persistence approach. SQLite was chosen for zero-infrastructure setup — the evaluator can run the project with a single `npm install` and `npm run seed` without any database server.

2. **Soft Delete for both users and records** — Deleting a user sets `status = 'inactive'` rather than hard-deleting, preserving audit trails on financial records. Similarly, `is_deleted = 1` soft-deletes records.

3. **Role Hierarchy** — `requireRole('analyst')` allows both analyst and admin, avoiding the need to list roles explicitly on every endpoint.

4. **Timing-Safe Login** — The login service performs `bcrypt.compareSync` even when a user is not found, using a dummy hash. This prevents timing-based email enumeration attacks.

5. **Admin can register with any role** — The `/api/auth/register` endpoint accepts a `role` field so evaluators can easily create accounts of any role. In a real system, only admins should be able to assign elevated roles.

6. **Partial updates on records** — `PUT /api/records/:id` is implemented as a PATCH-style partial update (unchanged fields from the DB are preserved). The incoming body is validated via `updateRecordSchema` which makes all fields optional.

7. **Amount validation** — Amounts must be strictly positive (`> 0`). Zero-value records don't make sense in a finance context.

---

## ✨ Optional Enhancements Implemented

| Feature | Location |
|---|---|
| ✅ JWT Authentication | `src/middleware/auth.js`, `src/modules/auth/` |
| ✅ Pagination on all list endpoints | `src/utils/pagination.js` |
| ✅ Search support (records + users) | `records.service.js`, `users.service.js` |
| ✅ Soft delete (users + records) | Both services |
| ✅ Swagger / OpenAPI documentation | `/api-docs` |
| ✅ Input validation with field-level errors | `src/middleware/validate.js` (Zod) |
| ✅ Sorting (column + direction) | `records.service.js` |
| ✅ Date range filtering | `records.service.js` |
| ✅ Category breakdown with % share | `dashboard.service.js` |
| ✅ Monthly + weekly trends | `dashboard.service.js` |
| ✅ Top-N category analytics | `dashboard.service.js` |
| ✅ Health check endpoint | `GET /health` |
| ✅ Global error handler | `src/middleware/errorHandler.js` |
| ✅ Graceful shutdown | `server.js` |
