"use server";

import { revalidatePath } from "next/cache";
import { getVerifiedUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/validation/action-state";
import { fieldErrorsFromZod } from "@/lib/validation/common";
import {
  moderateHideSchema,
  moderateReportStatusSchema,
  moderateSuspendSchema,
  setUserRoleSchema,
} from "@/lib/validation/moderation";

function errorState(message: string, fieldErrors?: ActionState["fieldErrors"]): ActionState {
  return { status: "error", message, fieldErrors };
}

async function requireModeratorUser() {
  const user = await getVerifiedUser();
  if (!user) return null;
  if (user.role !== "moderator" && user.role !== "admin") return null;
  return user;
}

export async function moderateHideContentAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireModeratorUser();
  if (!user) return errorState("Akses moderasi ditolak.");

  const parsed = moderateHideSchema.safeParse({
    subjectType: formData.get("subjectType"),
    subjectId: formData.get("subjectId"),
    hide: formData.get("hide"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return errorState("Periksa kembali alasan tindakan.", fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("moderate_hide_content", {
    p_subject_type: parsed.data.subjectType,
    p_subject_id: parsed.data.subjectId,
    p_hide: parsed.data.hide,
    p_reason: parsed.data.reason,
  });

  if (error) return errorState("Aksi moderasi konten gagal dijalankan.");

  revalidatePath("/moderation");
  revalidatePath("/projects");
  revalidatePath("/showcase");

  return {
    status: "success",
    message: parsed.data.hide
      ? "Konten berhasil disembunyikan dari halaman publik."
      : "Konten berhasil dipulihkan ke halaman publik.",
  };
}

export async function moderateSuspendUserAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireModeratorUser();
  if (!user) return errorState("Akses moderasi ditolak.");

  const parsed = moderateSuspendSchema.safeParse({
    targetUserId: formData.get("targetUserId"),
    suspend: formData.get("suspend"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return errorState("Periksa kembali alasan pembatasan akun.", fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("moderate_suspend_user", {
    p_target_user_id: parsed.data.targetUserId,
    p_suspend: parsed.data.suspend,
    p_reason: parsed.data.reason,
  });

  if (error) {
    if (error.message.includes("sendiri")) {
      return errorState("Anda tidak dapat membatasi akun milik Anda sendiri.");
    }
    return errorState("Gagal memperbarui status pembatasan akun.");
  }

  revalidatePath("/moderation");
  return {
    status: "success",
    message: parsed.data.suspend
      ? "Akun berhasil dibatasi (suspend) dan dicatat di audit log."
      : "Pembatasan akun berhasil dicabut dan dicatat di audit log.",
  };
}

export async function moderateReportStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireModeratorUser();
  if (!user) return errorState("Akses moderasi ditolak.");

  const parsed = moderateReportStatusSchema.safeParse({
    reportId: formData.get("reportId"),
    status: formData.get("status"),
    resolutionNote: formData.get("resolutionNote") ?? undefined,
  });

  if (!parsed.success) {
    return errorState(
      "Periksa kembali status dan catatan tinjauan.",
      fieldErrorsFromZod(parsed.error),
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("moderate_set_report_status", {
    p_report_id: parsed.data.reportId,
    p_status: parsed.data.status,
    p_resolution_note: parsed.data.resolutionNote,
  });

  if (error) return errorState("Gagal memperbarui status laporan.");

  revalidatePath("/moderation");
  return { status: "success", message: "Status laporan diperbarui dan dicatat di audit log." };
}

export async function setUserRoleAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user || user.role !== "admin") return errorState("Hanya admin yang dapat mengubah role.");

  const parsed = setUserRoleSchema.safeParse({
    targetUserId: formData.get("targetUserId"),
    newRole: formData.get("newRole"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return errorState("Periksa kembali pilihan role dan alasan.", fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_user_role", {
    p_target_user_id: parsed.data.targetUserId,
    p_new_role: parsed.data.newRole,
    p_reason: parsed.data.reason,
  });

  if (error) {
    return errorState("Gagal mengubah role pengguna.");
  }

  revalidatePath("/moderation");
  return { status: "success", message: "Role pengguna diperbarui dan dicatat di audit log." };
}
