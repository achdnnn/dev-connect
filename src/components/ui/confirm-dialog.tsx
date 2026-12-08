"use client";

import { useEffect, useId, useRef } from "react";
import { XIcon } from "@/components/ui/icons";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "destructive" | "primary";
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Dialog konfirmasi aksesibel berbasis elemen `<dialog>` native:
 * memindahkan fokus masuk, mendukung Escape, dan mengembalikan fokus ke pemicu.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Batal",
  tone = "destructive",
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) return null;

  const confirmClasses =
    tone === "destructive"
      ? "bg-destructive text-white hover:bg-red-700"
      : "bg-accent text-white hover:bg-accent-strong";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-line bg-surface p-6 text-ink shadow-[var(--shadow-elevated)] backdrop:bg-slate-900/50"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-lg font-semibold text-ink">
          {title}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          aria-label="Tutup dialog"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:bg-surface-subtle hover:text-ink disabled:opacity-50"
        >
          <XIcon className="h-5 w-5" />
        </button>
      </div>
      <p id={descId} className="mt-2 text-sm leading-relaxed text-muted">
        {description}
      </p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-subtle disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className={`inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${confirmClasses}`}
        >
          {pending ? "Memproses…" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
