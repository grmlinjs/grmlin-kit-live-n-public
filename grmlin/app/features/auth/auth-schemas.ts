import { z } from "zod"

export const PASSWORD_MIN = 8

const email = z.email("Enter a valid email address").trim().toLowerCase()
const password = z
  .string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters`)
  .max(128, "Use at most 128 characters")

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
  redirectTo: z.string().optional(),
})

export const signupSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name").max(100),
    email,
    password,
    confirmPassword: z.string(),
    redirectTo: z.string().optional(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  })

export const forgotPasswordSchema = z.object({ email })

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "This reset link is invalid"),
    password,
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  })

export const resendVerificationSchema = z.object({ email })

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    password,
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  })

export const socialProviderSchema = z.object({
  provider: z.enum(["github", "google"]),
  redirectTo: z.string().optional(),
})

export type SocialProvider = z.infer<typeof socialProviderSchema>["provider"]
