import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ProjectForm } from "@/components/projects/project-form";
import { ProjectStatusControls } from "@/components/projects/project-status-controls";
import { requireUser } from "@/lib/auth";
import { getSkillsCatalog } from "@/lib/profile";
import { getProjectBySlug } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Kelola Proyek",
};

export default async function EditProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser(`/projects/${slug}/edit`);
  const [project, catalog] = await Promise.all([getProjectBySlug(slug), getSkillsCatalog()]);

  if (!project) notFound();
  if (project.ownerId !== user.id) {
    redirect(`/projects/${project.slug}`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/projects/${project.slug}`}
            className="text-sm font-medium text-accent hover:underline"
          >
            ← Lihat halaman proyek
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Kelola: {project.title}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/projects/${project.slug}/workspace`}
            className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-surface px-4 text-sm font-semibold text-ink hover:bg-surface-subtle"
          >
            Buka Workspace
          </Link>
          {project.status === "completed" ? (
            <Link
              href={`/projects/${project.slug}/showcase`}
              className="inline-flex min-h-11 items-center rounded-lg bg-accent-soft px-4 text-sm font-semibold text-accent hover:bg-indigo-100"
            >
              Kelola Showcase
            </Link>
          ) : null}
        </div>
      </div>

      <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <h2 className="mb-4 text-lg font-semibold text-ink">Status & Siklus Hidup Proyek</h2>
        <ProjectStatusControls
          projectId={project.id}
          slug={project.slug}
          currentStatus={project.status}
        />
      </section>

      <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <ProjectForm catalog={catalog} mode="edit" project={project} />
      </section>
    </div>
  );
}
