"use server";

import { revalidatePath } from "next/cache";
import { getVerifiedUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/validation/action-state";
import { fieldErrorsFromZod } from "@/lib/validation/common";
import {
  reviewJoinRequestSchema,
  submitJoinRequestSchema,
  withdrawJoinRequestSchema,
} from "@/lib/validation/membership";

function errorState(message: string, fieldErrors?: ActionState["fieldErrors"]): ActionState {
  return { status: "error", message, fieldErrors };
}

function mapJoinRequestError(message?: string): string {
  if (!message) return "Permintaan tidak dapat diproses. Silakan coba lagi.";
  if (message.includes("Verifikasi email")) {
    return "Verifikasi email Anda terlebih dahulu sebelum mengajukan permintaan bergabung.";
  }
  if (message.includes("Batas pengajuan")) {
    return "Batas pengajuan permintaan tercapai (maksimal 10 permintaan per jam).";
  }
  if (message.includes("menunggu tinjauan")) {
    return "Anda sudah memiliki permintaan yang masih menunggu tinjauan untuk proyek ini.";
  }
  if (message.includes("tidak membuka pendaftaran")) {
    return "Proyek ini tidak lagi berstatus terbuka untuk anggota baru.";
  }
  if (message.includes("berstatus open")) {
    return "Permintaan hanya dapat diproses ketika proyek berstatus Terbuka (open).";
  }
  if (message.includes("sudah terdaftar sebagai anggota")) {
    return "Anda sudah terdaftar sebagai anggota aktif proyek ini.";
  }
  if (message.includes("sudah diproses")) {
    return "Permintaan ini sudah diproses sebelumnya.";
  }
  if (message.includes("Akun Anda sedang dibatasi")) {
    return "Akun Anda sedang dibatasi dan tidak dapat melakukan tindakan ini.";
  }
  return "Terjadi kendala saat memproses permintaan. Silakan coba lagi.";
}

export async function submitJoinRequestAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = submitJoinRequestSchema.safeParse({
    projectId: formData.get("projectId"),
    slug: formData.get("slug"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return errorState("Periksa kembali pesan pengantar Anda.", fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_join_request", {
    p_project_id: parsed.data.projectId,
    p_message: parsed.data.message,
  });

  if (error) {
    return errorState(mapJoinRequestError(error.message));
  }

  revalidatePath(`/projects/${parsed.data.slug}`);
  revalidatePath("/join-requests");
  revalidatePath("/dashboard");

  return {
    status: "success",
    message: "Permintaan bergabung berhasil dikirim ke pemilik proyek.",
  };
}

export async function withdrawJoinRequestAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = withdrawJoinRequestSchema.safeParse({
    requestId: formData.get("requestId"),
    slug: formData.get("slug") ?? undefined,
  });

  if (!parsed.success) return errorState("ID permintaan tidak valid.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("withdraw_join_request", {
    p_request_id: parsed.data.requestId,
  });

  if (error) return errorState(mapJoinRequestError(error.message));

  if (parsed.data.slug) {
    revalidatePath(`/projects/${parsed.data.slug}`);
  }
  revalidatePath("/join-requests");
  revalidatePath("/dashboard");

  return { status: "success", message: "Permintaan bergabung berhasil ditarik." };
}

export async function reviewJoinRequestAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = reviewJoinRequestSchema.safeParse({
    requestId: formData.get("requestId"),
    decision: formData.get("decision"),
    slug: formData.get("slug") ?? undefined,
  });

  if (!parsed.success) return errorState("Permintaan tinjauan tidak valid.");

  const supabase = await createClient();
  const rpcName = parsed.data.decision === "accept" ? "accept_join_request" : "reject_join_request";
  const { error } = await supabase.rpc(rpcName, {
    p_request_id: parsed.data.requestId,
  });

  if (error) return errorState(mapJoinRequestError(error.message));

  if (parsed.data.slug) {
    revalidatePath(`/projects/${parsed.data.slug}`);
    revalidatePath(`/projects/${parsed.data.slug}/workspace`);
  }
  revalidatePath("/join-requests");
  revalidatePath("/my-projects");
  revalidatePath("/dashboard");

  return {
    status: "success",
    message:
      parsed.data.decision === "accept"
        ? "Permintaan diterima. Anggota baru kini memiliki akses workspace."
        : "Permintaan ditolak.",
  };
}
