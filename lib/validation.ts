import { z } from "zod";

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be at most ${max} characters`)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional()
    .transform((v) => v ?? null);

export const priceSchema = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((v, ctx) => {
    if (v === null || v === undefined) return null;
    const s = String(v).replace(/[₹,\s]/g, "");
    if (s === "") return null;
    const n = Number(s);
    if (!Number.isFinite(n)) {
      ctx.addIssue({ code: "custom", message: "Enter a valid price in rupees, e.g. 1250 or 1250.50" });
      return z.NEVER;
    }
    if (n <= 0) {
      ctx.addIssue({ code: "custom", message: "Price must be greater than ₹0. Leave it blank to show “Contact for Price”." });
      return z.NEVER;
    }
    if (n > 100_000_000) {
      ctx.addIssue({ code: "custom", message: "Price looks too large. Please check the amount." });
      return z.NEVER;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(s)) {
      ctx.addIssue({ code: "custom", message: "Use at most 2 decimal places (paise)." });
      return z.NEVER;
    }
    return s;
  });

export const quantitySchema = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((v, ctx) => {
    if (v === null || v === undefined || String(v).trim() === "") return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0 || n > 10_000_000) {
      ctx.addIssue({ code: "custom", message: "Quantity must be a whole number (0 or more)." });
      return z.NEVER;
    }
    return n;
  });

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required (at least 2 characters)").max(200, "Product name is too long"),
  nameHi: optionalText(250, "Hindi name"),
  description: optionalText(5000, "Description"),
  descriptionHi: optionalText(5000, "Hindi description"),
  price: priceSchema,
  categoryId: z
    .string()
    .trim()
    .min(1, "Please choose a category"),
  stockStatus: z.enum(["IN_STOCK", "OUT_OF_STOCK"], { errorMap: () => ({ message: "Choose In Stock or Out of Stock" }) }),
  quantity: quantitySchema,
  status: z.enum(["ACTIVE", "INACTIVE"], { errorMap: () => ({ message: "Choose Active or Inactive" }) }),
});

export const quickUpdateSchema = z
  .object({
    stockStatus: z.enum(["IN_STOCK", "OUT_OF_STOCK"]).optional(),
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
    quantity: quantitySchema.optional(),
    price: priceSchema.optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Nothing to update");

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required (at least 2 characters)").max(120, "Category name is too long"),
  nameHi: optionalText(160, "Hindi name"),
  description: optionalText(1000, "Description"),
  descriptionHi: optionalText(1000, "Hindi description"),
});

const emailField = z.string().trim().toLowerCase().email("Enter a valid email address").max(200);

export const settingsSchema = z.object({
  businessName: z.string().trim().min(2, "Business name is required").max(150),
  tagline: optionalText(250, "Tagline"),
  taglineHi: optionalText(300, "Hindi tagline"),
  whatsappNumber: z
    .string()
    .trim()
    .max(20)
    .transform((v) => v.replace(/[^\d+]/g, ""))
    .refine((v) => v === "" || /^\+?\d{10,15}$/.test(v), "Enter a valid WhatsApp number with country code, e.g. +91 98765 43210")
    .transform((v) => (v === "" ? null : v))
    .optional()
    .transform((v) => v ?? null),
  contactPhone: optionalText(30, "Phone number"),
  contactEmail: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Enter a valid email address")
    .transform((v) => (v === "" ? null : v))
    .optional()
    .transform((v) => v ?? null),
  address: optionalText(1000, "Address"),
  addressHi: optionalText(1000, "Hindi address"),
  businessHours: optionalText(200, "Business hours"),
  businessHoursHi: optionalText(250, "Hindi business hours"),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required").max(200),
});

export const passwordRule = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(200)
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Password must contain letters and numbers");

export const forgotSchema = z.object({ email: emailField });
export const resetSchema = z.object({ token: z.string().min(20).max(200), password: passwordRule });
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: passwordRule,
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(120),
  email: emailField,
  currentPassword: z.string().min(1, "Enter your current password"),
});
