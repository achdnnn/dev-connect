import type { Metadata } from "next";
import { Suspense } from "react";
import { ShowcaseCard } from "@/components/showcase/showcase-card";
import { EmptyState } from "@/components/ui/empty-state";
import { SparklesIcon } from "@/components/ui/icons";
import { listPublicShowcases } from "@/lib/showcases";

export const metadata: Metadata = {
  title: "Showcase Proyek",
  description:
    "Hasil karya dan dokumentasi proyek kolaboratif yang telah diselesaikan di DevConnect.",
};

export const instant = false;

async function ShowcaseGrid() {
  const showcases = await listPublicShowcases();

  if (showcases.length === 0) {
    return (
      <EmptyState
        testId="showcase-empty"
        icon={<SparklesIcon className="h-6 w-6" />}
        title="Belum ada showcase dipublikasikan"
        description="Showcase akan tampil setelah proyek mencapai status Selesai dan dipublikasikan oleh pemiliknya."
        actionLabel="Jelajahi Proyek"
        actionHref="/projects"
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {showcases.map((item) => (
        <ShowcaseCard key={item.id} showcase={item} />
      ))}
    </div>
  );
}

export default function ShowcasePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Showcase Karya Tim</h1>
        <p className="mt-1.5 text-sm text-muted">
          Dokumentasi hasil proyek yang telah selesai dikerjakan bersama di DevConnect.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 animate-pulse rounded-card border border-line bg-surface"
              />
            ))}
          </div>
        }
      >
        <ShowcaseGrid />
      </Suspense>
    </div>
  );
}
