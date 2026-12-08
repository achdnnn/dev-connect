"use client";

import { useActionState, useRef, useState } from "react";
import { createReportAction } from "@/actions/reports";
import { FieldErrorSummary } from "@/components/forms/form-feedback";
import {
  buttonClass,
  FieldError,
  fieldA11y,
  FormMessage,
  inputClass,
  requiredLabelClass,
  secondaryButtonClass,
} from "@/components/forms/form-parts";
import { FlagIcon } from "@/components/ui/icons";
import { initialActionState } from "@/lib/validation/action-state";
import { REPORT_CATEGORIES } from "@/lib/validation/moderation";

export function ReportFormBox({
  projectId,
  reportedUserId,
  targetLabel,
}: {
  projectId?: string;
  reportedUserId?: string;
  targetLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(createReportAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted">
          Menemukan pelanggaran pada {targetLabel}?
        </span>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-muted hover:bg-surface-subtle hover:text-red-700"
        >
          <FlagIcon className="h-3.5 w-3.5" />
          {open ? "Tutup Form Laporan" : "Laporkan"}
        </button>
      </div>

      {open ? (
        <form
          ref={formRef}
          action={action}
          className="mt-4 space-y-3 border-t border-line pt-4"
          noValidate
        >
          <FieldErrorSummary state={state} formRef={formRef} />
          <FormMessage state={state} successTestId="report-submitted" />

          {projectId ? <input type="hidden" name="projectId" value={projectId} /> : null}
          {reportedUserId ? (
            <input type="hidden" name="reportedUserId" value={reportedUserId} />
          ) : null}

          <div>
            <label htmlFor="report-category" className={requiredLabelClass}>
              Kategori laporan
            </label>
            <select
              id="report-category"
              name="category"
              required
              defaultValue="spam"
              className={inputClass}
              {...fieldA11y("category", state.fieldErrors)}
            >
              {REPORT_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <FieldError fieldErrors={state.fieldErrors} name="category" />
          </div>

          <div>
            <label htmlFor="report-description" className={requiredLabelClass}>
              Keterangan pelanggaran
            </label>
            <textarea
              id="report-description"
              name="description"
              rows={3}
              required
              minLength={10}
              maxLength={1000}
              placeholder="Jelaskan secara singkat apa yang perlu ditinjau moderator."
              className={inputClass}
              {...fieldA11y("description", state.fieldErrors)}
            />
            <FieldError fieldErrors={state.fieldErrors} name="description" />
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending} className={buttonClass}>
              {pending ? "Mengirim…" : "Kirim Laporan"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className={secondaryButtonClass}>
              Batal
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
