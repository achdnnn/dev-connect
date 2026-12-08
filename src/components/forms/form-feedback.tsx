"use client";

import { useEffect, type RefObject } from "react";
import type { ActionState } from "@/lib/validation/action-state";

/**
 * Ringkasan error untuk hasil validasi Server Action.
 * Fokus dipindahkan ke field invalid pertama setelah state berubah.
 */
export function FieldErrorSummary({
  state,
  formRef,
}: {
  state: ActionState;
  formRef: RefObject<HTMLFormElement | null>;
}) {
  useEffect(() => {
    if (state.status !== "error" || !state.fieldErrors) return;

    const firstName = Object.keys(state.fieldErrors)[0];
    if (!firstName) return;

    const field = formRef.current?.querySelector<HTMLElement>(`#${firstName}`);
    field?.focus();
    field?.scrollIntoView({ block: "center" });
  }, [state, formRef]);

  if (state.status !== "error" || !state.fieldErrors) return null;

  const entries = Object.entries(state.fieldErrors).filter(([, messages]) => messages?.length);
  if (entries.length === 0) return null;

  return (
    <div
      role="alert"
      className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800"
    >
      <p className="font-medium">Periksa kolom berikut:</p>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {entries.map(([name, messages]) => (
          <li key={name}>
            <a
              href={`#${name}`}
              className="underline"
              onClick={(event) => {
                event.preventDefault();
                formRef.current?.querySelector<HTMLElement>(`#${name}`)?.focus();
              }}
            >
              {messages?.join(" ")}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
