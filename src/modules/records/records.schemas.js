const { z } = require("zod");

const CATEGORIES = [
  "Salary", "Freelance", "Investment", "Rental Income", "Dividend",
  "Food & Dining", "Transport", "Utilities", "Rent", "Healthcare",
  "Entertainment", "Education", "Shopping", "Insurance", "Travel",
  "Office Supplies", "Software", "Marketing", "Miscellaneous",
];

const createRecordSchema = z.object({
  amount: z
    .number({ required_error: "Amount is required", invalid_type_error: "Amount must be a number" })
    .positive("Amount must be a positive number")
    .max(999_999_999, "Amount exceeds maximum allowed value"),

  type: z.enum(["income", "expense"], {
    errorMap: (issue) => {
      if (issue.code === "invalid_type" && issue.received === "undefined") {
        return { message: "Type is required" };
      }
      return { message: "Type must be 'income' or 'expense'" };
    },
  }),

  category: z
    .string({ required_error: "Category is required" })
    .trim()
    .min(1, "Category cannot be empty")
    .max(100, "Category cannot exceed 100 characters"),

  date: z
    .string({ required_error: "Date is required" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .refine((val) => !isNaN(Date.parse(val)), "Date must be a valid calendar date"),

  notes: z
    .string()
    .max(500, "Notes cannot exceed 500 characters")
    .optional()
    .default(""),
});

const updateRecordSchema = createRecordSchema.partial().strict();

const listRecordsQuerySchema = z.object({
  type: z.enum(["income", "expense"]).optional(),
  category: z.string().trim().optional(),
  date_from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "date_from must be YYYY-MM-DD")
    .optional(),
  date_to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "date_to must be YYYY-MM-DD")
    .optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  sort: z.enum(["date", "amount", "created_at"]).optional().default("date"),
  order: z.enum(["asc", "desc"]).optional().default("desc"),
});

module.exports = { createRecordSchema, updateRecordSchema, listRecordsQuerySchema, CATEGORIES };
