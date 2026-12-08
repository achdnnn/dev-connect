"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { getVerifiedUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/validation/action-state";
import { fieldErrorsFromZod } from "@/lib/validation/common";
import {
  detectImageMimeFromBytes,
  extensionForImageMime,
  showcasePublishSchema,
  showcaseUpsertSchema,
} from "@/lib/validation/showcase";

const MAX_COVER_BYTES = 5 * 1024 * 1024;

function errorState(message: string, fieldErrors?: ActionState["fieldErrors"]): ActionState {
  return { status: "error", message, fieldErrors };
}

export async function saveShowcaseAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = showcaseUpsertSchema.safeParse({
    projectId: formData.get("projectId"),
    slug: formData.get("slug"),
    headline: formData.get("headline"),
    resultDescription: formData.get("resultDescription"),
    demoUrl: formData.get("demoUrl") ?? undefined,
    repositoryUrl: formData.get("repositoryUrl") ?? undefined,
  });

  if (!parsed.success) {
    return errorState("Periksa kembali isian showcase Anda.", fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createClient();

  let coverImagePath: string | undefined;
  const coverFile = formData.get("coverImage");

  if (coverFile instanceof File && coverFile.size > 0) {
    if (coverFile.size > MAX_COVER_BYTES) {
      return errorState("Ukuran gambar sampul maksimal 5 MB.", {
        coverImage: ["Ukuran gambar maksimal 5 MB."],
      });
    }

    const bytes = new Uint8Array(await coverFile.arrayBuffer());
    const mime = detectImageMimeFromBytes(bytes);
    if (!mime) {
      return errorState("Format gambar tidak didukung. Gunakan JPEG, PNG, atau WebP.", {
        coverImage: ["Gunakan file gambar JPEG, PNG, atau WebP yang valid."],
      });
    }

    const ext = extensionForImageMime(mime);
    const randomName = `${crypto.randomUUID()}.${ext}`;
    const storagePath = `${parsed.data.projectId}/${randomName}`;

    const { error: uploadError } = await supabase.storage
      .from("showcase-covers")
      .upload(storagePath, bytes, { contentType: mime, upsert: false });

    if (uploadError) {
      return errorState("Gagal mengunggah gambar sampul. Pastikan Anda pemilik proyek.");
    }

    coverImagePath = storagePath;
  }

  const payload: {
    project_id: string;
    headline: string;
    result_description: string;
    demo_url: string | null;
    repository_url: string | null;
    cover_image_path?: string;
  } = {
    project_id: parsed.data.projectId,
    headline: parsed.data.headline,
    result_description: parsed.data.resultDescription,
    demo_url: parsed.data.demoUrl,
    repository_url: parsed.data.repositoryUrl,
  };

  if (coverImagePath) {
    payload.cover_image_path = coverImagePath;
  }

  const { error } = await supabase.from("showcases").upsert(payload, { onConflict: "project_id" });

  if (error) {
    return errorState(
      "Showcase gagal disimpan. Pastikan Anda pemilik dan proyek sudah berstatus Selesai (completed).",
    );
  }

  revalidatePath("/showcase");
  revalidatePath(`/showcase/${parsed.data.slug}`);
  revalidatePath(`/projects/${parsed.data.slug}/showcase`);

  return { status: "success", message: "Konten showcase berhasil disimpan." };
}

export async function toggleShowcasePublishAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getVerifiedUser();
  if (!user) return errorState("Sesi Anda sudah berakhir. Silakan masuk lagi.");

  const parsed = showcasePublishSchema.safeParse({
    projectId: formData.get("projectId"),
    slug: formData.get("slug"),
    publish: formData.get("publish"),
  });

  if (!parsed.success) return errorState("Permintaan publikasi tidak valid.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_showcase_published", {
    p_project_id: parsed.data.projectId,
    p_publish: parsed.data.publish,
  });

  if (error) {
    if (error.message.includes("Simpan konten")) {
      return errorState("Simpan konten showcase terlebih dahulu sebelum mempublikasikan.");
    }
    if (error.message.includes("completed")) {
      return errorState("Proyek harus berstatus Selesai sebelum showcase dipublikasikan.");
    }
    return errorState("Gagal mengubah status publikasi showcase.");
  }

  revalidatePath("/showcase");
  revalidatePath(`/showcase/${parsed.data.slug}`);
  revalidatePath(`/projects/${parsed.data.slug}/showcase`);

  return {
    status: "success",
    message: parsed.data.publish
      ? "Showcase berhasil dipublikasikan ke galeri publik."
      : "Showcase ditarik dari galeri publik.",
  };
}
