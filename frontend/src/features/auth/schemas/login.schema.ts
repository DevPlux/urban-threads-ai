import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email address is required")
    .max(254, "Email address is too long")
    .email("Enter a valid email address"),

  password: z
    .string()
    .min(1, "Password is required")
    .max(72, "Password is too long")
    .refine((password) => new TextEncoder().encode(password).length <= 72, {
      message: "Password must not exceed 72 UTF-8 bytes",
    }),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
