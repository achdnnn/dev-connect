const foundationItems = [
  {
    title: "Aplikasi Next.js 16",
    detail: "App Router, TypeScript, Tailwind CSS, dan header keamanan sudah dikonfigurasi.",
  },
  {
    title: "Klien Supabase SSR",
    detail: "Klien browser, klien server, dan proxy untuk menyegarkan sesi dengan getClaims().",
  },
  {
    title: "Skema dasar & RLS",
    detail: "profiles dan account_controls dibuat lewat migration dengan RLS aktif.",
  },
  {
    title: "Pengujian otomatis",
    detail: "Vitest, Playwright, dan pgTAP sebagai dasar pengujian setiap fase.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section aria-labelledby="hero-title" className="space-y-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          Fase 0 — Fondasi teknis
        </p>
        <h1
          id="hero-title"
          className="max-w-3xl text-3xl font-bold tracking-tight text-ink sm:text-4xl"
        >
          DevConnect sedang disiapkan sebagai ruang bertemunya ide proyek dan kontributor.
        </h1>
        <p className="max-w-2xl text-base leading-7 text-muted">
          Fase ini hanya membangun fondasi: aplikasi yang berjalan, koneksi Supabase yang aman,
          migration dasar, serta alur pengujian. Pendaftaran, proyek, dan fitur komunitas belum
          tersedia.
        </p>
      </section>

      <section aria-labelledby="foundation-title" className="space-y-4">
        <h2 id="foundation-title" className="text-xl font-semibold text-ink">
          Yang sudah disiapkan
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {foundationItems.map((item) => (
            <li
              key={item.title}
              className="rounded-[var(--radius-card)] border border-line bg-surface p-5"
            >
              <h3 className="font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="next-title"
        className="rounded-[var(--radius-card)] border border-line bg-surface p-6"
      >
        <h2 id="next-title" className="text-lg font-semibold text-ink">
          Status
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Kode dan migration sudah disiapkan. Koneksi ke project Supabase dan deploy preview
          memerlukan kredensial serta akses Vercel sebelum dapat diverifikasi.
        </p>
      </section>
    </div>
  );
}
