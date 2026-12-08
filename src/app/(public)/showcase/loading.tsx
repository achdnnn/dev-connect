export default function ShowcaseLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat showcase">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-line/70" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-72 animate-pulse rounded-card border border-line bg-surface" />
        ))}
      </div>
    </div>
  );
}
