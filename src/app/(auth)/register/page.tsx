import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Daftar — DevConnect",
};

export default function RegisterPage() {
  return (
    <section className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-semibold tracking-tight">Buat akun</h1>
      <p className="mt-2 text-sm text-muted">
        Nama tampilan adalah identitas publik Anda; email tidak ditampilkan di profil.
      </p>
      <div className="mt-8 rounded-card border border-line bg-surface p-6 shadow-sm">
        <RegisterForm />
      </div>
    </section>
  );
}
