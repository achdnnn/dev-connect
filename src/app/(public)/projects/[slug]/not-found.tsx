import Link from "next/link";

export default function ProjectNotFound() {
  return (
    <section className="mx-auto max-w-lg rounded-card border border-line bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
      <h1 className="text-2xl font-bold text-ink">Proyek tidak ditemukan</h1>
      <p className="mt-2 text-sm text-muted">
        Proyek ini mungkin masih berstatus draft, sudah dihapus, atau tautannya tidak valid.
      </p>
      <Link
        href="/projects"
        className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
      >
        Jelajahi proyek publik
      </Link>
    </section>
  );
}
