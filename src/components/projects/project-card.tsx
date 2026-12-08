import Link from "next/link";
import { ArrowRightIcon, ClockIcon, UsersIcon } from "@/components/ui/icons";
import { ProjectStatusBadge } from "@/components/ui/status-badge";
import { getCategoryLabel } from "@/lib/domain/projects";
import type { ProjectSummary } from "@/lib/projects";

export function ProjectCard({
  project,
  showManageLinks = false,
}: {
  project: ProjectSummary;
  showManageLinks?: boolean;
}) {
  const requiredSkills = project.skills.filter((s) => s.isRequired);
  const displaySkills = (requiredSkills.length > 0 ? requiredSkills : project.skills).slice(0, 4);

  return (
    <article className="group flex h-full flex-col justify-between rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-elevated)]">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            <span className="rounded-md bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-muted">
              {getCategoryLabel(project.category)}
            </span>
          </div>
          {project.isDemo ? (
            <span className="rounded-md border border-indigo-200 bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
              Contoh Demo
            </span>
          ) : null}
        </div>

        <div>
          <h3 className="text-lg font-semibold leading-snug text-ink group-hover:text-accent">
            <Link href={`/projects/${project.slug}`} className="hover:underline">
              {project.title}
            </Link>
          </h3>
          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">
            {project.summary}
          </p>
        </div>

        {project.technologies.length > 0 ? (
          <div className="flex flex-wrap gap-1.5" aria-label="Teknologi proyek">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-line bg-canvas px-2 py-0.5 text-xs font-medium text-ink"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 4 ? (
              <span className="px-1 py-0.5 text-xs text-muted">
                +{project.technologies.length - 4}
              </span>
            ) : null}
          </div>
        ) : null}

        {displaySkills.length > 0 ? (
          <div className="flex flex-wrap gap-1.5" aria-label="Skill yang dibutuhkan">
            {displaySkills.map((skill) => (
              <span
                key={skill.skillId}
                className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent"
              >
                {skill.name}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-5 space-y-3 border-t border-line pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <UsersIcon className="h-3.5 w-3.5" />
            {project.teamSizeTarget
              ? `${project.activeMemberCount}/${project.teamSizeTarget} anggota`
              : `${project.activeMemberCount} anggota aktif`}
          </span>
          {project.commitmentLabel ? (
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="h-3.5 w-3.5" />
              {project.commitmentLabel}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted">
            Oleh <span className="font-medium text-ink">{project.ownerName}</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {showManageLinks ? (
              <>
                <Link
                  href={`/projects/${project.slug}/workspace`}
                  className="inline-flex min-h-11 items-center rounded-lg border border-line px-3 text-xs font-semibold text-ink hover:bg-surface-subtle"
                >
                  Workspace
                </Link>
                <Link
                  href={`/projects/${project.slug}/edit`}
                  className="inline-flex min-h-11 items-center rounded-lg bg-accent-soft px-3 text-xs font-semibold text-accent hover:bg-indigo-100"
                >
                  Kelola
                </Link>
              </>
            ) : (
              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent hover:underline"
              >
                Lihat detail
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
