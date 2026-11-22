import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">404</p>
      <h1 className="mt-2 text-xl font-semibold text-ink">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Alamat yang Anda buka tidak tersedia.</p>
      <Link
        href="/"
        className="mt-5 inline-block rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
      >
        Kembali ke beranda
      </Link>
    </div>
  );
}
