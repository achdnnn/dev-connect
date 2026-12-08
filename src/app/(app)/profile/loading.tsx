export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-label="Memuat profil">
      <div className="h-8 w-48 animate-pulse rounded bg-line" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded bg-line" />
      <div className="h-64 animate-pulse rounded-card border border-line bg-surface" />
      <div className="h-40 animate-pulse rounded-card border border-line bg-surface" />
      <span className="sr-only">Memuat profil…</span>
    </div>
  );
}
