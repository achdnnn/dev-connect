import { NextResponse, type NextRequest } from "next/server";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/proxy";

/** Rute yang membaca atau menulis identitas tidak boleh di-cache publik. */
const AUTH_SENSITIVE_PREFIXES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/auth",
  "/profile",
  "/dashboard",
  "/my-projects",
  "/join-requests",
  "/moderation",
  "/projects/new",
  "/u",
];

function isAuthSensitivePath(pathname: string): boolean {
  if (
    AUTH_SENSITIVE_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  ) {
    return true;
  }

  return /^\/projects\/[^/]+\/(edit|workspace|showcase)(\/|$)/.test(pathname);
}

function withNoStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

/**
 * Next.js 16: file `proxy.ts` menggantikan `middleware.ts`.
 * Menyegarkan token Auth lewat getClaims() sebelum halaman dirender.
 */
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const noStore = isAuthSensitivePath(request.nextUrl.pathname);

  // Fase 0 file-only: tanpa kredensial, tidak ada sesi untuk disegarkan.
  // Begitu env diisi, proxy langsung aktif tanpa perubahan kode.
  if (!hasSupabaseConfig()) {
    return noStore ? withNoStore(supabaseResponse) : supabaseResponse;
  }

  const supabase = createClient(request, (response) => {
    supabaseResponse = response;
  });

  // getClaims() memverifikasi tanda tangan token; jangan pakai getSession() di sini.
  await supabase.auth.getClaims();

  return noStore ? withNoStore(supabaseResponse) : supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Lewati aset statis dan file publik. Sesuaikan bila ada rute API yang
     * tidak membutuhkan sesi.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
