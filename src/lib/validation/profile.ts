import { z } from "zod";
import { httpUrlSchema } from "./common";

export const profileUpdateSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Nama tampilan wajib diisi.")
    .max(60, "Nama tampilan maksimal 60 karakter."),
  bio: z
    .string()
    .trim()
    .max(500, "Bio maksimal 500 karakter.")
    .optional()
    .transform((value) => value || null),
  portfolioUrl: z
    .union([z.literal(""), httpUrlSchema])
    .optional()
    .transform((value) => (value ? value : null)),
});

export const userSkillActionSchema = z.discriminatedUnion("intent", [
  z.object({
    intent: z.literal("add"),
    skillId: z.uuid({ error: "Pilih skill yang valid." }),
    proficiencyLabel: z
      .string()
      .trim()
      .max(40, "Label kemahiran maksimal 40 karakter.")
      .optional()
      .transform((value) => value || null),
  }),
  z.object({
    intent: z.literal("remove"),
    skillId: z.uuid({ error: "Skill yang dihapus tidak valid." }),
  }),
]);

/** Hanya kolom publik profil yang boleh dikonsumsi aplikasi. */
export const publicProfileRowSchema = z.object({
  id: z.uuid(),
  display_name: z.string(),
  bio: z.string().nullable(),
  avatar_path: z.string().nullable(),
  portfolio_url: z.string().nullable(),
  created_at: z.string(),
});

export const skillsCatalogRowSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
});

const joinedSkillSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
});

/** PostgREST dapat mengembalikan relasi many-to-one sebagai objek atau array. */
export const userSkillRowSchema = z.object({
  skill_id: z.uuid(),
  proficiency_label: z.string().nullable().optional(),
  skills: z
    .union([joinedSkillSchema, z.array(joinedSkillSchema).min(1)])
    .nullable()
    .optional(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type UserSkillActionInput = z.infer<typeof userSkillActionSchema>;
