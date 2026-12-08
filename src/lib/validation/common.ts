import { z } from "zod";
import type { FieldErrors } from "./action-state";

/** URL publik hanya boleh memakai skema http atau https. */
export const httpUrlSchema = z
  .url({ protocol: /^https?$/, error: "Gunakan URL dengan http atau https." })
  .max(2048, "URL terlalu panjang (maksimal 2048 karakter).");

/**
 * Hanya path internal yang boleh dipakai sebagai tujuan redirect.
 * Menolak `//`, `\`, dan skema apa pun untuk mencegah open redirect.
 */
export function isSafeNextPath(value: string): boolean {
  if (!value.startsWith("/") || value.startsWith("//")) return false;
  if (value.includes("\\") || value.includes("\n") || value.includes("\r")) return false;

  try {
    const parsed = new URL(value, "http://localhost");
    return parsed.origin === "http://localhost";
  } catch {
    return false;
  }
}

export const safeNextPathSchema = z
  .string()
  .trim()
  .max(2048, "Tujuan redirect terlalu panjang.")
  .refine(isSafeNextPath, "Tujuan redirect tidak valid.");

/** Field `next` opsional; nilai tidak aman dibuang, bukan dipercaya. */
export const optionalSafeNextPath = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .transform((value) => (value && isSafeNextPath(value) ? value : undefined));

/** Mengubah issue Zod menjadi pesan per field untuk ditampilkan dekat input. */
export function fieldErrorsFromZod(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path.map(String).join(".") || "form";
    const messages = fieldErrors[field] ?? [];
    if (!messages.includes(issue.message)) messages.push(issue.message);
    fieldErrors[field] = messages;
  }

  return fieldErrors;
}
