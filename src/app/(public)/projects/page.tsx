import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectFilters } from "@/components/projects/project-filters";
import { EmptyState } from "@/components/ui/empty-state";
import { FolderKanbanIcon, PlusIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/pagination";
import { getSkillsCatalog } from "@/lib/profile";
import { listPublicProjects } from "@/lib/projects";
import { projectFilterSchema } from "@/lib/validation/projects";

export const metadata: Metadata = {
  title: "Jelajahi Proyek",
  description: "Cari proyek kolaboratif berdasarkan kategori, status, teknologi, dan skill.",
};

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pickFirst(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

async function ProjectsCatalogContent({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const parsed = projectFilterSchema.parse({
    q: pickFirst(raw.q),
    category: pickFirst(raw.category),
    status: pickFirst(raw.status),
    skill: pickFirst(raw.skill),
    tech: pickFirst(raw.tech),
    page: pickFirst(raw.page) || "1",
  });

  const [skills, result] = await Promise.all([
    getSkillsCatalog(),
    listPublicProjects({
      q: parsed.q,
      category: parsed.category,
      status: parsed.status,
      skill: parsed.skill,
      tech: parsed.tech,
      page: parsed.page,
      pageSize: 9,
    }),
  ]);

  function buildPageHref(targetPage: number): string {
    const params = new URLSearchParams();
    if (parsed.q) params.set("q", parsed.q);
    if (parsed.category) params.set("category", parsed.category);
    if (parsed.status) params.set("status", parsed.status);
    if (parsed.skill) params.set("skill", parsed.skill);
    if (parsed.tech) params.set("tech", parsed.tech);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/projects?${qs}` : "/projects";
  }

  return (
    <div className="space-y-6">
      <ProjectFilters
        skills={skills}
        initial={{
          q: parsed.q,
          category: parsed.category,
          status: parsed.status,
          skill: parsed.skill,
          tech: parsed.tech,
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <p data-testid="projects-total-count">
          Menampilkan <span className="font-semibold text-ink">{result.items.length}</span> dari{" "}
          <span className="font-semibold text-ink">{result.total}</span> proyek publik
        </p>
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          testId="projects-empty"
          icon={<FolderKanbanIcon className="h-6 w-6" />}
          title="Belum ada proyek yang cocok"
          description="Coba ubah kata kunci atau reset filter pencarian, atau jadilah yang pertama mempublikasikan proyek baru."
          actionLabel="Publikasikan Proyek"
          actionHref="/projects/new"
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
          <Pagination page={result.page} totalPages={result.totalPages} buildHref={buildPageHref} />
        </>
      )}
    </div>
  );
}

export default function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Jelajahi Proyek</h1>
          <p className="mt-1.5 text-sm text-muted">
            Temukan proyek kolaboratif sesuai skill dan komitmen waktu Anda.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          <PlusIcon className="h-4 w-4" />
          Buat Proyek
        </Link>
      </header>

      <Suspense
        fallback={
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-56 animate-pulse rounded-card border border-line bg-surface p-5"
              />
            ))}
          </div>
        }
      >
        <ProjectsCatalogContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
