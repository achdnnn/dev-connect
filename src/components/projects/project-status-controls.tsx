"use client";

import { useActionState, useRef, useState } from "react";
import { changeProjectStatusAction, deleteDraftProjectAction } from "@/actions/projects";
import {
  destructiveButtonClass,
  FormMessage,
  secondaryButtonClass,
} from "@/components/forms/form-parts";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ProjectStatusBadge, type ProjectStatus } from "@/components/ui/status-badge";
import { ALLOWED_PROJECT_TRANSITIONS } from "@/lib/domain/projects";
import { initialActionState } from "@/lib/validation/action-state";

export function ProjectStatusControls({
  projectId,
  slug,
  currentStatus,
}: {
  projectId: string;
  slug: string;
  currentStatus: ProjectStatus;
}) {
  const [statusState, statusAction, statusPending] = useActionState(
    changeProjectStatusAction,
    initialActionState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteDraftProjectAction,
    initialActionState,
  );

  const [pendingTransition, setPendingTransition] = useState<{
    to: ProjectStatus;
    label: string;
    confirmationText: string;
  } | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const statusFormRef = useRef<HTMLFormElement>(null);
  const nextStatusInputRef = useRef<HTMLInputElement>(null);
  const deleteFormRef = useRef<HTMLFormElement>(null);

  const transitions = ALLOWED_PROJECT_TRANSITIONS[currentStatus];

  function submitTransition(targetStatus: ProjectStatus) {
    if (!nextStatusInputRef.current || !statusFormRef.current) return;
    nextStatusInputRef.current.value = targetStatus;
    statusFormRef.current.requestSubmit();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-muted">Status saat ini:</span>
        <ProjectStatusBadge status={currentStatus} />
      </div>

      <FormMessage state={statusState} successTestId="status-updated" />
      <FormMessage state={deleteState} />

      {transitions.length === 0 ? (
        <p className="text-sm text-muted">
          Proyek berstatus selesai bersifat final. Anda dapat mempublikasikan showcase proyek ini.
        </p>
      ) : (
        <form ref={statusFormRef} action={statusAction} className="flex flex-wrap gap-2.5">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="slug" value={slug} />
          <input ref={nextStatusInputRef} type="hidden" name="newStatus" value="" />

          {transitions.map((t) => (
            <button
              key={t.to}
              type="button"
              disabled={statusPending}
              onClick={() => {
                if (t.requiresConfirmation && t.confirmationText) {
                  setPendingTransition({
                    to: t.to,
                    label: t.label,
                    confirmationText: t.confirmationText,
                  });
                } else {
                  submitTransition(t.to);
                }
              }}
              className={
                t.to === "open"
                  ? "inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong disabled:opacity-50"
                  : secondaryButtonClass
              }
            >
              {statusPending ? "Memproses…" : t.label}
            </button>
          ))}
        </form>
      )}

      {currentStatus === "draft" ? (
        <div className="border-t border-line pt-4">
          <form ref={deleteFormRef} action={deleteAction}>
            <input type="hidden" name="projectId" value={projectId} />
            <button
              type="button"
              disabled={deletePending}
              onClick={() => setConfirmDeleteOpen(true)}
              className={destructiveButtonClass}
            >
              {deletePending ? "Menghapus…" : "Hapus Draft"}
            </button>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingTransition)}
        title={pendingTransition?.label ?? "Konfirmasi"}
        description={pendingTransition?.confirmationText ?? ""}
        confirmLabel={pendingTransition?.label ?? "Lanjutkan"}
        tone={pendingTransition?.to === "closed" ? "destructive" : "primary"}
        pending={statusPending}
        onCancel={() => setPendingTransition(null)}
        onConfirm={() => {
          if (!pendingTransition) return;
          const target = pendingTransition.to;
          setPendingTransition(null);
          submitTransition(target);
        }}
      />

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Hapus draft proyek?"
        description="Draft proyek yang dihapus tidak lagi muncul di daftar proyek Anda."
        confirmLabel="Ya, hapus draft"
        tone="destructive"
        pending={deletePending}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          deleteFormRef.current?.requestSubmit();
        }}
      />
    </div>
  );
}
