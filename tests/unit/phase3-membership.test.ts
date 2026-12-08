import { describe, expect, it } from "vitest";
import {
  leaveProjectSchema,
  removeMemberSchema,
  reviewJoinRequestSchema,
  submitJoinRequestSchema,
  withdrawJoinRequestSchema,
} from "@/lib/validation/membership";

describe("Phase 3 — validasi join requests & membership", () => {
  it("menolak pesan join request yang terlalu pendek atau melebihi 500 karakter", () => {
    const short = submitJoinRequestSchema.safeParse({
      projectId: "11111111-1111-4111-8111-111111111111",
      slug: "proyek-uji",
      message: "hai",
    });
    expect(short.success).toBe(false);

    const long = submitJoinRequestSchema.safeParse({
      projectId: "11111111-1111-4111-8111-111111111111",
      slug: "proyek-uji",
      message: "a".repeat(501),
    });
    expect(long.success).toBe(false);
  });

  it("menerima join request valid", () => {
    const ok = submitJoinRequestSchema.safeParse({
      projectId: "11111111-1111-4111-8111-111111111111",
      slug: "proyek-uji",
      message: "Saya ingin membantu mengerjakan antarmuka dan pengujian.",
    });
    expect(ok.success).toBe(true);
  });

  it("memvalidasi keputusan review join request hanya accept atau reject", () => {
    expect(
      reviewJoinRequestSchema.safeParse({
        requestId: "11111111-1111-4111-8111-111111111111",
        decision: "accept",
      }).success,
    ).toBe(true);
    expect(
      reviewJoinRequestSchema.safeParse({
        requestId: "11111111-1111-4111-8111-111111111111",
        decision: "force",
      }).success,
    ).toBe(false);
  });

  it("memvalidasi withdraw, removeMember, dan leaveProject", () => {
    expect(
      withdrawJoinRequestSchema.safeParse({
        requestId: "11111111-1111-4111-8111-111111111111",
      }).success,
    ).toBe(true);

    expect(
      removeMemberSchema.safeParse({
        projectId: "11111111-1111-4111-8111-111111111111",
        memberUserId: "22222222-2222-4222-8222-222222222222",
        slug: "proyek-uji",
      }).success,
    ).toBe(true);

    expect(
      leaveProjectSchema.safeParse({
        projectId: "11111111-1111-4111-8111-111111111111",
        slug: "proyek-uji",
      }).success,
    ).toBe(true);
  });
});
