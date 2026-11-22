import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight text-ink hover:text-accent">
          DevConnect
        </Link>
        <nav aria-label="Navigasi utama" className="flex items-center gap-4 text-sm">
          <Link href="/" className="rounded px-2 py-1 text-muted hover:text-accent">
            Beranda
          </Link>
          <span
            className="rounded border border-line px-2 py-1 text-muted"
            title="Fitur ini masuk fase berikutnya"
          >
            Proyek · segera
          </span>
        </nav>
      </div>
    </header>
  );
}
