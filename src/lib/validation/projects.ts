import { z } from "zod";
import { PROJECT_CATEGORIES } from "@/lib/domain/projects";

const categoryValues = PROJECT_CATEGORIES.map((c) => c.value) as [string, ...string[]];

const projectStatusEnum = z.enum(["draft", "open", "in_progress", "completed", "closed"]);
const publicStatusEnum = z.enum(["open", "in_progress", "completed", "closed"]);

export function parseTechnologiesText(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.length > 50) continue;
    const normalized = trimmed.toLowerCase();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(trimmed);
    if (result.length >= 12) break;
  }

  return result;
}

const uuidListField = z
  .array(z.string().uuid("ID skill tidak valid."))
  .max(15, "Maksimal 15 skill per proyek.")
  .default([]);

const projectFieldsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul proyek minimal 3 karakter.")
    .max(120, "Judul proyek maksimal 120 karakter."),
  summary: z
    .string()
    .trim()
    .min(10, "Ringkasan minimal 10 karakter.")
    .max(300, "Ringkasan maksimal 300 karakter."),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi lengkap minimal 20 karakter.")
    .max(5000, "Deskripsi maksimal 5000 karakter."),
  category: z.enum(categoryValues, {
    error: "Pilih kategori proyek yang tersedia.",
  }),
  commitmentLabel: z
    .string()
    .trim()
    .max(80, "Estimasi komitmen maksimal 80 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  teamSizeTarget: z
    .union([z.literal(""), z.coerce.number().int().min(1).max(50)])
    .optional()
    .transform((v) => (typeof v === "number" && Number.isFinite(v) ? v : null)),
  technologiesRaw: z.string().max(600, "Daftar teknologi terlalu panjang.").optional().default(""),
  requiredSkillIds: uuidListField,
  optionalSkillIds: uuidListField,
});

export const createProjectSchema = projectFieldsSchema.extend({
  intent: z.enum(["draft", "publish"]).default("draft"),
});

export const updateProjectSchema = projectFieldsSchema.extend({
  projectId: z.string().uuid("ID proyek tidak valid."),
  slug: z.string().min(1),
});

export const changeProjectStatusSchema = z.object({
  projectId: z.string().uuid("ID proyek tidak valid."),
  slug: z.string().min(1),
  newStatus: projectStatusEnum,
});

export const deleteDraftSchema = z.object({
  projectId: z.string().uuid("ID proyek tidak valid."),
});

export const projectFilterSchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  category: z
    .string()
    .trim()
    .optional()
    .transform((v) =>
      v && categoryValues.includes(v) ? (v as (typeof categoryValues)[number]) : "",
    ),
  status: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && publicStatusEnum.safeParse(v).success ? v : "")),
  skill: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && /^[a-z0-9-]+$/.test(v) ? v : "")),
  tech: z.string().trim().max(50).optional().default(""),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
});
