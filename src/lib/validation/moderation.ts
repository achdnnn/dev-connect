import { z } from "zod";

export const REPORT_CATEGORIES = [
  { value: "spam", label: "Spam atau promosi tidak relevan" },
  { value: "inappropriate", label: "Konten tidak pantas" },
  { value: "misleading", label: "Informasi menyesatkan" },
  { value: "harassment", label: "Pelecehan atau perilaku merugikan" },
  { value: "other", label: "Lainnya" },
] as const;

const reportCategoryValues = REPORT_CATEGORIES.map((c) => c.value) as [string, ...string[]];

export const createReportSchema = z
  .object({
    projectId: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    reportedUserId: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    category: z.enum(reportCategoryValues, {
      error: "Pilih kategori laporan.",
    }),
    description: z
      .string()
      .trim()
      .min(10, "Keterangan laporan minimal 10 karakter.")
      .max(1000, "Keterangan laporan maksimal 1000 karakter."),
  })
  .refine(
    (data) =>
      (data.projectId !== null && data.reportedUserId === null) ||
      (data.projectId === null && data.reportedUserId !== null),
    { message: "Target laporan tidak valid." },
  );

export const moderateHideSchema = z.object({
  subjectType: z.enum(["project", "showcase"]),
  subjectId: z.string().uuid("ID konten tidak valid."),
  hide: z.enum(["true", "false"]).transform((v) => v === "true"),
  reason: z
    .string()
    .trim()
    .min(3, "Alasan tindakan minimal 3 karakter.")
    .max(500, "Alasan maksimal 500 karakter."),
});

export const moderateSuspendSchema = z.object({
  targetUserId: z.string().uuid("ID pengguna tidak valid."),
  suspend: z.enum(["true", "false"]).transform((v) => v === "true"),
  reason: z
    .string()
    .trim()
    .min(3, "Alasan tindakan minimal 3 karakter.")
    .max(500, "Alasan maksimal 500 karakter."),
});

export const moderateReportStatusSchema = z.object({
  reportId: z.string().uuid("ID laporan tidak valid."),
  status: z.enum(["reviewed", "resolved", "rejected"]),
  resolutionNote: z
    .string()
    .trim()
    .max(500, "Catatan penyelesaian maksimal 500 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const setUserRoleSchema = z.object({
  targetUserId: z.string().uuid("ID pengguna tidak valid."),
  newRole: z.enum(["user", "moderator", "admin"]),
  reason: z
    .string()
    .trim()
    .min(3, "Alasan perubahan role minimal 3 karakter.")
    .max(500, "Alasan maksimal 500 karakter."),
});
