const { z } = require("zod");

const updateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters")
    .optional(),

  role: z
    .enum(["viewer", "analyst", "admin"], {
      errorMap: () => ({ message: "Role must be one of: viewer, analyst, admin" }),
    })
    .optional(),
}).strict();

const updateStatusSchema = z.object({
  status: z.enum(["active", "inactive"], {
    errorMap: () => ({ message: "Status must be 'active' or 'inactive'" }),
  }),
}).strict();

module.exports = { updateUserSchema, updateStatusSchema };
