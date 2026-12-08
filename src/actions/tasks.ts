"use server";

import { revalidatePath } from "next/cache";
import { getVerifiedUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/validation/action-state";
import { fieldErrorsFromZod } from "@/lib/validation/common";
import { createTaskSchema, deleteTaskSchema, updateTaskSchema } from "@/lib/validation/tasks";

function errorState(message: string, fieldErrors?: ActionState["fieldErrors"]): ActionState {
  return { status: "error", message, fieldErrors };
}

export async function createTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = createTaskSchema.safeParse({
    projectId: formData.get("projectId"),
    slug: formData.get("slug"),
    title: formData.get("title"),
    description: formData.get("description") ?? undefined,
    assigneeId: formData.get("assigneeId") ?? undefined,
    dueDate: formData.get("dueDate") ?? undefined,
  });

  if (!parsed.success) {
    return errorState("Periksa kembali isian tugas Anda.", fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").insert({
    project_id: parsed.data.projectId,
    created_by: user.id,
    title: parsed.data.title,
    description: parsed.data.description,
    assignee_id: parsed.data.assigneeId,
    due_date: parsed.data.dueDate,
    status: "todo",
  });

  if (error) {
    if (error.message.includes("anggota aktif")) {
      return errorState("Penanggung jawab harus merupakan anggota aktif proyek ini.");
    }
    return errorState("Gagal menambahkan tugas. Pastikan Anda anggota aktif proyek ini.");
  }

  revalidatePath(`/projects/${parsed.data.slug}/workspace`);
  revalidatePath("/dashboard");
  return { status: "success", message: "Tugas baru berhasil ditambahkan." };
}

export async function updateTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = updateTaskSchema.safeParse({
    taskId: formData.get("taskId"),
    slug: formData.get("slug"),
    status: formData.get("status"),
    assigneeId: formData.get("assigneeId") ?? undefined,
  });

  if (!parsed.success) return errorState("Data pembaruan tugas tidak valid.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .update({
      status: parsed.data.status,
      assignee_id: parsed.data.assigneeId,
    })
    .eq("id", parsed.data.taskId);

  if (error) {
    if (error.message.includes("anggota aktif")) {
      return errorState("Penanggung jawab harus merupakan anggota aktif proyek ini.");
    }
    return errorState("Gagal memperbarui tugas.");
  }

  revalidatePath(`/projects/${parsed.data.slug}/workspace`);
  revalidatePath("/dashboard");
  return { status: "success", message: "Tugas berhasil diperbarui." };
}

export async function deleteTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = deleteTaskSchema.safeParse({
    taskId: formData.get("taskId"),
    slug: formData.get("slug"),
  });

  if (!parsed.success) return errorState("ID tugas tidak valid.");

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", parsed.data.taskId);

  if (error) {
    return errorState("Hanya pemilik proyek atau pembuat tugas yang dapat menghapus tugas ini.");
  }

  revalidatePath(`/projects/${parsed.data.slug}/workspace`);
  revalidatePath("/dashboard");
  return { status: "success", message: "Tugas berhasil dihapus." };
}
