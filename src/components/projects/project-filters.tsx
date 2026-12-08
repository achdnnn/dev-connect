"use client";

import Link from "next/link";
import { useState } from "react";
import { FilterIcon, SearchIcon } from "@/components/ui/icons";
import { PROJECT_CATEGORIES, PUBLIC_PROJECT_STATUS_OPTIONS } from "@/lib/domain/projects";
import type { SkillOption } from "@/lib/profile";

type ProjectFiltersProps = {
  skills: SkillOption[];
  initial: {
    q: string;
    category: string;
    status: string;
    skill: string;
    tech: string;
  };
};

export function ProjectFilters({ skills, initial }: ProjectFiltersProps) {
  const hasActiveFilter = Boolean(
    initial.category || initial.status || initial.skill || initial.tech,
  );
  const [mobileOpen, setMobileOpen] = useState(hasActiveFilter);

  return (
    <form
      method="GET"
      action="/projects"
      className="rounded-card border border-line bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="filter-q" className="block text-sm font-medium text-ink">
            Cari proyek
          </label>
          <div className="relative mt-1.5">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="filter-q"
              name="q"
              type="search"
              defaultValue={initial.q}
              placeholder="Judul, ringkasan, atau deskripsi proyek…"
              className="block min-h-11 w-full rounded-lg border border-line-strong bg-surface py-2 pl-10 pr-3.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="project-filter-panel"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-subtle sm:hidden"
          >
            <FilterIcon className="h-4 w-4" />
            Filter
          </button>
          <button
            type="submit"
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong sm:flex-none"
          >
            Cari
          </button>
        </div>
      </div>

      <div
        id="project-filter-panel"
        className={`mt-4 grid gap-3 border-t border-line pt-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 ${
          mobileOpen ? "grid" : "hidden"
        }`}
      >
        <div>
          <label htmlFor="filter-category" className="block text-xs font-semibold text-muted">
            Kategori
          </label>
          <select
            id="filter-category"
            name="category"
            defaultValue={initial.category}
            className="mt-1 block min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-accent"
          >
            <option value="">Semua kategori</option>
            {PROJECT_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-status" className="block text-xs font-semibold text-muted">
            Status
          </label>
          <select
            id="filter-status"
            name="status"
            defaultValue={initial.status}
            className="mt-1 block min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-accent"
          >
            <option value="">Semua status</option>
            {PUBLIC_PROJECT_STATUS_OPTIONS.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-skill" className="block text-xs font-semibold text-muted">
            Skill dibutuhkan
          </label>
          <select
            id="filter-skill"
            name="skill"
            defaultValue={initial.skill}
            className="mt-1 block min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-accent"
          >
            <option value="">Semua skill</option>
            {skills.map((skill) => (
              <option key={skill.id} value={skill.slug}>
                {skill.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-tech" className="block text-xs font-semibold text-muted">
            Teknologi
          </label>
          <input
            id="filter-tech"
            name="tech"
            type="text"
            defaultValue={initial.tech}
            placeholder="Mis. Next.js, Python"
            className="mt-1 block min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-accent"
          />
        </div>

        {initial.q || hasActiveFilter ? (
          <div className="sm:col-span-2 lg:col-span-4">
            <Link
              href="/projects"
              className="inline-flex min-h-11 items-center text-sm font-medium text-accent hover:underline"
            >
              Reset semua filter
            </Link>
          </div>
        ) : null}
      </div>
    </form>
  );
}
