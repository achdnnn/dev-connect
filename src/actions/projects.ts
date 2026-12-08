"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getVerifiedUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/validation/action-state";
import { fieldErrorsFromZod } from "@/lib/validation/common";
import {
  changeProjectStatusSchema,
  createProjectSchema,
  deleteDraftSchema,
  parseTechnologiesText,
  updateProjectSchema,
} from "@/lib/validation/projects";

function errorState(message: string, fieldErrors?: ActionState["fieldErrors"]): ActionState {
  return { status: "error", message, fieldErrors };
}

function mapProjectRpcError(message?: string): string {
  if (!message) return "Operasi proyek gagal diproses. Coba lagi nanti.";
  if (message.includes("Verifikasi email")) {
    return "Verifikasi alamat email Anda terlebih dahulu sebelum mempublikasikan proyek.";
  }
  if (message.includes("Batas pembuatan proyek")) {
    return "Anda telah mencapai batas maksimal 5 proyek baru dalam 24 jam.";
  }
  if (message.includes("Akun Anda sedang dibatasi")) {
    return "Akun Anda sedang dibatasi dan tidak dapat melakukan perubahan.";
  }
  if (message.includes("Transisi status")) {
    return "Perubahan status tersebut tidak diizinkan dari status proyek saat ini.";
  }
  if (message.includes("draft")) {
    return "Hanya proyek berstatus draft yang dapat dihapus.";
  }
  return "Perubahan proyek gagal disimpan. Periksa kembali isian Anda.";
}

export async function createProjectAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const raw = {
    title: formData.get("title"),
    summary: formData.get("summary"),
    description: formData.get("description"),
    category: formData.get("category"),
    commitmentLabel: formData.get("commitmentLabel"),
    teamSizeTarget: formData.get("teamSizeTarget") ?? "",
    technologiesRaw: formData.get("technologiesRaw") ?? "",
    requiredSkillIds: formData.getAll("requiredSkillIds"),
    optionalSkillIds: formData.getAll("optionalSkillIds"),
    intent: formData.get("intent") ?? "draft",
  };

  const parsed = createProjectSchema.safeParse(raw);
  if (!parsed.success) {
    return errorState("Periksa kembali isian proyek Anda.", fieldErrorsFromZod(parsed.error));
  }

  const publish = parsed.data.intent === "publish";
  const technologies = parseTechnologiesText(parsed.data.technologiesRaw);
  const optionalSet = parsed.data.optionalSkillIds.filter(
    (id) => !parsed.data.requiredSkillIds.includes(id),
  );

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_project", {
    p_title: parsed.data.title,
    p_summary: parsed.data.summary,
    p_description: parsed.data.description,
    p_category: parsed.data.category,
    p_commitment_label: parsed.data.commitmentLabel,
    p_team_size_target: parsed.data.teamSizeTarget,
    p_publish: publish,
    p_required_skill_ids: parsed.data.requiredSkillIds,
    p_optional_skill_ids: optionalSet,
    p_technologies: technologies,
  });

  if (error) {
    return errorState(mapProjectRpcError(error.message));
  }

  const created = Array.isArray(data) ? data[0] : data;
  const slug = (created as { project_slug?: string } | null)?.project_slug;

  revalidatePath("/projects");
  revalidatePath("/my-projects");
  revalidatePath("/dashboard");

  if (slug) {
    redirect(`/projects/${slug}`);
  }

  redirect("/my-projects");
}

export async function updateProjectAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const raw = {
    projectId: formData.get("projectId"),
    slug: formData.get("slug"),
    title: formData.get("title"),
    summary: formData.get("summary"),
    description: formData.get("description"),
    category: formData.get("category"),
    commitmentLabel: formData.get("commitmentLabel"),
    teamSizeTarget: formData.get("teamSizeTarget") ?? "",
    technologiesRaw: formData.get("technologiesRaw") ?? "",
    requiredSkillIds: formData.getAll("requiredSkillIds"),
    optionalSkillIds: formData.getAll("optionalSkillIds"),
  };

  const parsed = updateProjectSchema.safeParse(raw);
  if (!parsed.success) {
    return errorState("Periksa kembali isian proyek Anda.", fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createClient();

  const { error: updateError } = await supabase
    .from("projects")
    .update({
      title: parsed.data.title,
      summary: parsed.data.summary,
      description: parsed.data.description,
      category: parsed.data.category,
      commitment_label: parsed.data.commitmentLabel,
      team_size_target: parsed.data.teamSizeTarget,
    })
    .eq("id", parsed.data.projectId)
    .eq("owner_id", user.id);

  if (updateError) {
    return errorState("Gagal menyimpan perubahan proyek. Pastikan Anda adalah pemilik proyek.");
  }

  // Sinkronkan skill proyek
  await supabase.from("project_skills").delete().eq("project_id", parsed.data.projectId);
  const optionalSet = parsed.data.optionalSkillIds.filter(
    (id) => !parsed.data.requiredSkillIds.includes(id),
  );
  const skillRows = [
    ...parsed.data.requiredSkillIds.map((skillId) => ({
      project_id: parsed.data.projectId,
      skill_id: skillId,
      is_required: true,
    })),
    ...optionalSet.map((skillId) => ({
      project_id: parsed.data.projectId,
      skill_id: skillId,
      is_required: false,
    })),
  ];

  if (skillRows.length > 0) {
    const { error: skillErr } = await supabase.from("project_skills").insert(skillRows);
    if (skillErr) return errorState("Informasi proyek tersimpan, tetapi skill gagal diperbarui.");
  }

  // Sinkronkan teknologi proyek
  await supabase.from("project_technologies").delete().eq("project_id", parsed.data.projectId);
  const technologies = parseTechnologiesText(parsed.data.technologiesRaw);
  if (technologies.length > 0) {
    const { error: techErr } = await supabase
      .from("project_technologies")
      .insert(technologies.map((name) => ({ project_id: parsed.data.projectId, name })));
    if (techErr)
      return errorState("Informasi proyek tersimpan, tetapi teknologi gagal diperbarui.");
  }

  revalidatePath("/projects");
  revalidatePath(`/projects/${parsed.data.slug}`);
  revalidatePath(`/projects/${parsed.data.slug}/edit`);
  revalidatePath("/my-projects");

  return { status: "success", message: "Perubahan proyek berhasil disimpan." };
}

export async function changeProjectStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = changeProjectStatusSchema.safeParse({
    projectId: formData.get("projectId"),
    slug: formData.get("slug"),
    newStatus: formData.get("newStatus"),
  });

  if (!parsed.success) {
    return errorState("Permintaan perubahan status tidak valid.");
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("change_project_status", {
    p_project_id: parsed.data.projectId,
    p_new_status: parsed.data.newStatus,
  });

  if (error) {
    return errorState(mapProjectRpcError(error.message));
  }

  revalidatePath("/projects");
  revalidatePath(`/projects/${parsed.data.slug}`);
  revalidatePath(`/projects/${parsed.data.slug}/edit`);
  revalidatePath("/my-projects");
  revalidatePath("/dashboard");

  return { status: "success", message: "Status proyek berhasil diperbarui." };
}

export async function deleteDraftProjectAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = deleteDraftSchema.safeParse({
    projectId: formData.get("projectId"),
  });

  if (!parsed.success) return errorState("ID proyek tidak valid.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("soft_delete_draft_project", {
    p_project_id: parsed.data.projectId,
  });

  if (error) {
    return errorState(mapProjectRpcError(error.message));
  }

  revalidatePath("/my-projects");
  revalidatePath("/dashboard");
  redirect("/my-projects");
}
