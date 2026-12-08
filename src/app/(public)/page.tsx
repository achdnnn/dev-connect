import Link from "next/link";
import { Suspense } from "react";
import { ProjectCard } from "@/components/projects/project-card";
import {
  ArrowRightIcon,
  FolderKanbanIcon,
  LayersIcon,
  SearchIcon,
  SparklesIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { listPublicProjects } from "@/lib/projects";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Temukan Proyek",
    description:
      "Cari proyek kolaboratif berdasarkan kategori, teknologi, status penerimaan, dan skill yang Anda kuasai.",
    icon: SearchIcon,
  },
  {
    step: "02",
    title: "Ajukan Bergabung",
    description:
      "Kirim permintaan singkat ke pemilik proyek. Lengkapi profil dan skill Anda agar kecocokan tim jelas.",
    icon: UsersIcon,
  },
  {
    step: "03",
    title: "Kelola di Workspace",
    description:
      "Setelah diterima, akses workspace internal untuk membagi tugas, memantau progres, dan berkoordinasi.",
    icon: FolderKanbanIcon,
  },
  {
    step: "04",
    title: "Publikasikan Showcase",
    description:
      "Saat proyek selesai, dokumentasikan hasil, tautan demo, dan repositori sebagai portofolio tim.",
    icon: SparklesIcon,
  },
];

const AUDIENCE_ITEMS = [
  {
    title: "Pemilik Ide (Project Starter)",
    detail:
      "Mahasiswa atau developer yang punya gagasan produk, butuh rekan dengan skill pelengkap, dan ingin mengatur tugas tim secara rapi.",
  },
  {
    title: "Pencari Pengalaman (Project Seeker)",
    detail:
      "Developer pemula atau kontributor yang ingin belajar lewat kolaborasi nyata di luar tutorial dan membangun portofolio bersama.",
  },
  {
    title: "Komunitas & Kampus",
    detail:
      "Ruang terstruktur untuk menyalurkan ide hackathon, tugas akhir terbuka, atau proyek komunitas tanpa tenggelam di grup percakapan.",
  },
];

async function FeaturedProjectsSection() {
  const { items } = await listPublicProjects({ status: "open", page: 1, pageSize: 3 });

  if (items.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-line-strong bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
        <p className="text-sm font-medium text-ink">Belum ada proyek terbuka yang ditampilkan.</p>
        <p className="mt-1 text-sm text-muted">
          Mulai dengan mempublikasikan ide proyek pertama Anda atau jelajahi katalog proyek.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/projects/new"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            Publikasikan Ide
          </Link>
          <Link
            href="/projects"
            className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-surface px-4 text-sm font-semibold text-ink hover:bg-surface-subtle"
          >
            Lihat Katalog Proyek
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {items.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}

function FeaturedProjectsSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-3" aria-label="Memuat proyek pilihan">
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="h-56 animate-pulse rounded-card border border-line bg-surface p-5"
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-16">
      <section
        aria-labelledby="hero-title"
        className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-10"
      >
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
            <LayersIcon className="h-3.5 w-3.5" />
            Platform Kolaborasi Proyek Developer & Mahasiswa
          </div>
          <h1
            id="hero-title"
            className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl lg:leading-[1.15]"
          >
            Temukan rekan tim, bangun proyek nyata, dan dokumentasikan portofolio Anda.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            DevConnect mempertemukan pemilik ide dengan kontributor sesuai keterampilan. Mulai dari
            pencarian proyek, seleksi permintaan bergabung, workspace tugas sederhana, hingga
            showcase hasil karya.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/projects"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-accent-strong"
            >
              Jelajahi Proyek
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/projects/new"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle"
            >
              Publikasikan Ide
            </Link>
            <Link
              href="/showcase"
              className="inline-flex min-h-11 items-center px-3 py-2 text-sm font-semibold text-accent hover:underline"
            >
              Lihat Showcase
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works-title" className="space-y-6">
        <div className="max-w-2xl">
          <h2 id="how-it-works-title" className="text-2xl font-bold tracking-tight text-ink">
            Cara kerja DevConnect
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Alur kolaborasi yang ringkas dari ide awal hingga publikasi karya.
          </p>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.step}
                className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold tracking-wider text-muted">{item.step}</span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.description}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="featured-projects-title" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="featured-projects-title" className="text-2xl font-bold tracking-tight text-ink">
              Proyek yang sedang mencari tim
            </h2>
            <p className="mt-1 text-sm text-muted">
              Proyek berstatus terbuka yang siap menerima permintaan bergabung.
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            Semua proyek
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <Suspense fallback={<FeaturedProjectsSkeleton />}>
          <FeaturedProjectsSection />
        </Suspense>
      </section>

      <section aria-labelledby="audience-title" className="space-y-6">
        <div className="max-w-2xl">
          <h2 id="audience-title" className="text-2xl font-bold tracking-tight text-ink">
            Dirancang untuk pembelajaran & kolaborasi nyata
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Bukan platform freelance berbayar atau rekrutmen kerja — fokus kami adalah kolaborasi
            proyek untuk pengalaman dan portofolio.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {AUDIENCE_ITEMS.map((item) => (
            <div
              key={item.title}
              className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]"
            >
              <h3 className="text-base font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
