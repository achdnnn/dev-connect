import { describe, expect, it } from "vitest";
import {
  ALLOWED_PROJECT_TRANSITIONS,
  getCategoryLabel,
  isValidProjectTransition,
} from "@/lib/domain/projects";
import {
  createProjectSchema,
  parseTechnologiesText,
  projectFilterSchema,
} from "@/lib/validation/projects";

describe("Phase 2 — domain & validasi proyek", () => {
  it("mengikuti tabel transisi status PRD §8", () => {
    expect(isValidProjectTransition("draft", "open")).toBe(true);
    expect(isValidProjectTransition("draft", "completed")).toBe(false);
    expect(isValidProjectTransition("open", "in_progress")).toBe(true);
    expect(isValidProjectTransition("open", "closed")).toBe(true);
    expect(isValidProjectTransition("in_progress", "completed")).toBe(true);
    expect(isValidProjectTransition("closed", "open")).toBe(true);
    expect(ALLOWED_PROJECT_TRANSITIONS.completed).toEqual([]);
    expect(isValidProjectTransition("completed", "open")).toBe(false);
  });

  it("memvalidasi field wajib createProjectSchema dan menolak input terlalu pendek", () => {
    const invalid = createProjectSchema.safeParse({
      title: "AB",
      summary: "Pendek",
      description: "Kurang panjang",
      category: "invalid-cat",
    });

    expect(invalid.success).toBe(false);
  });

  it("menerima input proyek valid dengan target anggota dan komitmen", () => {
    const valid = createProjectSchema.safeParse({
      title: "Platform Belajar Kolaboratif",
      summary: "Membangun ruang belajar interaktif untuk mahasiswa teknik informatika.",
      description:
        "Kami membangun web app untuk latihan soal, berbagi catatan, dan proyek kelompok mahasiswa.",
      category: "education",
      commitmentLabel: "6 jam/minggu",
      teamSizeTarget: "4",
      technologiesRaw: "Next.js, TypeScript, Supabase",
      requiredSkillIds: ["11111111-1111-4111-8111-111111111111"],
      optionalSkillIds: [],
      intent: "publish",
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.teamSizeTarget).toBe(4);
      expect(valid.data.intent).toBe("publish");
    }
  });

  it("menormalisasi dan mendeduplikasi daftar teknologi", () => {
    expect(parseTechnologiesText("Next.js, next.js, Supabase, , Tailwind CSS")).toEqual([
      "Next.js",
      "Supabase",
      "Tailwind CSS",
    ]);
  });

  it("menyaring parameter filter proyek agar aman", () => {
    const parsed = projectFilterSchema.parse({
      q: "  kolaborasi  ",
      category: "web-app",
      status: "draft", // draft tidak boleh difilter di katalog publik
      skill: "INVALID SLUG!",
      page: "2",
    });

    expect(parsed.q).toBe("kolaborasi");
    expect(parsed.category).toBe("web-app");
    expect(parsed.status).toBe("");
    expect(parsed.skill).toBe("");
    expect(parsed.page).toBe(2);
    expect(getCategoryLabel("web-app")).toBe("Aplikasi Web");
  });
});
