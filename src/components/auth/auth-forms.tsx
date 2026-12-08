"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import {
  forgotPasswordAction,
  loginAction,
  registerAction,
  resetPasswordAction,
} from "@/actions/auth";
import { FieldErrorSummary } from "@/components/forms/form-feedback";
import { PasswordInput } from "@/components/forms/password-input";
import {
  buttonClass,
  FieldError,
  fieldA11y,
  FormMessage,
  inputClass,
  requiredLabelClass,
} from "@/components/forms/form-parts";
import { initialActionState } from "@/lib/validation/action-state";

type LoginProps = {
  nextPath?: string;
  authError?: string;
};

export function LoginForm({ nextPath, authError }: LoginProps) {
  const [state, action, pending] = useActionState(loginAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const displayState =
    authError && state.status === "idle"
      ? { status: "error" as const, message: "Autentikasi gagal. Silakan coba lagi." }
      : state;

  return (
    <form ref={formRef} action={action} className="space-y-5" noValidate>
      <FieldErrorSummary state={displayState} formRef={formRef} />
      <FormMessage state={displayState} />
      <input type="hidden" name="next" value={nextPath ?? ""} />
      <div>
        <label htmlFor="email" className={requiredLabelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputClass}
          aria-invalid={fieldA11y("email", state.fieldErrors)["aria-invalid"]}
          aria-describedby={fieldA11y("email", state.fieldErrors)["aria-describedby"]}
        />
        <FieldError fieldErrors={state.fieldErrors} name="email" />
      </div>
      <PasswordInput
        id="password"
        label="Kata sandi"
        autoComplete="current-password"
        fieldErrors={state.fieldErrors}
      />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
      <div className="flex flex-wrap gap-4 text-sm">
        <Link href="/forgot-password" className="text-accent hover:underline">
          Lupa kata sandi?
        </Link>
        <Link href="/register" className="text-accent hover:underline">
          Buat akun
        </Link>
      </div>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} action={action} className="space-y-5" noValidate>
      <FieldErrorSummary state={state} formRef={formRef} />
      <FormMessage state={state} successTestId="register-success" />
      <div>
        <label htmlFor="displayName" className={requiredLabelClass}>
          Nama tampilan
        </label>
        <input
          id="displayName"
          name="displayName"
          type="text"
          required
          className={inputClass}
          aria-invalid={fieldA11y("displayName", state.fieldErrors)["aria-invalid"]}
          aria-describedby={fieldA11y("displayName", state.fieldErrors)["aria-describedby"]}
        />
        <FieldError fieldErrors={state.fieldErrors} name="displayName" />
      </div>
      <div>
        <label htmlFor="email" className={requiredLabelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputClass}
          aria-invalid={fieldA11y("email", state.fieldErrors)["aria-invalid"]}
          aria-describedby={fieldA11y("email", state.fieldErrors)["aria-describedby"]}
        />
        <FieldError fieldErrors={state.fieldErrors} name="email" />
      </div>
      <PasswordInput
        id="password"
        label="Kata sandi"
        autoComplete="new-password"
        fieldErrors={state.fieldErrors}
      />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Mengirim…" : "Daftar"}
      </button>
      <p className="text-sm text-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="text-accent hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} action={action} className="space-y-5" noValidate>
      <FieldErrorSummary state={state} formRef={formRef} />
      <FormMessage state={state} successTestId="forgot-success" />
      <div>
        <label htmlFor="email" className={requiredLabelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputClass}
          aria-invalid={fieldA11y("email", state.fieldErrors)["aria-invalid"]}
          aria-describedby={fieldA11y("email", state.fieldErrors)["aria-describedby"]}
        />
        <FieldError fieldErrors={state.fieldErrors} name="email" />
      </div>
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Mengirim…" : "Kirim tautan"}
      </button>
      <p className="text-sm text-muted">
        <Link href="/login" className="text-accent hover:underline">
          Kembali ke masuk
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(resetPasswordAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} action={action} className="space-y-5" noValidate>
      <FieldErrorSummary state={state} formRef={formRef} />
      <FormMessage state={state} successTestId="reset-success" />
      <PasswordInput
        id="password"
        label="Kata sandi baru"
        autoComplete="new-password"
        fieldErrors={state.fieldErrors}
      />
      <PasswordInput
        id="confirmPassword"
        label="Konfirmasi kata sandi"
        autoComplete="new-password"
        fieldErrors={state.fieldErrors}
        hint="Ulangi kata sandi baru yang sama."
      />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Menyimpan…" : "Simpan kata sandi"}
      </button>
    </form>
  );
}
