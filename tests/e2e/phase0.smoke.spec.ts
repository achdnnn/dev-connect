import { expect, test } from "@playwright/test";

test("beranda fondasi dapat dimuat tanpa error klien", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Temukan rekan tim");
  await expect(page.getByRole("navigation", { name: "Navigasi utama" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Jelajahi Proyek" }).first()).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("halaman yang tidak ada menampilkan pesan aman", async ({ page }) => {
  await page.goto("/halaman-yang-tidak-ada");

  await expect(page.getByRole("heading", { name: "Halaman tidak ditemukan" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Kembali ke beranda" })).toBeVisible();
});
