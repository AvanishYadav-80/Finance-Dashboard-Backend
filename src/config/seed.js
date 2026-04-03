/**
 * Seed Script — Finance Dashboard Backend
 *
 * Creates:
 *   - 3 default users (one per role)
 *   - 60 realistic financial records spread across 12 months
 *
 * Usage: npm run seed
 *
 * SAFE TO RE-RUN: existing seed data is cleared before re-seeding.
 */

require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const bcrypt = require("bcryptjs");
const { db, initDatabase } = require("./database");

initDatabase();

// ─── Default Users ────────────────────────────────────────────────────────────
const DEFAULT_USERS = [
  {
    name: "Alice Admin",
    email: "admin@finance.dev",
    password: "admin123",
    role: "admin",
  },
  {
    name: "Anna Analyst",
    email: "analyst@finance.dev",
    password: "analyst123",
    role: "analyst",
  },
  {
    name: "Victor Viewer",
    email: "viewer@finance.dev",
    password: "viewer123",
    role: "viewer",
  },
];

// ─── Sample Financial Records ─────────────────────────────────────────────────
const INCOME_RECORDS = [
  { amount: 75000, category: "Salary",        notes: "Monthly salary — engineering role" },
  { amount: 12000, category: "Freelance",     notes: "Web development project" },
  { amount: 8500,  category: "Freelance",     notes: "UI/UX consulting" },
  { amount: 5000,  category: "Investment",    notes: "Stock dividend payout" },
  { amount: 3200,  category: "Rental Income", notes: "Office space sublease" },
  { amount: 1800,  category: "Dividend",      notes: "Mutual fund dividend" },
  { amount: 9000,  category: "Freelance",     notes: "Mobile app development" },
  { amount: 2500,  category: "Investment",    notes: "Capital gains — equity" },
  { amount: 75000, category: "Salary",        notes: "Monthly salary — engineering role" },
  { amount: 6000,  category: "Freelance",     notes: "Backend API development" },
  { amount: 3500,  category: "Rental Income", notes: "Parking space rental" },
  { amount: 1200,  category: "Dividend",      notes: "ETF quarterly dividend" },
];

const EXPENSE_RECORDS = [
  { amount: 22000, category: "Rent",           notes: "Monthly office rent" },
  { amount: 8500,  category: "Utilities",      notes: "Electricity, internet, water" },
  { amount: 6200,  category: "Food & Dining",  notes: "Team lunches and groceries" },
  { amount: 4800,  category: "Transport",      notes: "Cab and fuel expenses" },
  { amount: 3200,  category: "Software",       notes: "SaaS subscriptions — design tools" },
  { amount: 2100,  category: "Marketing",      notes: "Social media ads" },
  { amount: 1800,  category: "Healthcare",     notes: "Health insurance premium" },
  { amount: 1500,  category: "Education",      notes: "Online course subscription" },
  { amount: 950,   category: "Office Supplies",notes: "Stationery and printer ink" },
  { amount: 3800,  category: "Travel",         notes: "Client site visit — flight & hotel" },
  { amount: 2600,  category: "Shopping",       notes: "Equipment and accessories" },
  { amount: 1100,  category: "Entertainment",  notes: "Team outing" },
  { amount: 22000, category: "Rent",           notes: "Monthly office rent" },
  { amount: 7500,  category: "Utilities",      notes: "Server hosting costs" },
  { amount: 5000,  category: "Food & Dining",  notes: "Monthly grocery run" },
  { amount: 4200,  category: "Transport",      notes: "Metro and app cabs" },
  { amount: 2900,  category: "Software",       notes: "Cloud service subscriptions" },
  { amount: 1700,  category: "Insurance",      notes: "Liability insurance" },
  { amount: 1400,  category: "Education",      notes: "Technical books and courses" },
  { amount: 800,   category: "Office Supplies",notes: "Desk accessories" },
  { amount: 2200,  category: "Marketing",      notes: "Email campaign costs" },
  { amount: 3100,  category: "Travel",         notes: "Conference attendance" },
  { amount: 1900,  category: "Healthcare",     notes: "Dental and eye care" },
  { amount: 4500,  category: "Shopping",       notes: "Hardware upgrades" },
  { amount: 900,   category: "Entertainment",  notes: "Streaming and events" },
  { amount: 600,   category: "Miscellaneous",  notes: "Miscellaneous small expenses" },
  { amount: 1300,  category: "Miscellaneous",  notes: "Gifts and ad-hoc costs" },
  { amount: 22000, category: "Rent",           notes: "Monthly office rent" },
  { amount: 9000,  category: "Utilities",      notes: "Cloud and hosting bills" },
  { amount: 5800,  category: "Food & Dining",  notes: "Catering for events" },
  { amount: 3900,  category: "Transport",      notes: "Vehicle maintenance" },
  { amount: 2800,  category: "Software",       notes: "New tool licenses" },
  { amount: 4100,  category: "Marketing",      notes: "Print and digital marketing" },
  { amount: 2000,  category: "Healthcare",     notes: "Team wellness program" },
  { amount: 1600,  category: "Education",      notes: "Workshop attendance" },
  { amount: 700,   category: "Office Supplies",notes: "Whiteboard and supplies" },
  { amount: 5200,  category: "Travel",         notes: "International client meeting" },
  { amount: 3300,  category: "Shopping",       notes: "Furniture for new desk space" },
  { amount: 1200,  category: "Entertainment",  notes: "Client dinner" },
  { amount: 800,   category: "Miscellaneous",  notes: "Bank charges and fees" },
  { amount: 2400,  category: "Insurance",      notes: "Equipment insurance renewal" },
];

