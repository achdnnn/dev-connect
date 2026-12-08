"use server";

import { getVerifiedUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/validation/action-state";
import { fieldErrorsFromZod } from "@/lib/validation/common";
import { createReportSchema } from "@/lib/validation/moderation";

function errorState(message: string, fieldErrors?: ActionState["fieldErrors"]): ActionState {
  return { status: "error", message, fieldErrors };
}

export async function createReportAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Anda harus masuk untuk mengirim laporan.");

  const parsed = createReportSchema.safeParse({
    projectId: formData.get("projectId") ?? undefined,
    reportedUserId: formData.get("reportedUserId") ?? undefined,
    category: formData.get("category"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return errorState("Periksa kembali detail laporan Anda.", fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_report", {
    p_project_id: parsed.data.projectId,
    p_reported_user_id: parsed.data.reportedUserId,
    p_category: parsed.data.category,
    p_description: parsed.data.description,
  });

  if (error) {
    if (error.message.includes("Batas pengiriman")) {
      return errorState("Batas pengiriman laporan tercapai (maksimal 5 laporan per jam).");
    }
    if (error.message.includes("milik sendiri")) {
      return errorState("Anda tidak dapat melaporkan proyek atau profil milik sendiri.");
    }
    return errorState("Laporan gagal dikirim. Silakan coba lagi.");
  }

  return {
    status: "success",
    message: "Laporan berhasil dikirim dan akan ditinjau oleh moderator.",
  };
}
