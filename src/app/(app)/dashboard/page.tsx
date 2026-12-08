import type { Metadata } from "next";
import Link from "next/link";
import { ProjectCard } from "@/components/projects/project-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ArrowRightIcon, FolderKanbanIcon, PlusIcon } from "@/components/ui/icons";
import { TaskStatusBadge } from "@/components/ui/status-badge";
import { requireUser } from "@/lib/auth";
import { getDashboardSummary } from "@/lib/tasks";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const summary = await getDashboardSummary(user.id);
  const allWorkspaces = [...summary.owned, ...summary.joined];

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Dashboard</h1>
          <p className="mt-1.5 text-sm text-muted">
            Ringkasan proyek aktif, permintaan bergabung, dan tugas yang ditugaskan kepada Anda.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/projects"
            className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-surface px-4 text-sm font-semibold text-ink hover:bg-surface-subtle"
          >
            Jelajahi Proyek
          </Link>
          <Link
            href="/projects/new"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            <PlusIcon className="h-4 w-4" />
            Buat Proyek
          </Link>
        </div>
      </header>

      <section aria-label="Ringkasan metrik" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Proyek Dimiliki
          </p>
          <p className="mt-2 text-3xl font-bold text-ink">{summary.owned.length}</p>
        </div>
        <div className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Tim Diikuti</p>
          <p className="mt-2 text-3xl font-bold text-ink">{summary.joined.length}</p>
        </div>
        <div className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Permintaan Masuk Menunggu
          </p>
          <p className="mt-2 text-3xl font-bold text-accent">{summary.pendingIncomingCount}</p>
          <Link
            href="/join-requests"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
          >
            Tinjau permintaan
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Pengajuan Menunggu
          </p>
          <p className="mt-2 text-3xl font-bold text-ink">{summary.pendingSentCount}</p>
          <Link
            href="/join-requests"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
          >
            Pantau status
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <section aria-labelledby="assigned-tasks-title" className="space-y-4">
        <h2 id="assigned-tasks-title" className="text-xl font-semibold text-ink">
          Tugas Aktif Saya
        </h2>
        {summary.assignedTasks.length === 0 ? (
          <div className="rounded-card border border-dashed border-line-strong bg-surface p-6 text-sm text-muted">
            Belum ada tugas aktif yang ditugaskan kepada Anda saat ini.
          </div>
        ) : (
          <ul className="divide-y divide-line rounded-card border border-line bg-surface shadow-[var(--shadow-soft)]">
            {summary.assignedTasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div>
                  <Link
                    href={`/projects/${task.projectSlug}/workspace`}
                    className="text-sm font-semibold text-ink hover:text-accent hover:underline"
                  >
                    {task.title}
                  </Link>
                  <p className="text-xs text-muted">
                    Proyek: {task.projectTitle}
                    {task.dueDate ? ` · Tenggat: ${task.dueDate}` : ""}
                  </p>
                </div>
                <TaskStatusBadge status={task.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="workspaces-title" className="space-y-4">
        <h2 id="workspaces-title" className="text-xl font-semibold text-ink">
          Workspace Proyek Anda
        </h2>
        {allWorkspaces.length === 0 ? (
          <EmptyState
            icon={<FolderKanbanIcon className="h-6 w-6" />}
            title="Belum ada workspace aktif"
            description="Buat proyek baru atau bergabung dengan proyek terbuka untuk mulai berkolaborasi."
            actionLabel="Jelajahi Proyek"
            actionHref="/projects"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {allWorkspaces.slice(0, 6).map((project) => (
              <ProjectCard key={project.id} project={project} showManageLinks />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
