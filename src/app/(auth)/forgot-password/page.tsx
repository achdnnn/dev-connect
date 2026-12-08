import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Lupa kata sandi — DevConnect",
};

export default function ForgotPasswordPage() {
  return (
    <section className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-semibold tracking-tight">Lupa kata sandi</h1>
      <p className="mt-2 text-sm text-muted">
        Kami akan mengirim tautan pengaturan ulang ke email Anda bila email tersebut terdaftar.
      </p>
      <div className="mt-8 rounded-card border border-line bg-surface p-6 shadow-sm">
        <ForgotPasswordForm />
      </div>
    </section>
  );
}
