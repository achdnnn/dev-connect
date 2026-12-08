"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getVerifiedUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/validation/action-state";
import { leaveProjectSchema, removeMemberSchema } from "@/lib/validation/membership";

function errorState(message: string): ActionState {
  return { status: "error", message };
}

export async function removeMemberAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = removeMemberSchema.safeParse({
    projectId: formData.get("projectId"),
    memberUserId: formData.get("memberUserId"),
    slug: formData.get("slug"),
  });

  if (!parsed.success) return errorState("Permintaan tidak valid.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("remove_member", {
    p_project_id: parsed.data.projectId,
    p_member_user_id: parsed.data.memberUserId,
  });

  if (error) {
    return errorState("Gagal mengeluarkan anggota. Pastikan Anda adalah pemilik proyek.");
  }

  revalidatePath(`/projects/${parsed.data.slug}`);
  revalidatePath(`/projects/${parsed.data.slug}/workspace`);
  revalidatePath("/my-projects");

  return { status: "success", message: "Anggota telah dikeluarkan dari proyek." };
}

export async function leaveProjectAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = leaveProjectSchema.safeParse({
    projectId: formData.get("projectId"),
    slug: formData.get("slug"),
  });

  if (!parsed.success) return errorState("Permintaan tidak valid.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("leave_project", {
    p_project_id: parsed.data.projectId,
  });

  if (error) {
    return errorState("Gagal keluar dari proyek. Pemilik tidak dapat keluar dari proyek sendiri.");
  }

  revalidatePath(`/projects/${parsed.data.slug}`);
  revalidatePath(`/projects/${parsed.data.slug}/workspace`);
  revalidatePath("/my-projects");
  revalidatePath("/dashboard");

  redirect("/my-projects");
}
