export default function ProjectsLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat daftar proyek">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-line/70" />
      <div className="h-32 animate-pulse rounded-card border border-line bg-surface" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-56 animate-pulse rounded-card border border-line bg-surface p-5"
          />
        ))}
      </div>
    </div>
  );
}
