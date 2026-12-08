"use client";

import { useActionState, useRef } from "react";
import { createProjectAction, updateProjectAction } from "@/actions/projects";
import { FieldErrorSummary } from "@/components/forms/form-feedback";
import {
  buttonClass,
  FieldError,
  fieldA11y,
  FormMessage,
  inputClass,
  labelClass,
  requiredLabelClass,
  secondaryButtonClass,
} from "@/components/forms/form-parts";
import { PROJECT_CATEGORIES } from "@/lib/domain/projects";
import type { SkillOption } from "@/lib/profile";
import type { ProjectDetail } from "@/lib/projects";
import { initialActionState } from "@/lib/validation/action-state";

type ProjectFormProps = {
  catalog: SkillOption[];
  mode: "create" | "edit";
  project?: ProjectDetail;
};

export function ProjectForm({ catalog, mode, project }: ProjectFormProps) {
  const actionFn = mode === "create" ? createProjectAction : updateProjectAction;
  const [state, action, pending] = useActionState(actionFn, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  const selectedRequired = new Set(
    (project?.skills ?? []).filter((s) => s.isRequired).map((s) => s.skillId),
  );
  const selectedOptional = new Set(
    (project?.skills ?? []).filter((s) => !s.isRequired).map((s) => s.skillId),
  );

  return (
    <form ref={formRef} action={action} className="space-y-8" noValidate>
      <FieldErrorSummary state={state} formRef={formRef} />
      <FormMessage state={state} successTestId="project-saved" />

      {mode === "edit" && project ? (
        <>
          <input type="hidden" name="projectId" value={project.id} />
          <input type="hidden" name="slug" value={project.slug} />
        </>
      ) : null}

      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-ink">1. Informasi utama proyek</h2>
          <p className="mt-1 text-sm text-muted">
            Jelaskan ide proyek secara ringkas dan jujur agar calon kolaborator paham tujuannya.
          </p>
        </div>

        <div>
          <label htmlFor="title" className={requiredLabelClass}>
            Judul proyek
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            minLength={3}
            maxLength={120}
            defaultValue={project?.title ?? ""}
            placeholder="Mis. Aplikasi Pelacak Belajar Mahasiswa"
            className={inputClass}
            {...fieldA11y("title", state.fieldErrors)}
          />
          <FieldError fieldErrors={state.fieldErrors} name="title" />
        </div>

        <div>
          <label htmlFor="summary" className={requiredLabelClass}>
            Ringkasan singkat
          </label>
          <textarea
            id="summary"
            name="summary"
            rows={2}
            required
            minLength={10}
            maxLength={300}
            defaultValue={project?.summary ?? ""}
            placeholder="Satu atau dua kalimat tentang masalah yang diselesaikan dan hasil yang dituju."
            className={inputClass}
            {...fieldA11y("summary", state.fieldErrors)}
          />
          <FieldError fieldErrors={state.fieldErrors} name="summary" />
        </div>

        <div>
          <label htmlFor="description" className={requiredLabelClass}>
            Deskripsi lengkap & ruang lingkup
          </label>
          <textarea
            id="description"
            name="description"
            rows={6}
            required
            minLength={20}
            maxLength={5000}
            defaultValue={project?.description ?? ""}
            placeholder="Ceritakan latar belakang, fitur MVP yang ingin dibangun, pembagian peran, dan ekspektasi kolaborasi."
            className={inputClass}
            {...fieldA11y("description", state.fieldErrors)}
          />
          <FieldError fieldErrors={state.fieldErrors} name="description" />
        </div>
      </section>

      <section className="space-y-5 border-t border-line pt-6">
        <div>
          <h2 className="text-lg font-semibold text-ink">2. Kategori, komitmen, & teknologi</h2>
          <p className="mt-1 text-sm text-muted">
            Bantu calon anggota memperkirakan kecocokan jadwal dan tumpukan teknologi.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="category" className={requiredLabelClass}>
              Kategori
            </label>
            <select
              id="category"
              name="category"
              required
              defaultValue={project?.category ?? "web-app"}
              className={inputClass}
              {...fieldA11y("category", state.fieldErrors)}
            >
              {PROJECT_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <FieldError fieldErrors={state.fieldErrors} name="category" />
          </div>

          <div>
            <label htmlFor="teamSizeTarget" className={labelClass}>
              Target jumlah anggota
            </label>
            <input
              id="teamSizeTarget"
              name="teamSizeTarget"
              type="number"
              min={1}
              max={50}
              defaultValue={project?.teamSizeTarget ?? ""}
              placeholder="Mis. 4"
              className={inputClass}
              {...fieldA11y("teamSizeTarget", state.fieldErrors)}
            />
            <FieldError fieldErrors={state.fieldErrors} name="teamSizeTarget" />
          </div>

          <div>
            <label htmlFor="commitmentLabel" className={labelClass}>
              Estimasi komitmen
            </label>
            <input
              id="commitmentLabel"
              name="commitmentLabel"
              type="text"
              maxLength={80}
              defaultValue={project?.commitmentLabel ?? ""}
              placeholder="Mis. 4–6 jam/minggu"
              className={inputClass}
              {...fieldA11y("commitmentLabel", state.fieldErrors)}
            />
            <FieldError fieldErrors={state.fieldErrors} name="commitmentLabel" />
          </div>
        </div>

        <div>
          <label htmlFor="technologiesRaw" className={labelClass}>
            Teknologi yang dipakai
          </label>
          <input
            id="technologiesRaw"
            name="technologiesRaw"
            type="text"
            maxLength={600}
            defaultValue={project?.technologies.join(", ") ?? ""}
            placeholder="Pisahkan dengan koma, mis. Next.js, TypeScript, Supabase, Tailwind CSS"
            className={inputClass}
            {...fieldA11y("technologiesRaw", state.fieldErrors)}
          />
          <FieldError fieldErrors={state.fieldErrors} name="technologiesRaw" />
        </div>
      </section>

      <section className="space-y-4 border-t border-line pt-6">
        <div>
          <h2 className="text-lg font-semibold text-ink">3. Skill yang dibutuhkan</h2>
          <p className="mt-1 text-sm text-muted">
            Pilih skill utama yang dicari agar proyek mudah ditemukan di halaman pencarian.
          </p>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-ink">Skill wajib / prioritas</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {catalog.map((skill) => (
              <label
                key={skill.id}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink transition-colors hover:bg-surface-subtle"
              >
                <input
                  type="checkbox"
                  name="requiredSkillIds"
                  value={skill.id}
                  defaultChecked={selectedRequired.has(skill.id)}
                  className="h-4 w-4 rounded border-line-strong text-accent"
                />
                <span>{skill.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2 pt-2">
          <legend className="text-sm font-medium text-ink">Skill tambahan (opsional)</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {catalog.map((skill) => (
              <label
                key={`opt-${skill.id}`}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-subtle"
              >
                <input
                  type="checkbox"
                  name="optionalSkillIds"
                  value={skill.id}
                  defaultChecked={selectedOptional.has(skill.id)}
                  className="h-4 w-4 rounded border-line-strong text-accent"
                />
                <span>{skill.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        {mode === "create" ? (
          <>
            <button
              type="submit"
              name="intent"
              value="publish"
              disabled={pending}
              className={buttonClass}
            >
              {pending ? "Memproses…" : "Publikasikan Proyek"}
            </button>
            <button
              type="submit"
              name="intent"
              value="draft"
              disabled={pending}
              className={secondaryButtonClass}
            >
              {pending ? "Menyimpan…" : "Simpan sebagai Draft"}
            </button>
          </>
        ) : (
          <button type="submit" disabled={pending} className={buttonClass}>
            {pending ? "Menyimpan…" : "Simpan Perubahan"}
          </button>
        )}
      </div>
    </form>
  );
}
