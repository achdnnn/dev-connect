import type { Metadata } from "next";
import Link from "next/link";
import { ProjectForm } from "@/components/projects/project-form";
import { requireUser } from "@/lib/auth";
import { getSkillsCatalog } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Buat Proyek Baru",
};

export default async function NewProjectPage() {
  await requireUser("/projects/new");
  const catalog = await getSkillsCatalog();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/my-projects" className="text-sm font-medium text-accent hover:underline">
          ← Kembali ke Proyek Saya
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Buat Proyek Baru
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Anda dapat menyimpan proyek sebagai draft terlebih dahulu atau langsung mempublikasikannya
          (membutuhkan email terverifikasi).
        </p>
      </div>

      <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <ProjectForm catalog={catalog} mode="create" />
      </section>
    </div>
  );
}
