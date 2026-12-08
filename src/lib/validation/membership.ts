import { z } from "zod";

export const submitJoinRequestSchema = z.object({
  projectId: z.string().uuid("ID proyek tidak valid."),
  slug: z.string().min(1),
  message: z
    .string()
    .trim()
    .min(5, "Pesan pengantar minimal 5 karakter.")
    .max(500, "Pesan pengantar maksimal 500 karakter."),
});

export const withdrawJoinRequestSchema = z.object({
  requestId: z.string().uuid("ID permintaan tidak valid."),
  slug: z.string().optional(),
});

export const reviewJoinRequestSchema = z.object({
  requestId: z.string().uuid("ID permintaan tidak valid."),
  decision: z.enum(["accept", "reject"]),
  slug: z.string().optional(),
});

export const removeMemberSchema = z.object({
  projectId: z.string().uuid("ID proyek tidak valid."),
  memberUserId: z.string().uuid("ID anggota tidak valid."),
  slug: z.string().min(1),
});

export const leaveProjectSchema = z.object({
  projectId: z.string().uuid("ID proyek tidak valid."),
  slug: z.string().min(1),
});
