"use client";

import { useActionState, useRef } from "react";
import { submitJoinRequestAction, withdrawJoinRequestAction } from "@/actions/join-requests";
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
import {
  JoinRequestStatusBadge,
  type JoinRequestStatus,
  type ProjectStatus,
} from "@/components/ui/status-badge";
import { initialActionState } from "@/lib/validation/action-state";

type JoinRequestBoxProps = {
  projectId: string;
  slug: string;
  projectStatus: ProjectStatus;
  latestRequest: { id: string; status: JoinRequestStatus; message: string } | null;
};

export function JoinRequestBox({
  projectId,
  slug,
  projectStatus,
  latestRequest,
}: JoinRequestBoxProps) {
  const [submitState, submitAction, submitPending] = useActionState(
    submitJoinRequestAction,
    initialActionState,
  );
  const [withdrawState, withdrawAction, withdrawPending] = useActionState(
    withdrawJoinRequestAction,
    initialActionState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  if (latestRequest?.status === "pending") {
    return (
      <div className="mt-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted">Status permintaan Anda</span>
          <JoinRequestStatusBadge status="pending" />
        </div>
        <p className="rounded-lg border border-line bg-canvas p-3 text-xs text-muted">
          “{latestRequest.message}”
        </p>
        <FormMessage state={withdrawState} />
        <form action={withdrawAction}>
          <input type="hidden" name="requestId" value={latestRequest.id} />
          <input type="hidden" name="slug" value={slug} />
          <button
            type="submit"
            disabled={withdrawPending}
            className={`${secondaryButtonClass} w-full`}
          >
            {withdrawPending ? "Menarik…" : "Tarik Permintaan"}
          </button>
        </form>
      </div>
    );
  }

  if (projectStatus !== "open") {
    return (
      <p className="mt-2 text-sm text-muted">
        Proyek ini sedang tidak membuka penerimaan anggota baru.
      </p>
    );
  }

  return (
    <form ref={formRef} action={submitAction} className="mt-3 space-y-3" noValidate>
      {latestRequest?.status === "rejected" ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          Permintaan Anda sebelumnya ditolak. Anda masih dapat mengirim pengajuan baru dengan pesan
          yang diperbarui.
        </p>
      ) : null}

      <FieldErrorSummary state={submitState} formRef={formRef} />
      <FormMessage state={submitState} successTestId="join-request-sent" />

      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="slug" value={slug} />

      <div>
        <label htmlFor="join-message" className={requiredLabelClass}>
          Pesan pengantar
        </label>
        <textarea
          id="join-message"
          name="message"
          rows={4}
          required
          minLength={5}
          maxLength={500}
          placeholder="Ceritakan pengalaman atau peran yang ingin Anda bantu dalam proyek ini."
          className={inputClass}
          {...fieldA11y("message", submitState.fieldErrors)}
        />
        <FieldError fieldErrors={submitState.fieldErrors} name="message" />
      </div>

      <button type="submit" disabled={submitPending} className={`${buttonClass} w-full`}>
        {submitPending ? "Mengirim…" : "Ajukan Bergabung"}
      </button>
    </form>
  );
}
