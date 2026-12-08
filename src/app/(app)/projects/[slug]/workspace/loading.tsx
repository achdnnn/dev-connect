export default function WorkspaceLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat workspace proyek">
      <div className="h-32 animate-pulse rounded-card border border-line bg-surface" />
      <div className="h-48 animate-pulse rounded-card border border-line bg-surface" />
      <div className="grid gap-5 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-64 animate-pulse rounded-card border border-line bg-surface" />
        ))}
      </div>
    </div>
  );
}
