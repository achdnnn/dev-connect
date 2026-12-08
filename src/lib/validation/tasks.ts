import { z } from "zod";

export const taskStatusEnum = z.enum(["todo", "in_progress", "done"]);

export const createTaskSchema = z.object({
  projectId: z.string().uuid("ID proyek tidak valid."),
  slug: z.string().min(1),
  title: z
    .string()
    .trim()
    .min(2, "Judul tugas minimal 2 karakter.")
    .max(150, "Judul tugas maksimal 150 karakter."),
  description: z
    .string()
    .trim()
    .max(2000, "Keterangan tugas maksimal 2000 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  assigneeId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine((v) => v === null || z.string().uuid().safeParse(v).success, {
      message: "Penanggung jawab tidak valid.",
    }),
  dueDate: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), {
      message: "Format tanggal tenggat tidak valid.",
    }),
});

export const updateTaskSchema = z.object({
  taskId: z.string().uuid("ID tugas tidak valid."),
  slug: z.string().min(1),
  status: taskStatusEnum,
  assigneeId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine((v) => v === null || z.string().uuid().safeParse(v).success, {
      message: "Penanggung jawab tidak valid.",
    }),
});

export const deleteTaskSchema = z.object({
  taskId: z.string().uuid("ID tugas tidak valid."),
  slug: z.string().min(1),
});
