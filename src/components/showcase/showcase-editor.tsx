"use client";

import Image from "next/image";
import { useActionState, useRef } from "react";
import { saveShowcaseAction, toggleShowcasePublishAction } from "@/actions/showcases";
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
import type { ShowcaseItem } from "@/lib/showcases";
import { initialActionState } from "@/lib/validation/action-state";

export function ShowcaseEditor({
  projectId,
  slug,
  showcase,
}: {
  projectId: string;
  slug: string;
  showcase: ShowcaseItem | null;
}) {
  const [saveState, saveAction, savePending] = useActionState(
    saveShowcaseAction,
    initialActionState,
  );
  const [pubState, pubAction, pubPending] = useActionState(
    toggleShowcasePublishAction,
    initialActionState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="space-y-8">
      <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-ink">Status Publikasi Showcase</h2>
            <p className="mt-1 text-sm text-muted">
              {showcase?.isPublished
                ? "Showcase ini sedang tampil di galeri publik."
                : "Showcase masih bersifat privat sampai Anda mempublikasikannya."}
            </p>
          </div>
          {showcase ? (
            <form action={pubAction}>
              <input type="hidden" name="projectId" value={projectId} />
              <input type="hidden" name="slug" value={slug} />
              <input type="hidden" name="publish" value={showcase.isPublished ? "false" : "true"} />
              <button
                type="submit"
                disabled={pubPending}
                className={showcase.isPublished ? secondaryButtonClass : buttonClass}
              >
                {pubPending
                  ? "Memproses…"
                  : showcase.isPublished
                    ? "Tarik dari Publik"
                    : "Publikasikan Showcase"}
              </button>
            </form>
          ) : null}
        </div>
        <div className="mt-3">
          <FormMessage state={pubState} />
        </div>
      </section>

      <form
        ref={formRef}
        action={saveAction}
        className="space-y-5 rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8"
        noValidate
      >
        <h2 className="text-lg font-semibold text-ink">Konten & Dokumentasi Hasil</h2>
        <FieldErrorSummary state={saveState} formRef={formRef} />
        <FormMessage state={saveState} successTestId="showcase-saved" />

        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="slug" value={slug} />

        <div>
          <label htmlFor="headline" className={requiredLabelClass}>
            Judul pencapaian (Headline)
          </label>
          <input
            id="headline"
            name="headline"
            type="text"
            required
            minLength={3}
            maxLength={140}
            defaultValue={showcase?.headline ?? ""}
            placeholder="Mis. Sistem Pemantau Tugas Kuliah Berbasis Web"
            className={inputClass}
            {...fieldA11y("headline", saveState.fieldErrors)}
          />
          <FieldError fieldErrors={saveState.fieldErrors} name="headline" />
        </div>

        <div>
          <label htmlFor="resultDescription" className={requiredLabelClass}>
            Deskripsi hasil & pembelajaran tim
          </label>
          <textarea
            id="resultDescription"
            name="resultDescription"
            rows={6}
            required
            minLength={20}
            maxLength={5000}
            defaultValue={showcase?.resultDescription ?? ""}
            placeholder="Jelaskan apa yang berhasil dibangun, fitur utama yang berjalan, dan peran kolaborasi tim."
            className={inputClass}
            {...fieldA11y("resultDescription", saveState.fieldErrors)}
          />
          <FieldError fieldErrors={saveState.fieldErrors} name="resultDescription" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="demoUrl" className={labelClass}>
              Tautan demo (opsional)
            </label>
            <input
              id="demoUrl"
              name="demoUrl"
              type="url"
              maxLength={2048}
              defaultValue={showcase?.demoUrl ?? ""}
              placeholder="https://demo-proyek.vercel.app"
              className={inputClass}
              {...fieldA11y("demoUrl", saveState.fieldErrors)}
            />
            <FieldError fieldErrors={saveState.fieldErrors} name="demoUrl" />
          </div>

          <div>
            <label htmlFor="repositoryUrl" className={labelClass}>
              Tautan repositori (opsional)
            </label>
            <input
              id="repositoryUrl"
              name="repositoryUrl"
              type="url"
              maxLength={2048}
              defaultValue={showcase?.repositoryUrl ?? ""}
              placeholder="https://github.com/tim/proyek"
              className={inputClass}
              {...fieldA11y("repositoryUrl", saveState.fieldErrors)}
            />
            <FieldError fieldErrors={saveState.fieldErrors} name="repositoryUrl" />
          </div>
        </div>

        <div>
          <label htmlFor="coverImage" className={labelClass}>
            Gambar sampul showcase (JPEG, PNG, WebP · maks 5 MB)
          </label>
          {showcase?.coverImageUrl ? (
            <div className="relative mt-2 mb-3 aspect-[16/9] max-w-md overflow-hidden rounded-lg border border-line bg-surface-subtle">
              <Image
                src={showcase.coverImageUrl}
                alt="Sampul showcase saat ini"
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ) : null}
          <input
            id="coverImage"
            name="coverImage"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-1.5 block w-full text-sm text-muted file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-lg file:border file:border-line-strong file:bg-surface-subtle file:px-4 file:text-sm file:font-semibold file:text-ink hover:file:bg-line/50"
            {...fieldA11y("coverImage", saveState.fieldErrors)}
          />
          <FieldError fieldErrors={saveState.fieldErrors} name="coverImage" />
        </div>

        <button type="submit" disabled={savePending} className={buttonClass}>
          {savePending ? "Menyimpan…" : "Simpan Konten Showcase"}
        </button>
      </form>
    </div>
  );
}
