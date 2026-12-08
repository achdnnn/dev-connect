"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAuthCallbackUrl, readSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/validation/action-state";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";
import { fieldErrorsFromZod } from "@/lib/validation/common";

/** Pesan generik: tidak boleh membocorkan apakah suatu email terdaftar. */
const GENERIC_AUTH_MESSAGE = "Email atau kata sandi salah.";
const GENERIC_REGISTER_MESSAGE = "Jika email dapat digunakan, kami mengirim tautan konfirmasi.";
const GENERIC_FORGOT_MESSAGE = "Jika email terdaftar, kami mengirim tautan pengaturan ulang.";
const GENERIC_RESET_MESSAGE = "Jika tautan valid, kata sandi berhasil diperbarui.";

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

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseOrErrors(registerSchema, formToObject(formData));
  if ("state" in parsed) return parsed.state;

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: getAuthCallbackUrl("/profile"),
    },
  });

  // Supabase menyamarkan email duplikat, tetapi kita samakan semua hasilnya.
  if (error && error.code !== "email_exists") {
    return errorState("Pendaftaran sementara tidak dapat diproses. Coba lagi nanti.");
  }

  return { status: "success", message: GENERIC_REGISTER_MESSAGE };
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = parseOrErrors(loginSchema, formToObject(formData));
  if ("state" in parsed) return parsed.state;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) return errorState(GENERIC_AUTH_MESSAGE);

  const session = await readSession();
  if (session.status === "suspended") {
    await supabase.auth.signOut();
    return errorState(GENERIC_AUTH_MESSAGE);
  }
  if (session.status !== "authenticated") return errorState(GENERIC_AUTH_MESSAGE);

  revalidatePath("/", "layout");
  redirect(parsed.data.next ?? "/profile");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function forgotPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseOrErrors(forgotPasswordSchema, formToObject(formData));
  if ("state" in parsed) return parsed.state;

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: getAuthCallbackUrl("/reset-password"),
  });

  return { status: "success", message: GENERIC_FORGOT_MESSAGE };
}

export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await readSession();
  if (session.status !== "authenticated") {
    return errorState("Tautan pengaturan ulang tidak valid atau sudah kedaluwarsa.");
  }

  const parsed = parseOrErrors(resetPasswordSchema, formToObject(formData));
  if ("state" in parsed) return parsed.state;

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return errorState("Kata sandi baru gagal disimpan. Coba lagi nanti.");

  revalidatePath("/", "layout");
  return { status: "success", message: GENERIC_RESET_MESSAGE };
}
