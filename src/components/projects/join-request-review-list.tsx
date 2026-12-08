"use client";

import Link from "next/link";
import { useActionState } from "react";
import { reviewJoinRequestAction, withdrawJoinRequestAction } from "@/actions/join-requests";
import { buttonClass, FormMessage, secondaryButtonClass } from "@/components/forms/form-parts";
import { JoinRequestStatusBadge, ProjectStatusBadge } from "@/components/ui/status-badge";
import type { JoinRequestItem } from "@/lib/membership";
import { initialActionState } from "@/lib/validation/action-state";

function IncomingRequestCard({ item }: { item: JoinRequestItem }) {
  const [state, action, pending] = useActionState(reviewJoinRequestAction, initialActionState);
  const canProcess = item.status === "pending" && item.projectStatus === "open";

  return (
    <article className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted">
            Untuk proyek{" "}
            <Link
              href={`/projects/${item.projectSlug}`}
              className="font-semibold text-accent hover:underline"
            >
              {item.projectTitle}
            </Link>
          </p>
          <h3 className="mt-1 text-base font-semibold text-ink">
            <Link href={`/u/${item.userId}`} className="hover:text-accent hover:underline">
              {item.applicantName}
            </Link>
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ProjectStatusBadge status={item.projectStatus} />
          <JoinRequestStatusBadge status={item.status} />
        </div>
      </div>

      <p className="mt-3 whitespace-pre-wrap rounded-lg border border-line bg-canvas p-3 text-sm text-ink/90">
        {item.message}
      </p>

      <div className="mt-3">
        <FormMessage state={state} />
      </div>

      {item.status === "pending" ? (
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {canProcess ? (
            <form action={action} className="flex flex-wrap gap-2.5">
              <input type="hidden" name="requestId" value={item.id} />
              <input type="hidden" name="slug" value={item.projectSlug} />
              <button
                type="submit"
                name="decision"
                value="accept"
                disabled={pending}
                className={buttonClass}
              >
                {pending ? "Memproses…" : "Terima Anggota"}
              </button>
              <button
                type="submit"
                name="decision"
                value="reject"
                disabled={pending}
                className={secondaryButtonClass}
              >
                Tolak
              </button>
            </form>
          ) : (
            <p className="text-xs text-muted">
              Ubah status proyek menjadi Terbuka (open) untuk dapat memproses permintaan ini.
            </p>
          )}
        </div>
      ) : null}
    </article>
  );
}

function SentRequestCard({ item }: { item: JoinRequestItem }) {
  const [state, action, pending] = useActionState(withdrawJoinRequestAction, initialActionState);

  return (
    <article className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-ink">
            <Link
              href={`/projects/${item.projectSlug}`}
              className="hover:text-accent hover:underline"
            >
              {item.projectTitle}
            </Link>
          </h3>
        </div>
        <JoinRequestStatusBadge status={item.status} />
      </div>

      <p className="mt-3 whitespace-pre-wrap rounded-lg border border-line bg-canvas p-3 text-sm text-ink/90">
        {item.message}
      </p>

      <div className="mt-3">
        <FormMessage state={state} />
      </div>

      {item.status === "pending" ? (
        <form action={action} className="mt-4">
          <input type="hidden" name="requestId" value={item.id} />
          <input type="hidden" name="slug" value={item.projectSlug} />
          <button type="submit" disabled={pending} className={secondaryButtonClass}>
            {pending ? "Menarik…" : "Tarik Permintaan"}
          </button>
        </form>
      ) : null}
    </article>
  );
}

export function IncomingJoinRequestList({ items }: { items: JoinRequestItem[] }) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <IncomingRequestCard key={item.id} item={item} />
      ))}
    </div>
  );
}

export function SentJoinRequestList({ items }: { items: JoinRequestItem[] }) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <SentRequestCard key={item.id} item={item} />
      ))}
    </div>
  );
}
