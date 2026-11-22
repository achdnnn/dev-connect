import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./env";

/**
 * Klien untuk Client Component. `createBrowserClient` sudah memakai singleton,
 * jadi aman dipanggil dari beberapa komponen.
 *
 * TODO(Phase 0, setelah project Supabase tersedia): gunakan
 * `createBrowserClient<Database>(...)` dari `@/types/database` hasil `npm run db:types`.
 */
export function createClient() {
  const { url, publishableKey } = getSupabaseConfig();
  return createBrowserClient(url, publishableKey);
}
