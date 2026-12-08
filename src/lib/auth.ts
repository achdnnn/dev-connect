import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSafeNextPath } from "@/lib/validation/common";

export type GlobalRole = "user" | "moderator" | "admin";

export type CurrentUser = {
  id: string;
  email?: string;
  role: GlobalRole;
};

export type SessionResult =
  | { status: "authenticated"; user: CurrentUser }
  | { status: "anonymous" }
  | { status: "suspended" };

/**
 * Satu tempat membaca identitas di server. Identitas diverifikasi dengan
 * getClaims() (bukan getSession()), lalu status suspend & role dicek dari tabel
 * account_controls. Akun tersuspend mengakhiri sesinya di sini.
 */
export async function readSession(): Promise<SessionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) return { status: "anonymous" };

  const userId = data.claims.sub;
  const { data: control, error: controlError } = await supabase
    .from("account_controls")
    .select("role, suspended_at")
    .eq("user_id", userId)
    .maybeSingle();

  // Gagal membaca kontrol akun = failed closed, bukan menganggap akun valid.
  if (controlError || !control) return { status: "anonymous" };

  if (control.suspended_at) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Proxy juga menghapus sesi; kegagalan penulisan cookie di render diabaikan.
    }
    return { status: "suspended" };
  }

  const role: GlobalRole =
    control.role === "admin" || control.role === "moderator" ? control.role : "user";

  return {
    status: "authenticated",
    user: { id: userId, email: data.claims?.email, role },
  };
}

export async function getVerifiedUser(): Promise<CurrentUser | null> {
  const session = await readSession();
  return session.status === "authenticated" ? session.user : null;
}

export async function requireUser(nextPath?: string): Promise<CurrentUser> {
  const session = await readSession();

  if (session.status === "suspended") {
    redirect("/login?authError=sesi-berhenti");
  }

  if (session.status !== "authenticated") {
    const suffix =
      nextPath && isSafeNextPath(nextPath) ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/login${suffix}`);
  }

  return session.user;
}

export async function requireModerator(nextPath = "/moderation"): Promise<CurrentUser> {
  const user = await requireUser(nextPath);
  if (user.role !== "moderator" && user.role !== "admin") {
    redirect("/dashboard");
  }
  return user;
}

export function getSiteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Fallback di bawah tetap dipakai bila konfigurasi salah.
    }
  }

  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function getAuthCallbackUrl(nextPath?: string): string {
  const base = `${getSiteOrigin()}/auth/callback`;
  return nextPath && isSafeNextPath(nextPath)
    ? `${base}?next=${encodeURIComponent(nextPath)}`
    : base;
}
