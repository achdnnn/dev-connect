import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Masuk — DevConnect",
};

// `next` dan `authError` dibaca dari query string saat request.
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; authError?: string | string[] }>;
}) {
  const query = await searchParams;
  const nextPath = typeof query.next === "string" ? query.next : undefined;
  const authError = typeof query.authError === "string" ? query.authError : undefined;

  return (
    <section className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-semibold tracking-tight">Masuk</h1>
      <p className="mt-2 text-sm text-muted">Gunakan email dan kata sandi akun DevConnect Anda.</p>
      <div className="mt-8 rounded-card border border-line bg-surface p-6 shadow-sm">
        <LoginForm nextPath={nextPath} authError={authError} />
      </div>
    </section>
  );
}
