import { z } from "zod";

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
    email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
    password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
    password: z.string().min(1, "Password is required."),
  })
  .strict();

export const verifyEmailSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
    token: z.string().trim().min(24),
  })
  .strict();
