import { expect, test } from "@playwright/test";

const hasSupabase =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const hasAccount = Boolean(process.env.E2E_TEST_EMAIL && process.env.E2E_TEST_PASSWORD);

test.describe("Phase 1 — identitas dan profil", () => {
  test("halaman autentikasi tidak di-cache publik", async ({ page }) => {
    const response = await page.goto("/login");

    const cacheControl = response?.headers()["cache-control"] ?? "";
    expect(cacheControl).toContain("no-store");
    expect(response?.headers()["cdn-cache-control"]).toBeUndefined();
  });

  test("formulir pendaftaran menampilkan validasi dan pesan generik", async ({ page }) => {
    await page.goto("/register");

    await page.getByLabel("Nama tampilan").fill("");
    await page.getByLabel("Email", { exact: true }).fill("bukan-email");
    await page.getByLabel("Kata sandi", { exact: true }).fill("pendek");
    await page.getByRole("button", { name: "Daftar" }).click();

    await expect(page.getByText("Nama tampilan wajib diisi.").first()).toBeVisible();
    await expect(page.getByText("Masukkan alamat email yang valid.").first()).toBeVisible();
    await expect(page.getByText("Kata sandi minimal 8 karakter.").first()).toBeVisible();
  });

  test("pendaftaran tidak membocorkan status email", async ({ page }) => {
    test.skip(!hasSupabase, "Membutuhkan Supabase yang dikonfigurasi (lihat .env.example).");
    const email = `phase1-${Date.now()}@example.test`;

    await page.goto("/register");
    await page.getByLabel("Nama tampilan").fill("Penguji Phase 1");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Kata sandi", { exact: true }).fill("kata-sandi-uji-123");
    await page.getByRole("button", { name: "Daftar" }).click();

    await expect(page.getByTestId("register-success")).toContainText("Jika email dapat digunakan");
  });

  test.describe("dengan akun uji yang sudah dikonfirmasi", () => {
    test.skip(!hasAccount, "Butuh E2E_TEST_EMAIL dan E2E_TEST_PASSWORD.");

    test("masuk, memperbarui profil, keluar, lalu rute privat ditolak", async ({ page }) => {
      await page.goto("/login");
      await page.getByLabel("Email", { exact: true }).fill(process.env.E2E_TEST_EMAIL!);
      await page.getByLabel("Kata sandi", { exact: true }).fill(process.env.E2E_TEST_PASSWORD!);
      await page.getByRole("button", { name: "Masuk" }).click();

      await expect(page.getByRole("heading", { name: "Profil saya" })).toBeVisible();

      const newBio = `Bio uji ${Date.now()}`;
      await page.getByLabel("Bio").fill(newBio);
      await page.getByRole("button", { name: "Simpan profil" }).click();
      await expect(page.getByTestId("profile-saved")).toContainText("Profil berhasil diperbarui");
      await expect(page.getByLabel("Bio")).toHaveValue(newBio);

      await page.getByRole("button", { name: "Keluar" }).click();
      await expect(page).toHaveURL(/\/login$/);

      await page.goto("/profile");
      await expect(page).toHaveURL(/\/login/);
      await expect(page.getByRole("heading", { name: "Masuk" })).toBeVisible();
    });
  });

  test("profil publik tidak menampilkan email", async ({ page }) => {
    test.skip(!hasSupabase, "Membutuhkan Supabase yang dikonfigurasi (lihat .env.example).");
    const userId = process.env.E2E_TEST_USER_ID;
    test.skip(!userId, "Butuh E2E_TEST_USER_ID untuk memeriksa profil publik.");

    await page.goto(`/u/${userId}`);
    await expect(page.getByText("Profil publik")).toBeVisible();
    await expect(page.getByText(process.env.E2E_TEST_EMAIL ?? "__tidak_ada_email__")).toHaveCount(
      0,
    );
  });
});
