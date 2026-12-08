import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (targetPage: number) => string;
}) {
  if (totalPages <= 1) return null;

  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Navigasi halaman"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5"
    >
      <p className="text-sm text-muted">
        Halaman <span className="font-semibold text-ink">{page}</span> dari{" "}
        <span className="font-semibold text-ink">{totalPages}</span>
      </p>
      <div className="flex items-center gap-2">
        {hasPrev ? (
          <Link
            href={buildHref(page - 1)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Sebelumnya
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface-subtle px-3.5 py-2 text-sm font-medium text-muted/60"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Sebelumnya
          </span>
        )}
        {hasNext ? (
          <Link
            href={buildHref(page + 1)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
          >
            Berikutnya
            <ChevronRightIcon className="h-4 w-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface-subtle px-3.5 py-2 text-sm font-medium text-muted/60"
          >
            Berikutnya
            <ChevronRightIcon className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
