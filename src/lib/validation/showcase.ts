import { z } from "zod";
import { httpUrlSchema } from "@/lib/validation/common";

const optionalHttpUrl = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || httpUrlSchema.safeParse(v).success, {
    message: "Gunakan URL valid dengan skema http:// atau https://.",
  });

export const showcaseUpsertSchema = z.object({
  projectId: z.string().uuid("ID proyek tidak valid."),
  slug: z.string().min(1),
  headline: z
    .string()
    .trim()
    .min(3, "Judul hasil minimal 3 karakter.")
    .max(140, "Judul hasil maksimal 140 karakter."),
  resultDescription: z
    .string()
    .trim()
    .min(20, "Deskripsi hasil minimal 20 karakter.")
    .max(5000, "Deskripsi hasil maksimal 5000 karakter."),
  demoUrl: optionalHttpUrl,
  repositoryUrl: optionalHttpUrl,
});

export const showcasePublishSchema = z.object({
  projectId: z.string().uuid("ID proyek tidak valid."),
  slug: z.string().min(1),
  publish: z.enum(["true", "false"]).transform((v) => v === "true"),
});

export type AllowedImageMime = "image/jpeg" | "image/png" | "image/webp";

/**
 * Validasi tipe gambar berdasarkan magic bytes konten berkas (bukan ekstensi).
 * Mengikuti SECURITY.md §6.
 */
export function detectImageMimeFromBytes(bytes: Uint8Array): AllowedImageMime | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

export function extensionForImageMime(mime: AllowedImageMime): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
  }
}
