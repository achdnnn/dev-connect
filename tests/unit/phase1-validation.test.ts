import { describe, expect, it } from "vitest";
import {
  authCallbackSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";
import { httpUrlSchema, isSafeNextPath } from "@/lib/validation/common";
import {
  profileUpdateSchema,
  publicProfileRowSchema,
  userSkillActionSchema,
} from "@/lib/validation/profile";

const VALID_UUID = "11111111-1111-4111-8111-111111111111";

describe("skema autentikasi", () => {
  it("menerima registrasi dengan nama, email, dan kata sandi yang valid", () => {
    const result = registerSchema.safeParse({
      displayName: "  Ada  ",
      email: "ada@example.com",
      password: "kata-sandi-panjang",
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.displayName).toBe("Ada");
  });

  it("menolak nama kosong, email salah, dan kata sandi pendek", () => {
    const result = registerSchema.safeParse({
      displayName: "   ",
      email: "bukan-email",
      password: "pendek",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path[0]);
      expect(fields).toEqual(expect.arrayContaining(["displayName", "email", "password"]));
    }
  });

  it("membatasi panjang kata sandi hingga 72 karakter", () => {
    expect(
      registerSchema.safeParse({
        displayName: "Ada",
        email: "ada@example.com",
        password: "a".repeat(73),
      }).success,
    ).toBe(false);
  });

  it("menerima next yang merupakan path internal dan menolah open redirect", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.co", password: "12345678", next: "/profile" }).success,
    ).toBe(true);

    for (const next of [
      "https://jahat.example",
      "//jahat.example",
      "/\\jahat",
      "javascript:alert(1)",
    ]) {
      const result = loginSchema.safeParse({ email: "a@b.co", password: "12345678", next });
      expect(result.success).toBe(true);
      if (result.success) expect(result.data.next).toBeUndefined();
    }
  });

  it("menghapus next yang tidak aman pada callback", () => {
    expect(isSafeNextPath("/u/" + VALID_UUID)).toBe(true);
    expect(isSafeNextPath("//evil.test")).toBe(false);

    const parsed = authCallbackSchema.parse({
      code: "kode",
      type: "signup",
      next: "https://evil.test",
    });
    expect(parsed.next).toBeUndefined();
  });

  it("callback menolak bila kode dan token_hash tidak ada", () => {
    expect(authCallbackSchema.safeParse({ next: "/profile" }).success).toBe(false);
    expect(authCallbackSchema.safeParse({ token_hash: "hash", type: "email" }).success).toBe(true);
  });

  it("mengharuskan konfirmasi kata sandi yang sama saat reset", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "satu-sandi",
        confirmPassword: "dua-sandi",
      }).success,
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        password: "satu-sandi",
        confirmPassword: "satu-sandi",
      }).success,
    ).toBe(true);
  });

  it("lupa kata sandi hanya memerlukan email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "ada@example.com" }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "salah" }).success).toBe(false);
  });
});

describe("skema profil dan skill", () => {
  it("membatasi panjang display_name dan bio", () => {
    expect(profileUpdateSchema.safeParse({ displayName: "a".repeat(61) }).success).toBe(false);
    expect(
      profileUpdateSchema.safeParse({ displayName: "Ada", bio: "a".repeat(501) }).success,
    ).toBe(false);
    expect(profileUpdateSchema.parse({ displayName: "Ada" })).toEqual({
      displayName: "Ada",
      bio: null,
      portfolioUrl: null,
    });
  });

  it("hanya menerima URL http/https untuk portofolio", () => {
    expect(httpUrlSchema.safeParse("https://contoh.com").success).toBe(true);
    expect(httpUrlSchema.safeParse("http://contoh.com").success).toBe(true);
    expect(httpUrlSchema.safeParse("ftp://contoh.com").success).toBe(false);
    expect(httpUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
    expect(httpUrlSchema.safeParse("contoh.com").success).toBe(false);

    expect(
      profileUpdateSchema.safeParse({ displayName: "Ada", portfolioUrl: "ftp://x" }).success,
    ).toBe(false);
    expect(profileUpdateSchema.parse({ displayName: "Ada", portfolioUrl: "" }).portfolioUrl).toBe(
      null,
    );
  });

  it("mengubah string kosong menjadi null untuk bio", () => {
    expect(profileUpdateSchema.parse({ displayName: "Ada", bio: "   " }).bio).toBe(null);
  });

  it("membatasi label kemahiran dan mengharuskan skillId berupa UUID", () => {
    expect(
      userSkillActionSchema.safeParse({
        intent: "add",
        skillId: VALID_UUID,
        proficiencyLabel: "x".repeat(41),
      }).success,
    ).toBe(false);
    expect(userSkillActionSchema.safeParse({ intent: "add", skillId: "bukan-uuid" }).success).toBe(
      false,
    );
    expect(userSkillActionSchema.safeParse({ intent: "remove", skillId: VALID_UUID }).success).toBe(
      true,
    );
    expect(userSkillActionSchema.safeParse({ intent: "update", skillId: VALID_UUID }).success).toBe(
      false,
    );
  });

  it("mengurai baris profil publik tanpa informasi email", () => {
    const parsed = publicProfileRowSchema.parse({
      id: VALID_UUID,
      display_name: "Ada",
      bio: null,
      avatar_path: null,
      portfolio_url: null,
      created_at: "2026-01-01T00:00:00Z",
    });

    expect(parsed).not.toHaveProperty("email");
    expect(publicProfileRowSchema.safeParse({ ...parsed, email: "ada@example.com" }).success).toBe(
      true,
    );
  });
});
