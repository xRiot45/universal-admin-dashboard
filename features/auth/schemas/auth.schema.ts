import { z } from "zod"

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Enter a valid email address." }))
const passwordSchema = z
  .string()
  .min(8, { error: "Use at least 8 characters." })
  .max(72, { error: "Use 72 characters or fewer." })
const codeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, { error: "Enter the 6-digit code." })

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(1, { error: "Enter your password." }),
})

export const registerSchema = z
  .strictObject({
    name: z
      .string()
      .trim()
      .min(2, { error: "Enter at least 2 characters." })
      .max(80, { error: "Use 80 characters or fewer." }),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  })

export const forgotPasswordSchema = z.strictObject({
  email: emailSchema,
})

export const resetPasswordSchema = z
  .strictObject({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  })

export const verifyEmailSchema = z.strictObject({
  code: codeSchema,
})

export const twoFactorSchema = z.strictObject({
  code: codeSchema,
})
