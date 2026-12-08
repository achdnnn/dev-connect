import { describe, expect, it } from "vitest";
import { createTaskSchema, deleteTaskSchema, updateTaskSchema } from "@/lib/validation/tasks";

describe("Phase 4 — validasi workspace & tugas", () => {
  it("menolak judul tugas terlalu pendek atau tenggat salah format", () => {
    const shortTitle = createTaskSchema.safeParse({
      projectId: "11111111-1111-4111-8111-111111111111",
      slug: "proyek-uji",
      title: "A",
    });
    expect(shortTitle.success).toBe(false);

    const badDate = createTaskSchema.safeParse({
      projectId: "11111111-1111-4111-8111-111111111111",
      slug: "proyek-uji",
      title: "Buat form login",
      dueDate: "20-12-2026",
    });
    expect(badDate.success).toBe(false);
  });

  it("menerima pembuatan tugas valid dengan atau tanpa assignee/tenggat", () => {
    const valid = createTaskSchema.safeParse({
      projectId: "11111111-1111-4111-8111-111111111111",
      slug: "proyek-uji",
      title: "Implementasi filter proyek",
      description: "Tambahkan filter kategori dan skill di halaman discovery.",
      assigneeId: "",
      dueDate: "2026-12-30",
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.assigneeId).toBeNull();
      expect(valid.data.dueDate).toBe("2026-12-30");
    }
  });

  it("memvalidasi pembaruan status tugas dan penghapusan", () => {
    expect(
      updateTaskSchema.safeParse({
        taskId: "11111111-1111-4111-8111-111111111111",
        slug: "proyek-uji",
        status: "in_progress",
        assigneeId: "22222222-2222-4222-8222-222222222222",
      }).success,
    ).toBe(true);

    expect(
      updateTaskSchema.safeParse({
        taskId: "11111111-1111-4111-8111-111111111111",
        slug: "proyek-uji",
        status: "archived",
      }).success,
    ).toBe(false);

    expect(
      deleteTaskSchema.safeParse({
        taskId: "11111111-1111-4111-8111-111111111111",
        slug: "proyek-uji",
      }).success,
    ).toBe(true);
  });
});
