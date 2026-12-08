import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-ink">DevConnect</p>
          <p className="mt-1">
            Platform kolaborasi proyek untuk belajar, membangun tim, dan mendokumentasikan karya
            portofolio.
          </p>
        </div>
        <nav aria-label="Navigasi footer" className="flex flex-wrap gap-4">
          <Link href="/projects" className="py-1 hover:text-accent hover:underline">
            Jelajahi Proyek
          </Link>
          <Link href="/showcase" className="py-1 hover:text-accent hover:underline">
            Showcase
          </Link>
          <Link href="/register" className="py-1 hover:text-accent hover:underline">
            Daftar
          </Link>
          <Link href="/login" className="py-1 hover:text-accent hover:underline">
            Masuk
          </Link>
        </nav>
      </div>
    </footer>
  );
}
