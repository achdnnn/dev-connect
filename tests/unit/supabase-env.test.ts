import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getSupabaseConfig, hasSupabaseConfig } from "@/lib/supabase/env";

const URL_KEY = "NEXT_PUBLIC_SUPABASE_URL";
const KEY_KEY = "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY";

const originalUrl = process.env[URL_KEY];
const originalKey = process.env[KEY_KEY];

describe("konfigurasi Supabase", () => {
  beforeEach(() => {
    delete process.env[URL_KEY];
    delete process.env[KEY_KEY];
  });

  afterEach(() => {
    if (originalUrl === undefined) delete process.env[URL_KEY];
    else process.env[URL_KEY] = originalUrl;

    if (originalKey === undefined) delete process.env[KEY_KEY];
    else process.env[KEY_KEY] = originalKey;
  });

  it("mengembalikan URL dan publishable key saat keduanya diisi", () => {
    process.env[URL_KEY] = "https://contoh.supabase.co";
    process.env[KEY_KEY] = "publishable-key";

    expect(getSupabaseConfig()).toEqual({
      url: "https://contoh.supabase.co",
      publishableKey: "publishable-key",
    });
    expect(hasSupabaseConfig()).toBe(true);
  });

  it("menolak konfigurasi yang tidak lengkap", () => {
    process.env[URL_KEY] = "https://contoh.supabase.co";

    expect(hasSupabaseConfig()).toBe(false);
    expect(() => getSupabaseConfig()).toThrow(/Supabase belum dikonfigurasi/);
  });
});
