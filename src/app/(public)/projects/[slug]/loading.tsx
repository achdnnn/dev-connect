export default function ProjectDetailLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat detail proyek">
      <div className="h-40 animate-pulse rounded-card border border-line bg-surface" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-card border border-line bg-surface lg:col-span-2" />
        <div className="h-72 animate-pulse rounded-card border border-line bg-surface" />
      </div>
    </div>
  );
}
