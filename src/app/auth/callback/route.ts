import { NextResponse } from "next/server";
import { authCallbackSchema } from "@/lib/validation/auth";
import { createClient } from "@/lib/supabase/server";

/** Redirect setelah Auth tidak boleh disimpan di cache publik. */
function redirectWithNoStore(url: URL): NextResponse {
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

/**
 * Callback untuk konfirmasi email dan tautan reset password.
 * `next` sudah divalidasi sebagai path internal sebelum dipakai redirect.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = authCallbackSchema.safeParse({
    code: url.searchParams.get("code") ?? undefined,
    token_hash: url.searchParams.get("token_hash") ?? undefined,
    type: url.searchParams.get("type") ?? undefined,
    next: url.searchParams.get("next") ?? undefined,
  });

  const destination =
    parsed.success && parsed.data.next
      ? parsed.data.next
      : parsed.success && parsed.data.type === "recovery"
        ? "/reset-password"
        : "/profile";

  if (!parsed.success) {
    return redirectWithNoStore(new URL("/login?authError=tautan-tidak-valid", url.origin));
  }

  const supabase = await createClient();

  if (parsed.data.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(parsed.data.code);
    if (!error) return redirectWithNoStore(new URL(destination, url.origin));
  }

  if (parsed.data.token_hash && parsed.data.type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: parsed.data.token_hash,
      type: parsed.data.type,
    });
    if (!error) return redirectWithNoStore(new URL(destination, url.origin));
  }

  return redirectWithNoStore(new URL("/login?authError=tautan-tidak-valid", url.origin));
}
