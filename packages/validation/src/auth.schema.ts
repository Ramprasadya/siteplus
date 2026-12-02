
import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Invalid email address")
  .max(254);

const passwordSchema = z
  .string()
  .min(15, "Password must contain at least 15 characters")
  .max(72, "Password is too long")
  .refine(
    (password) =>
      new TextEncoder().encode(password).length <= 72,
    "Password must not exceed 72 bytes"
  );

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100),

  email: emailSchema,

  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,

  password: z
    .string()
    .min(1, "Password is required")
    .max(72)
    .refine(
      (password) =>
        new TextEncoder().encode(password).length <= 72,
      "Invalid password"
    ),
});

export type RegisterInput = z.infer<
  typeof registerSchema
>;

export type LoginInput = z.infer<
  typeof loginSchema
>;
