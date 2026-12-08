import { expect, test } from "@playwright/test";

test.describe("Phase 2–6 — alur publik, guard privat, responsif, dan aksesibilitas", () => {
  test("halaman publik utama dapat dimuat tanpa error dan tanpa overflow horizontal", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });

      for (const path of ["/", "/projects", "/showcase", "/login", "/register"]) {
        await page.goto(path);
        await expect(page.locator("main#main-content")).toBeVisible();

        const hasHorizontalOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth;
        });
        expect(
          hasHorizontalOverflow,
          `Overflow horizontal terdeteksi di ${path} (${width}px)`,
        ).toBe(false);
      }
    }

    expect(pageErrors).toEqual([]);
  });

  test("navigasi mobile dapat dibuka dan ditutup dengan keyboard/klik", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");

    const toggle = page.getByRole("button", { name: "Buka menu navigasi" });
    await expect(toggle).toBeVisible();
    await toggle.click();

    await expect(page.getByRole("navigation", { name: "Navigasi seluler" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("navigation", { name: "Navigasi seluler" })).toBeHidden();
  });

  test("katalog proyek dan showcase menampilkan filter dan empty state dengan aman", async ({
    page,
  }) => {
    await page.goto("/projects");
    await expect(page.getByRole("heading", { name: "Jelajahi Proyek" })).toBeVisible();
    await expect(page.getByLabel("Cari proyek")).toBeVisible();

    await page.goto("/projects?q=kata-kunci-yang-tidak-mungkin-ada-12345");
    await expect(page.getByTestId("projects-empty")).toBeVisible();

    await page.goto("/showcase");
    await expect(page.getByRole("heading", { name: "Showcase Karya Tim" })).toBeVisible();
  });

  test("rute privat menolak akses anonim dan mengarahkan ke login", async ({ page }) => {
    const protectedRoutes = [
      "/dashboard",
      "/my-projects",
      "/join-requests",
      "/projects/new",
      "/projects/contoh-slug/workspace",
      "/moderation",
    ];

    for (const route of protectedRoutes) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/login/);
    }
  });
});
