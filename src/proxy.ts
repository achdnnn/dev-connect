import { NextResponse, type NextRequest } from "next/server";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/proxy";

/**
 * Next.js 16: file `proxy.ts` menggantikan `middleware.ts`.
 * Menyegarkan token Auth lewat getClaims() sebelum halaman dirender.
 */
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // Fase 0 file-only: tanpa kredensial, tidak ada sesi untuk disegarkan.
  // Begitu env diisi, proxy langsung aktif tanpa perubahan kode.
  if (!hasSupabaseConfig()) {
    return supabaseResponse;
  }

  const supabase = createClient(request, (response) => {
    supabaseResponse = response;
  });

  // getClaims() memverifikasi tanda tangan token; jangan pakai getSession() di sini.
  await supabase.auth.getClaims();

  return supabaseResponse;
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
