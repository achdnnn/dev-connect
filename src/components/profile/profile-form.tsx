"use client";

import Image from "next/image";
import { useActionState, useRef } from "react";
import { updateProfileAction, uploadAvatarAction } from "@/actions/profile";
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
import { initialActionState } from "@/lib/validation/action-state";
import type { PublicProfile } from "@/lib/profile";

export function ProfileForm({
  profile,
  avatarUrl,
}: {
  profile: PublicProfile;
  avatarUrl?: string | null;
}) {
  const [state, action, pending] = useActionState(updateProfileAction, initialActionState);
  const [avatarState, avatarAction, avatarPending] = useActionState(
    uploadAvatarAction,
    initialActionState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="space-y-8">
      <form ref={formRef} action={action} className="space-y-5" noValidate>
        <FieldErrorSummary state={state} formRef={formRef} />
        <FormMessage state={state} successTestId="profile-saved" />

        <div>
          <label htmlFor="displayName" className={requiredLabelClass}>
            Nama tampilan
          </label>
          <input
            id="displayName"
            name="displayName"
            type="text"
            defaultValue={profile.displayName}
            maxLength={60}
            required
            className={inputClass}
            aria-invalid={fieldA11y("displayName", state.fieldErrors)["aria-invalid"]}
            aria-describedby={fieldA11y("displayName", state.fieldErrors)["aria-describedby"]}
          />
          <FieldError fieldErrors={state.fieldErrors} name="displayName" />
        </div>

        <div>
          <label htmlFor="bio" className={labelClass}>
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={4}
            maxLength={500}
            defaultValue={profile.bio ?? ""}
            placeholder="Ceritakan singkat tentang diri Anda"
            className={inputClass}
            aria-invalid={fieldA11y("bio", state.fieldErrors)["aria-invalid"]}
            aria-describedby={fieldA11y("bio", state.fieldErrors)["aria-describedby"]}
          />
          <FieldError fieldErrors={state.fieldErrors} name="bio" />
        </div>

        <div>
          <label htmlFor="portfolioUrl" className={labelClass}>
            URL portofolio
          </label>
          <input
            id="portfolioUrl"
            name="portfolioUrl"
            type="url"
            maxLength={2048}
            defaultValue={profile.portfolioUrl ?? ""}
            placeholder="https://contoh.com/portofolio"
            className={inputClass}
            aria-invalid={fieldA11y("portfolioUrl", state.fieldErrors)["aria-invalid"]}
            aria-describedby={fieldA11y("portfolioUrl", state.fieldErrors)["aria-describedby"]}
          />
          <FieldError fieldErrors={state.fieldErrors} name="portfolioUrl" />
        </div>

        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? "Menyimpan…" : "Simpan profil"}
        </button>
      </form>

      <form action={avatarAction} className="space-y-4 border-t border-line pt-6">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-line bg-surface-subtle">
              <Image
                src={avatarUrl}
                alt={`Avatar ${profile.displayName}`}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xl font-bold text-accent"
            >
              {profile.displayName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <h3 className="text-sm font-semibold text-ink">Foto Avatar</h3>
            <p className="text-xs text-muted">
              Format JPEG, PNG, atau WebP dengan ukuran maksimal 2 MB.
            </p>
          </div>
        </div>

        <FormMessage state={avatarState} successTestId="avatar-saved" />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            id="avatar"
            name="avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Pilih file avatar"
            className="block w-full text-sm text-muted file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-lg file:border file:border-line-strong file:bg-surface-subtle file:px-4 file:text-sm file:font-semibold file:text-ink hover:file:bg-line/50"
          />
          <button type="submit" disabled={avatarPending} className={secondaryButtonClass}>
            {avatarPending ? "Mengunggah…" : "Unggah Avatar"}
          </button>
        </div>
      </form>
    </div>
  );
}