// ─── Seed Logic ───────────────────────────────────────────────────────────────
function seedUsers() {
  console.log("🌱 Seeding users...");

  // Clear existing seed users (by email)
  const deleteStmt = db.prepare("DELETE FROM users WHERE email = ?");
  DEFAULT_USERS.forEach((u) => deleteStmt.run(u.email));

  const insertStmt = db.prepare(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)"
  );

  const insertMany = db.transaction((users) => {
    for (const user of users) {
      const hash = bcrypt.hashSync(user.password, 10);
      insertStmt.run(user.name, user.email, hash, user.role);
    }
  });

  insertMany(DEFAULT_USERS);

  const adminUser = db.prepare("SELECT id FROM users WHERE email = ?").get("admin@finance.dev");
  console.log(`   ✅ Created ${DEFAULT_USERS.length} users`);
  return adminUser.id;
}

function seedRecords(adminId) {
  console.log("🌱 Seeding financial records...");

  // Clear all existing records
  db.prepare("DELETE FROM financial_records").run();

  const insertStmt = db.prepare(
    "INSERT INTO financial_records (amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)"
  );

  // Distribute records across the past 12 months with varied dates
  const now = new Date();

  function randomDateInMonth(monthsAgo) {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
    const day = Math.floor(Math.random() * 28) + 1; // 1-28 to stay safe
    d.setDate(day);
    return d.toISOString().split("T")[0];
  }

  const insertAll = db.transaction(() => {
    INCOME_RECORDS.forEach((r, i) => {
      const monthsAgo = Math.floor(i / 2) % 12;
      insertStmt.run(r.amount, "income", r.category, randomDateInMonth(monthsAgo), r.notes, adminId);
    });

    EXPENSE_RECORDS.forEach((r, i) => {
      const monthsAgo = Math.floor(i / 4) % 12;
      insertStmt.run(r.amount, "expense", r.category, randomDateInMonth(monthsAgo), r.notes, adminId);
    });
  });

  insertAll();

  const count = db.prepare("SELECT COUNT(*) as c FROM financial_records").get().c;
  console.log(`   ✅ Created ${count} financial records`);
}

function printSummary() {
  const summary = db
    .prepare(
      `SELECT
         SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS total_income,
         SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expenses
       FROM financial_records WHERE is_deleted = 0`
    )
    .get();

  console.log("");
  console.log("╔═══════════════════════════════════════════════════╗");
  console.log("║              Seed Complete  ✅                     ║");
  console.log("╠═══════════════════════════════════════════════════╣");
  console.log("║  Default Accounts                                  ║");
  console.log("║  ─────────────────────────────────────────────  ║");
  console.log("║  admin@finance.dev     /  admin123    (Admin)     ║");
  console.log("║  analyst@finance.dev   /  analyst123  (Analyst)   ║");
  console.log("║  viewer@finance.dev    /  viewer123   (Viewer)    ║");
  console.log("╠═══════════════════════════════════════════════════╣");
  console.log(`║  Total Income   : ₹${String(summary.total_income).padEnd(28)}║`);
  console.log(`║  Total Expenses : ₹${String(summary.total_expenses).padEnd(28)}║`);
  console.log(`║  Net Balance    : ₹${String(summary.total_income - summary.total_expenses).padEnd(28)}║`);
  console.log("╚═══════════════════════════════════════════════════╝");
  console.log("");
}

// ─── Run ──────────────────────────────────────────────────────────────────────
try {
  const adminId = seedUsers();
  seedRecords(adminId);
  printSummary();
  process.exit(0);
} catch (err) {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
}
