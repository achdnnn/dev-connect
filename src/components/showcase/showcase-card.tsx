import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ExternalLinkIcon, SparklesIcon } from "@/components/ui/icons";
import { getCategoryLabel } from "@/lib/domain/projects";
import type { ShowcaseItem } from "@/lib/showcases";

export function ShowcaseCard({ showcase }: { showcase: ShowcaseItem }) {
  return (
    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-card border border-line bg-surface shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-elevated)]">
      <div>
        {showcase.coverImageUrl ? (
          <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-line bg-surface-subtle">
            <Image
              src={showcase.coverImageUrl}
              alt={`Sampul showcase ${showcase.projectTitle}`}
              fill
              unoptimized
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        ) : (
          <div className="flex aspect-[16/9] w-full items-center justify-center border-b border-line bg-accent-soft text-accent">
            <SparklesIcon className="h-8 w-8" />
          </div>
        )}

        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-muted">
              {getCategoryLabel(showcase.projectCategory)}
            </span>
            {showcase.isDemo ? (
              <span className="rounded-md border border-indigo-200 bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
                Contoh Demo
              </span>
            ) : null}
          </div>

          <div>
            <h3 className="text-lg font-semibold leading-snug text-ink group-hover:text-accent">
              <Link href={`/showcase/${showcase.projectSlug}`} className="hover:underline">
                {showcase.projectTitle}
              </Link>
            </h3>
            <p className="mt-1 text-sm font-medium text-ink/80">{showcase.headline}</p>
            <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">
              {showcase.resultDescription}
            </p>
          </div>

          {showcase.technologies.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {showcase.technologies.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-line bg-canvas px-2 py-0.5 text-xs font-medium text-ink"
                >
                  {tech}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3.5">
        <span className="text-xs text-muted">
          Oleh <span className="font-medium text-ink">{showcase.ownerName}</span>
        </span>
        <div className="flex items-center gap-3">
          {showcase.demoUrl ? (
            <a
              href={showcase.demoUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-muted hover:text-accent"
            >
              Demo
              <ExternalLinkIcon className="h-3.5 w-3.5" />
            </a>
          ) : null}
          <Link
            href={`/showcase/${showcase.projectSlug}`}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent hover:underline"
          >
            Detail
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
