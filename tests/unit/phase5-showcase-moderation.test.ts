import { describe, expect, it } from "vitest";
import {
  createReportSchema,
  moderateHideSchema,
  setUserRoleSchema,
} from "@/lib/validation/moderation";
import {
  detectImageMimeFromBytes,
  extensionForImageMime,
  showcasePublishSchema,
  showcaseUpsertSchema,
} from "@/lib/validation/showcase";

describe("Phase 5 — validasi showcase, upload gambar, laporan, & moderasi", () => {
  it("mendeteksi magic bytes PNG/JPEG/WebP dan menolak berkas non-gambar", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(detectImageMimeFromBytes(png)).toBe("image/png");
    expect(extensionForImageMime("image/png")).toBe("png");

    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(detectImageMimeFromBytes(jpeg)).toBe("image/jpeg");

    const fakeScript = new TextEncoder().encode("<script>alert(1)</script>");
    expect(detectImageMimeFromBytes(fakeScript)).toBeNull();
  });

  it("memvalidasi skema showcase dan menolak URL javascript:", () => {
    const badUrl = showcaseUpsertSchema.safeParse({
      projectId: "11111111-1111-4111-8111-111111111111",
      slug: "proyek-uji",
      headline: "Hasil Karya Tim",
      resultDescription: "Deskripsi lengkap hasil proyek untuk portofolio kolaborasi tim.",
      demoUrl: "javascript:alert(1)",
    });
    expect(badUrl.success).toBe(false);

    const good = showcaseUpsertSchema.safeParse({
      projectId: "11111111-1111-4111-8111-111111111111",
      slug: "proyek-uji",
      headline: "Hasil Karya Tim",
      resultDescription: "Deskripsi lengkap hasil proyek untuk portofolio kolaborasi tim.",
      demoUrl: "https://demo.example.com",
      repositoryUrl: "https://github.com/contoh/repo",
    });
    expect(good.success).toBe(true);

    expect(
      showcasePublishSchema.parse({
        projectId: "11111111-1111-4111-8111-111111111111",
        slug: "proyek-uji",
        publish: "true",
      }).publish,
    ).toBe(true);
  });

  it("memastikan laporan menunjuk tepat satu target dan moderasi mewajibkan alasan", () => {
    expect(
      createReportSchema.safeParse({
        projectId: "11111111-1111-4111-8111-111111111111",
        reportedUserId: "22222222-2222-4222-8222-222222222222",
        category: "spam",
        description: "Laporan memiliki dua target sehingga harus ditolak.",
      }).success,
    ).toBe(false);

    expect(
      createReportSchema.safeParse({
        projectId: "11111111-1111-4111-8111-111111111111",
        category: "misleading",
        description: "Informasi proyek tidak sesuai dengan deskripsi.",
      }).success,
    ).toBe(true);

    expect(
      moderateHideSchema.safeParse({
        subjectType: "project",
        subjectId: "11111111-1111-4111-8111-111111111111",
        hide: "true",
        reason: "ok",
      }).success,
    ).toBe(false);

    expect(
      setUserRoleSchema.safeParse({
        targetUserId: "11111111-1111-4111-8111-111111111111",
        newRole: "moderator",
        reason: "Diangkat menjadi moderator komunitas.",
      }).success,
    ).toBe(true);
  });
});
