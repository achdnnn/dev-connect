"use client";

import { useActionState, useRef } from "react";
import { manageUserSkillAction } from "@/actions/profile";
import { FieldErrorSummary } from "@/components/forms/form-feedback";
import {
  buttonClass,
  FieldError,
  fieldA11y,
  FormMessage,
  inputClass,
  labelClass,
  requiredLabelClass,
} from "@/components/forms/form-parts";
import { initialActionState } from "@/lib/validation/action-state";
import type { SkillOption, UserSkill } from "@/lib/profile";

export function SkillsManager({
  catalog,
  selected,
}: {
  catalog: SkillOption[];
  selected: UserSkill[];
}) {
  const [addState, addAction, addPending] = useActionState(
    manageUserSkillAction,
    initialActionState,
  );
  const [removeState, removeAction, removePending] = useActionState(
    manageUserSkillAction,
    initialActionState,
  );
  const addFormRef = useRef<HTMLFormElement>(null);

  const selectedIds = new Set(selected.map((skill) => skill.skillId));
  const available = catalog.filter((skill) => !selectedIds.has(skill.id));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Skill saya</h2>
        {selected.length === 0 ? (
          <p className="mt-2 text-sm text-muted" data-testid="skills-empty">
            Belum ada skill. Tambahkan skill pertama Anda di bawah.
          </p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2" data-testid="skills-list">
            {selected.map((skill) => (
              <li
                key={skill.skillId}
                className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-3 pr-1 text-sm"
              >
                <span>
                  {skill.name}
                  {skill.proficiencyLabel ? ` — ${skill.proficiencyLabel}` : ""}
                </span>
                <form
                  action={removeAction}
                  onSubmit={(event) => {
                    if (!window.confirm(`Hapus ${skill.name} dari profil Anda?`)) {
                      event.preventDefault();
                    }
                  }}
                >
                  <input type="hidden" name="intent" value="remove" />
                  <input type="hidden" name="skillId" value={skill.skillId} />
                  <button
                    type="submit"
                    disabled={removePending}
                    aria-label={`Hapus ${skill.name}`}
                    className="min-h-11 rounded-full px-3 text-muted hover:bg-canvas hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    ×
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <FormMessage state={removeState} />
      </div>

      <form
        ref={addFormRef}
        action={addAction}
        className="space-y-4 border-t border-line pt-5"
        noValidate
      >
        <h3 className="text-sm font-semibold">Tambah skill</h3>
        <FieldErrorSummary state={addState} formRef={addFormRef} />
        <FormMessage state={addState} successTestId="skill-added" />
        {available.length === 0 ? (
          <p className="text-sm text-muted">Semua skill dalam katalog sudah ditambahkan.</p>
        ) : (
          <>
            <div>
              <label htmlFor="skillId" className={requiredLabelClass}>
                Skill
              </label>
              <select
                id="skillId"
                name="skillId"
                required
                className={inputClass}
                defaultValue=""
                aria-invalid={fieldA11y("skillId", addState.fieldErrors)["aria-invalid"]}
                aria-describedby={fieldA11y("skillId", addState.fieldErrors)["aria-describedby"]}
              >
                <option value="" disabled>
                  Pilih skill
                </option>
                {available.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
              </select>
              <FieldError fieldErrors={addState.fieldErrors} name="skillId" />
            </div>
            <div>
              <label htmlFor="proficiencyLabel" className={labelClass}>
                Label kemahiran (opsional)
              </label>
              <input
                id="proficiencyLabel"
                name="proficiencyLabel"
                type="text"
                maxLength={40}
                placeholder="Mis. Menengah"
                className={inputClass}
                aria-invalid={fieldA11y("proficiencyLabel", addState.fieldErrors)["aria-invalid"]}
                aria-describedby={
                  fieldA11y("proficiencyLabel", addState.fieldErrors)["aria-describedby"]
                }
              />
              <FieldError fieldErrors={addState.fieldErrors} name="proficiencyLabel" />
            </div>
            <input type="hidden" name="intent" value="add" />
            <button type="submit" disabled={addPending} className={buttonClass}>
              {addPending ? "Menambahkan…" : "Tambah skill"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
