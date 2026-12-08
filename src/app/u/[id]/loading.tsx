export default function Loading() {
  return (
    <div
      className="mx-auto w-full max-w-2xl space-y-6"
      role="status"
      aria-label="Memuat profil publik"
    >
      <div className="h-48 animate-pulse rounded-card border border-line bg-surface" />
      <div className="h-32 animate-pulse rounded-card border border-line bg-surface" />
      <span className="sr-only">Memuat profil publik…</span>
    </div>
  );
}
