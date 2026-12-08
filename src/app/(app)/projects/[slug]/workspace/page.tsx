import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldIcon } from "@/components/ui/icons";
import { ProjectStatusBadge } from "@/components/ui/status-badge";
import { MemberManagement } from "@/components/workspace/member-management";
import { TaskBoard } from "@/components/workspace/task-board";
import { requireUser } from "@/lib/auth";
import { getWorkspaceData } from "@/lib/tasks";

export const metadata: Metadata = {
  title: "Workspace Proyek",
};

export default async function ProjectWorkspacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser(`/projects/${slug}/workspace`);
  const result = await getWorkspaceData(slug, user.id);

  if (result.status === "not_found") notFound();

  if (result.status === "forbidden") {
    return (
      <section className="mx-auto max-w-lg rounded-card border border-line bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
          <ShieldIcon className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-ink">Akses Workspace Ditolak</h1>
        <p className="mt-2 text-sm text-muted">
          Hanya anggota aktif proyek{" "}
          <span className="font-semibold text-ink">{result.projectTitle}</span> yang dapat melihat
          workspace internal dan daftar tugas.
        </p>
        <Link
          href={`/projects/${result.projectSlug}`}
          className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          Kembali ke Detail Proyek
        </Link>
      </section>
    );
  }

  const { project, tasks } = result;
  const activeMembers = project.members.filter((m) => m.status === "active");
  const isOwner = project.ownerId === user.id;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
              Workspace Internal Anggota
            </span>
            <ProjectStatusBadge status={project.status} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {project.title}
          </h1>
          <p className="text-sm text-muted">
            Kelola tugas kolaborasi dan anggota aktif proyek ini.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-surface px-4 text-sm font-semibold text-ink hover:bg-surface-subtle"
          >
            Detail Publik
          </Link>
          {isOwner ? (
            <Link
              href={`/projects/${project.slug}/edit`}
              className="inline-flex min-h-11 items-center rounded-lg bg-accent-soft px-4 text-sm font-semibold text-accent hover:bg-indigo-100"
            >
              Pengaturan Proyek
            </Link>
          ) : null}
        </div>
      </header>

      <TaskBoard
        projectId={project.id}
        slug={project.slug}
        currentUserId={user.id}
        isOwner={isOwner}
        activeMembers={activeMembers}
        tasks={tasks}
      />

      <MemberManagement
        projectId={project.id}
        slug={project.slug}
        currentUserId={user.id}
        isOwner={isOwner}
        activeMembers={activeMembers}
      />
    </div>
  );
}
