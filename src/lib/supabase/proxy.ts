import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "./env";

/**
 * Membuat klien Supabase untuk proxy. `setResponse` dipanggil setiap kali
 * library perlu menulis cookie, supaya response terakhir yang dikembalikan
 * selalu membawa cookie dan header cache yang baru.
 */
export function createClient(request: NextRequest, setResponse: (response: NextResponse) => void) {
  const { url, publishableKey } = getSupabaseConfig();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        const response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });

        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }

        setResponse(response);
      },
    },
  });
}
