"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getVerifiedUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/validation/action-state";
import { fieldErrorsFromZod } from "@/lib/validation/common";
import { profileUpdateSchema, userSkillActionSchema } from "@/lib/validation/profile";
import { detectImageMimeFromBytes, extensionForImageMime } from "@/lib/validation/showcase";

const GENERIC_WRITE_ERROR = "Perubahan gagal disimpan. Periksa isian atau coba lagi nanti.";

function errorState(message: string, fieldErrors?: ActionState["fieldErrors"]): ActionState {
  return { status: "error", message, fieldErrors };
}

function parseOrErrors<T extends z.ZodTypeAny>(
  schema: T,
  input: unknown,
): { data: z.infer<T> } | { state: ActionState } {
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data };
  return { state: errorState("Periksa kembali isian Anda.", fieldErrorsFromZod(result.error)) };
}

function formToObject(formData: FormData): Record<string, unknown> {
  return Object.fromEntries(formData.entries());
}

async function requireWritableUser() {
  const user = await getVerifiedUser();
  if (!user) return null;
  return user;
}

/**
 * Hanya memperbarui empat kolom yang memang diberi grant UPDATE.
 * ID pengguna berasal dari sesi terverifikasi, bukan dari input klien.
 */
export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireWritableUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = parseOrErrors(profileUpdateSchema, formToObject(formData));
  if ("state" in parsed) return parsed.state;

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      bio: parsed.data.bio,
      portfolio_url: parsed.data.portfolioUrl,
    })
    .eq("id", user.id);

  if (error) return errorState(GENERIC_WRITE_ERROR);

  revalidatePath("/profile");
  revalidatePath(`/u/${user.id}`);
  return { status: "success", message: "Profil berhasil diperbarui." };
}

/** Menambah atau menghapus user_skills milik sendiri. */
export async function manageUserSkillAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireWritableUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = parseOrErrors(userSkillActionSchema, formToObject(formData));
  if ("state" in parsed) return parsed.state;

  const supabase = await createClient();
  const { skillId } = parsed.data;

  if (parsed.data.intent === "add") {
    const { error } = await supabase.from("user_skills").upsert(
      {
        user_id: user.id,
        skill_id: skillId,
        proficiency_label: parsed.data.proficiencyLabel,
      },
      // `ignoreDuplicates` menghasilkan ON CONFLICT DO NOTHING, sehingga hanya
      // memerlukan grant INSERT (tidak ada grant UPDATE pada user_skills).
      { onConflict: "user_id,skill_id", ignoreDuplicates: true },
    );
    if (error) return errorState(GENERIC_WRITE_ERROR);
  } else {
    const { error } = await supabase
      .from("user_skills")
      .delete()
      .eq("user_id", user.id)
      .eq("skill_id", skillId);
    if (error) return errorState(GENERIC_WRITE_ERROR);
  }

  revalidatePath("/profile");
  revalidatePath(`/u/${user.id}`);
  return {
    status: "success",
    message: parsed.data.intent === "add" ? "Skill ditambahkan." : "Skill dihapus.",
  };
}

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

/** Mengunggah avatar ke bucket `avatars/{user_id}/{uuid}.{ext}` dengan validasi magic bytes. */
export async function uploadAvatarAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireWritableUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return errorState("Pilih berkas gambar avatar terlebih dahulu.");
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return errorState("Ukuran avatar maksimal 2 MB.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectImageMimeFromBytes(bytes);
  if (!mime) {
    return errorState("Format gambar tidak didukung. Gunakan JPEG, PNG, atau WebP.");
  }

  const ext = extensionForImageMime(mime);
  const storagePath = `${user.id}/${crypto.randomUUID()}.${ext}`;
  const supabase = await createClient();

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(storagePath, bytes, { contentType: mime, upsert: false });

  if (uploadError) {
    return errorState("Gagal mengunggah avatar. Coba lagi nanti.");
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_path: storagePath })
    .eq("id", user.id);

  if (updateError) {
    return errorState(GENERIC_WRITE_ERROR);
  }

  revalidatePath("/profile");
  revalidatePath(`/u/${user.id}`);
  return { status: "success", message: "Avatar berhasil diperbarui." };
}
