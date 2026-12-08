import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Atur ulang kata sandi — DevConnect",
};

export default function ResetPasswordPage() {
  return (
    <section className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-semibold tracking-tight">Atur ulang kata sandi</h1>
      <p className="mt-2 text-sm text-muted">
        Masukkan kata sandi baru setelah membuka tautan dari email Anda.
      </p>
      <div className="mt-8 rounded-card border border-line bg-surface p-6 shadow-sm">
        <ResetPasswordForm />
      </div>
    </section>
  );
}
