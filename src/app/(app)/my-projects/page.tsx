import type { Metadata } from "next";
import Link from "next/link";
import { ProjectCard } from "@/components/projects/project-card";
import { EmptyState } from "@/components/ui/empty-state";
import { FolderKanbanIcon, PlusIcon } from "@/components/ui/icons";
import { requireUser } from "@/lib/auth";
import { listMyProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Proyek Saya",
};

export default async function MyProjectsPage() {
  const user = await requireUser("/my-projects");
  const { owned, joined } = await listMyProjects(user.id);

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Proyek Saya</h1>
          <p className="mt-1.5 text-sm text-muted">
            Kelola proyek yang Anda buat dan akses workspace proyek tempat Anda menjadi anggota.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          <PlusIcon className="h-4 w-4" />
          Buat Proyek Baru
        </Link>
      </header>

      <section aria-labelledby="owned-projects-title" className="space-y-4">
        <h2 id="owned-projects-title" className="text-xl font-semibold text-ink">
          Proyek yang Anda Miliki ({owned.length})
        </h2>
        {owned.length === 0 ? (
          <EmptyState
            icon={<FolderKanbanIcon className="h-6 w-6" />}
            title="Belum ada proyek yang Anda buat"
            description="Mulai proyek kolaboratif pertama Anda sebagai draft atau langsung publikasikan untuk mencari anggota."
            actionLabel="Buat Proyek"
            actionHref="/projects/new"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {owned.map((project) => (
              <ProjectCard key={project.id} project={project} showManageLinks />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="joined-projects-title" className="space-y-4">
        <h2 id="joined-projects-title" className="text-xl font-semibold text-ink">
          Proyek yang Anda Ikuti ({joined.length})
        </h2>
        {joined.length === 0 ? (
          <EmptyState
            title="Belum bergabung dengan proyek lain"
            description="Jelajahi katalog proyek terbuka dan ajukan permintaan bergabung sesuai skill Anda."
            actionLabel="Jelajahi Proyek"
            actionHref="/projects"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {joined.map((project) => (
              <ProjectCard key={project.id} project={project} showManageLinks />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
