import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLinkIcon } from "@/components/ui/icons";
import { getCategoryLabel } from "@/lib/domain/projects";
import { getPublicShowcaseBySlug } from "@/lib/showcases";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const showcase = await getPublicShowcaseBySlug(slug);
  if (!showcase) return { title: "Showcase tidak ditemukan" };
  return {
    title: `${showcase.projectTitle} — Showcase`,
    description: showcase.headline,
  };
}

export default async function ShowcaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const showcase = await getPublicShowcaseBySlug(slug);

  if (!showcase) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <Link href="/showcase" className="text-sm font-medium text-accent hover:underline">
        ← Kembali ke galeri showcase
      </Link>

      <header className="overflow-hidden rounded-card border border-line bg-surface shadow-[var(--shadow-soft)]">
        {showcase.coverImageUrl ? (
          <div className="relative aspect-[16/9] w-full border-b border-line bg-surface-subtle">
            <Image
              src={showcase.coverImageUrl}
              alt={`Sampul showcase ${showcase.projectTitle}`}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        ) : null}

        <div className="space-y-4 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-muted">
              {getCategoryLabel(showcase.projectCategory)}
            </span>
            {showcase.isDemo ? (
              <span className="rounded-md border border-indigo-200 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                Contoh Demo
              </span>
            ) : null}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {showcase.projectTitle}
          </h1>
          <p className="text-base font-medium text-ink/90">{showcase.headline}</p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {showcase.demoUrl ? (
              <a
                href={showcase.demoUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
              >
                Buka Demo
                <ExternalLinkIcon className="h-4 w-4" />
              </a>
            ) : null}
            {showcase.repositoryUrl ? (
              <a
                href={showcase.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-subtle"
              >
                Repositori Kode
                <ExternalLinkIcon className="h-4 w-4" />
              </a>
            ) : null}
            <Link
              href={`/projects/${showcase.projectSlug}`}
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-accent hover:underline"
            >
              Lihat Halaman Proyek
            </Link>
          </div>
        </div>
      </header>

      <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <h2 className="text-lg font-semibold text-ink">Hasil & Dokumentasi</h2>
        <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink/90">
          {showcase.resultDescription}
        </div>

        {showcase.technologies.length > 0 ? (
          <div className="mt-6 border-t border-line pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Teknologi</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {showcase.technologies.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-6 border-t border-line pt-4 text-sm text-muted">
          Dipimpin oleh{" "}
          <Link
            href={`/u/${showcase.ownerId}`}
            className="font-semibold text-accent hover:underline"
          >
            {showcase.ownerName}
          </Link>
        </div>
      </section>
    </article>
  );
}
