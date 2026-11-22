"use client";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto max-w-xl rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <h1 className="text-xl font-semibold text-ink">Halaman tidak dapat ditampilkan</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Terjadi kesalahan saat memuat halaman. Silakan coba lagi. Jika masalah berlanjut, hubungi
        pengelola aplikasi.
      </p>
      <button
        type="button"
        onClick={retry}
        className="mt-5 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
      >
        Coba lagi
      </button>
    </div>
  );
}
