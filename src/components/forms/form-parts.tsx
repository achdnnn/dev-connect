import type { ActionState, FieldErrors } from "@/lib/validation/action-state";

export function fieldErrorId(name: string): string {
  return `${name}-error`;
}

export function describedBy(...ids: Array<string | undefined>): string | undefined {
  const value = ids.filter(Boolean).join(" ");
  return value.length > 0 ? value : undefined;
}

/** Menyambungkan input dengan pesan error dan helper text yang permanen. */
export function fieldA11y(
  name: string,
  fieldErrors: FieldErrors | undefined,
  extraIds: string[] = [],
) {
  const hasError = Boolean(fieldErrors?.[name]?.length);
  return {
    "aria-invalid": hasError || undefined,
    "aria-describedby": describedBy(...extraIds, hasError ? fieldErrorId(name) : undefined),
  };
}

export function FormMessage({
  state,
  successTestId,
}: {
  state: ActionState;
  successTestId?: string;
}) {
  if (state.status === "idle" || !state.message) return null;

  const tone =
    state.status === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-emerald-200 bg-emerald-50 text-emerald-800";

  return (
    <p
      role="status"
      aria-live="polite"
      data-testid={state.status === "success" ? successTestId : undefined}
      className={`rounded-lg border px-3.5 py-2.5 text-sm font-medium ${tone}`}
    >
      {state.message}
    </p>
  );
}

export function FieldError({
  fieldErrors,
  name,
}: {
  fieldErrors: FieldErrors | undefined;
  name: string;
}) {
  const messages = fieldErrors?.[name];
  if (!messages?.length) return null;

  return (
    <div
      id={fieldErrorId(name)}
      className="mt-1.5 space-y-1 text-sm text-red-700"
      aria-live="polite"
    >
      {messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </div>
  );
}

export const inputClass =
  "mt-1.5 block min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-sm text-ink transition-colors placeholder:text-muted/70 focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-60";

export const labelClass = "block text-sm font-medium text-ink";

/** Asterisk visual; `required` pada input tetap menjadi penanda semantik. */
export const requiredLabelClass = `${labelClass} after:ml-1 after:text-red-700 after:content-['*']`;

export const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50";

export const destructiveButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-destructive px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50";
