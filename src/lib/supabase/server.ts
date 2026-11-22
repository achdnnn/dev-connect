import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./env";

/**
 * Klien untuk Server Component, Server Action, dan Route Handler.
 * Selalu buat klien baru per request. Penulisan cookie ditangani proxy;
 * di sini kegagalan menulis cookie sengaja diabaikan.
 */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabaseConfig();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet, headers) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Component tidak dapat menulis cookie; proxy yang menangani refresh.
        }
        // Header cache tidak dapat diatur dari sini; proxy mengatur header tersebut.
        void headers;
      },
    },
  });
}
