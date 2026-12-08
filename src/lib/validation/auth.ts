import { z } from "zod";
import { optionalSafeNextPath } from "./common";

const emailSchema = z
  .email({ error: "Masukkan alamat email yang valid." })
  .trim()
  .max(254, "Email terlalu panjang (maksimal 254 karakter).");

const passwordSchema = z
  .string()
  .min(8, "Kata sandi minimal 8 karakter.")
  .max(72, "Kata sandi maksimal 72 karakter.");

export const registerSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Nama tampilan wajib diisi.")
    .max(60, "Nama tampilan maksimal 60 karakter."),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  next: optionalSafeNextPath,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Konfirmasi kata sandi tidak sama.",
  });

const otpTypes = ["signup", "email", "magiclink", "recovery", "email_change", "invite"] as const;

export const authCallbackSchema = z
  .object({
    code: z.string().trim().min(1).max(512).optional(),
    token_hash: z.string().trim().min(1).max(512).optional(),
    type: z.enum(otpTypes).optional(),
    next: optionalSafeNextPath,
  })
  .refine((value) => Boolean(value.code || value.token_hash), {
    path: ["code"],
    error: "Tautan konfirmasi tidak lengkap.",
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type AuthCallbackInput = z.infer<typeof authCallbackSchema>;
