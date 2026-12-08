import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JoinRequestBox } from "@/components/projects/join-request-box";
import { ReportFormBox } from "@/components/moderation/report-form-box";
import {
  ClockIcon,
  EditIcon,
  FolderKanbanIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { ProjectStatusBadge } from "@/components/ui/status-badge";
import { getVerifiedUser } from "@/lib/auth";
import { getCategoryLabel } from "@/lib/domain/projects";
import { getLatestJoinRequestForProject } from "@/lib/membership";
import { getProjectBySlug } from "@/lib/projects";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Proyek tidak ditemukan" };
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, currentUser] = await Promise.all([getProjectBySlug(slug), getVerifiedUser()]);

  if (!project) notFound();

  const isOwner = Boolean(currentUser && currentUser.id === project.ownerId);
  const activeMembers = project.members.filter((m) => m.status === "active");
  const isActiveMember = Boolean(
    currentUser && activeMembers.some((m) => m.userId === currentUser.id),
  );
  const latestJoinRequest =
    currentUser && !isOwner && !isActiveMember
      ? await getLatestJoinRequestForProject(project.id, currentUser.id)
      : null;
  const requiredSkills = project.skills.filter((s) => s.isRequired);
  const optionalSkills = project.skills.filter((s) => !s.isRequired);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/projects" className="text-sm font-medium text-accent hover:underline">
          ← Kembali ke daftar proyek
        </Link>
        {isOwner || isActiveMember ? (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/projects/${project.slug}/workspace`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
            >
              <FolderKanbanIcon className="h-4 w-4" />
              Buka Workspace
            </Link>
            {isOwner ? (
              <Link
                href={`/projects/${project.slug}/edit`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-subtle"
              >
                <EditIcon className="h-4 w-4" />
                Kelola Proyek
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* 1. Judul dan status */}
      <header className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <ProjectStatusBadge status={project.status} />
          <span className="rounded-md bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-muted">
            {getCategoryLabel(project.category)}
          </span>
          {project.isDemo ? (
            <span className="rounded-md border border-indigo-200 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
              Contoh Demo
            </span>
          ) : null}
          {project.hiddenAt ? (
            <span className="rounded-md border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-800">
              Disembunyikan Moderator
            </span>
          ) : null}
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {project.title}
        </h1>
        {/* 2. Ringkasan dan tujuan */}
        <p className="mt-3 text-base leading-relaxed text-muted">{project.summary}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
            <h2 className="text-lg font-semibold text-ink">Tujuan & Ruang Lingkup</h2>
            <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink/90">
              {project.description}
            </div>
          </section>

          {/* 3. Kebutuhan skill dan jumlah anggota */}
          <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
            <h2 className="text-lg font-semibold text-ink">Kebutuhan Skill & Tim</h2>
            <div className="mt-4 space-y-4">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Skill prioritas
                </h3>
                {requiredSkills.length === 0 ? (
                  <p className="mt-1.5 text-sm text-muted">Belum ada skill prioritas ditentukan.</p>
                ) : (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {requiredSkills.map((skill) => (
                      <li
                        key={skill.skillId}
                        className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent"
                      >
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {optionalSkills.length > 0 ? (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Skill tambahan (nilai plus)
                  </h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {optionalSkills.map((skill) => (
                      <li
                        key={skill.skillId}
                        className="rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-muted"
                      >
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* 4. Teknologi */}
              <div className="border-t border-line pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Teknologi yang digunakan
                </h3>
                {project.technologies.length === 0 ? (
                  <p className="mt-1.5 text-sm text-muted">Belum dicantumkan oleh pemilik.</p>
                ) : (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Anggota aktif publik (non-workspace) */}
          <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
            <h2 className="text-lg font-semibold text-ink">
              Anggota Tim ({activeMembers.length}
              {project.teamSizeTarget ? ` / ${project.teamSizeTarget}` : ""})
            </h2>
            <ul className="mt-4 divide-y divide-line">
              {activeMembers.map((member) => (
                <li key={member.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link
                    href={`/u/${member.userId}`}
                    className="text-sm font-medium text-ink hover:text-accent hover:underline"
                  >
                    {member.displayName}
                  </Link>
                  <span className="rounded-md bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-muted">
                    {member.projectRole === "owner" ? "Pemilik" : "Anggota"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          {/* 5. Estimasi komitmen/waktu & 6. Tentang pemilik */}
          <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
            <h2 className="text-base font-semibold text-ink">Ringkasan Kolaborasi</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex items-center gap-1.5 text-muted">
                  <UsersIcon className="h-4 w-4" />
                  Kapasitas tim
                </dt>
                <dd className="font-medium text-ink">
                  {project.teamSizeTarget
                    ? `${activeMembers.length} / ${project.teamSizeTarget} orang`
                    : `${activeMembers.length} anggota aktif`}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex items-center gap-1.5 text-muted">
                  <ClockIcon className="h-4 w-4" />
                  Komitmen
                </dt>
                <dd className="font-medium text-ink">
                  {project.commitmentLabel ?? "Fleksibel / belum ditentukan"}
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-line pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Pemilik proyek
              </p>
              <Link
                href={`/u/${project.ownerId}`}
                className="mt-1.5 inline-block text-sm font-semibold text-accent hover:underline"
              >
                {project.ownerName}
              </Link>
            </div>
          </section>

          {/* 7. Aksi bergabung (disempurnakan pada Phase 3) */}
          <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
            <h2 className="text-base font-semibold text-ink">Partisipasi</h2>
            {isOwner ? (
              <p className="mt-2 text-sm text-muted">
                Anda adalah pemilik proyek ini. Kelola informasi, status, atau tugas tim melalui
                tombol di atas.
              </p>
            ) : isActiveMember ? (
              <p className="mt-2 text-sm text-muted">
                Anda tercatat sebagai anggota aktif proyek ini. Buka workspace untuk melihat dan
                memperbarui tugas tim.
              </p>
            ) : !currentUser ? (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-muted">
                  Masuk atau daftar akun untuk mengajukan permintaan bergabung ke proyek ini.
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent(`/projects/${project.slug}`)}`}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
                >
                  Masuk untuk Bergabung
                </Link>
              </div>
            ) : (
              <JoinRequestBox
                projectId={project.id}
                slug={project.slug}
                projectStatus={project.status}
                latestRequest={latestJoinRequest}
              />
            )}
          </section>

          {/* 8. Informasi aturan dan ekspektasi */}
          <section className="rounded-card border border-line bg-surface-subtle p-5 text-xs leading-relaxed text-muted">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <ShieldIcon className="h-4 w-4 text-accent" />
              Aturan & Ekspektasi Komunitas
            </div>
            <p className="mt-2">
              DevConnect adalah ruang belajar dan kolaborasi sukarela untuk membangun portofolio.
              Platform ini tidak menjamin imbalan finansial atau penempatan kerja.
            </p>
          </section>

          {currentUser && !isOwner ? (
            <ReportFormBox projectId={project.id} targetLabel="proyek ini" />
          ) : null}
        </aside>
      </div>
    </div>
  );
}
