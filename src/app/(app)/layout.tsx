import Link from "next/link";
import { requireUser } from "@/lib/auth";

// Halaman akun membaca sesi per request, sehingga tidak dapat menjadi static shell.
export const instant = false;

/** Seluruh rute di group (app) hanya untuk pengguna dengan sesi terverifikasi. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <nav
        aria-label="Navigasi ruang kerja akun"
        className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-surface px-3 py-2 text-sm shadow-[var(--shadow-soft)]"
      >
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-lg px-3 font-medium text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
        >
          Dashboard
        </Link>
        <Link
          href="/my-projects"
          className="inline-flex min-h-11 items-center rounded-lg px-3 font-medium text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
        >
          Proyek Saya
        </Link>
        <Link
          href="/projects/new"
          className="inline-flex min-h-11 items-center rounded-lg px-3 font-medium text-accent transition-colors hover:bg-accent-soft"
        >
          + Buat Proyek
        </Link>
        <Link
          href="/join-requests"
          className="inline-flex min-h-11 items-center rounded-lg px-3 font-medium text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
        >
          Permintaan Bergabung
        </Link>
        <Link
          href="/profile"
          className="inline-flex min-h-11 items-center rounded-lg px-3 font-medium text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
        >
          Profil Saya
        </Link>
        {user.role === "moderator" || user.role === "admin" ? (
          <Link
            href="/moderation"
            className="inline-flex min-h-11 items-center rounded-lg px-3 font-medium text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
          >
            Moderasi
          </Link>
        ) : null}
      </nav>
      {children}
    </div>
  );
}
