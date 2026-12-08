"use client";

import { useState } from "react";
import type { FieldErrors } from "@/lib/validation/action-state";
import { FieldError, fieldA11y, inputClass, requiredLabelClass } from "./form-parts";

export function PasswordInput({
  id,
  label,
  autoComplete,
  fieldErrors,
  minLength = 8,
  hint = "Minimal 8 karakter.",
}: {
  id: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  fieldErrors?: FieldErrors;
  minLength?: number;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  const hintId = `${id}-hint`;
  const a11y = fieldA11y(id, fieldErrors, [hintId]);

  return (
    <div>
      <label htmlFor={id} className={requiredLabelClass}>
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        minLength={minLength}
        required
        className={inputClass}
        aria-invalid={a11y["aria-invalid"]}
        aria-describedby={a11y["aria-describedby"]}
      />
      <p id={hintId} className="mt-1 text-xs text-muted">
        {hint}
      </p>
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${label.toLowerCase()}`}
        aria-pressed={visible}
        className="mt-2 min-h-11 rounded-md border border-line px-3 text-sm text-ink hover:bg-canvas"
      >
        {visible ? "Sembunyikan" : "Tampilkan"}
      </button>
      <FieldError fieldErrors={fieldErrors} name={id} />
    </div>
  );
}
