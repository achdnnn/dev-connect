import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShowcaseEditor } from "@/components/showcase/showcase-editor";
import { requireUser } from "@/lib/auth";
import { getProjectBySlug } from "@/lib/projects";
import { getShowcaseByProjectId } from "@/lib/showcases";

export const metadata: Metadata = {
  title: "Kelola Showcase",
};

export default async function ProjectShowcaseManagePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser(`/projects/${slug}/showcase`);
  const project = await getProjectBySlug(slug);

  if (!project) notFound();
  if (project.ownerId !== user.id) redirect(`/projects/${project.slug}`);

  if (project.status !== "completed") {
    return (
      <section className="mx-auto max-w-lg rounded-card border border-line bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
        <h1 className="text-2xl font-bold text-ink">Showcase Belum Tersedia</h1>
        <p className="mt-2 text-sm text-muted">
          Proyek harus berstatus <span className="font-semibold text-ink">Selesai</span> terlebih
          dahulu sebelum Anda dapat membuat dan mempublikasikan showcase.
        </p>
        <Link
          href={`/projects/${project.slug}/edit`}
          className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          Kelola Status Proyek
        </Link>
      </section>
    );
  }

  const showcase = await getShowcaseByProjectId(project.id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href={`/projects/${project.slug}/edit`}
          className="text-sm font-medium text-accent hover:underline"
        >
          ← Kembali ke Pengaturan Proyek
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Showcase: {project.title}
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Dokumentasikan hasil proyek agar tampil di halaman Showcase publik DevConnect.
        </p>
      </div>

      <ShowcaseEditor projectId={project.id} slug={project.slug} showcase={showcase} />
    </div>
  );
}
