"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { leaveProjectAction, removeMemberAction } from "@/actions/members";
import { FormMessage, secondaryButtonClass } from "@/components/forms/form-parts";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { ProjectMemberItem } from "@/lib/projects";
import { initialActionState } from "@/lib/validation/action-state";

export function MemberManagement({
  projectId,
  slug,
  currentUserId,
  isOwner,
  activeMembers,
}: {
  projectId: string;
  slug: string;
  currentUserId: string;
  isOwner: boolean;
  activeMembers: ProjectMemberItem[];
}) {
  const [removeState, removeAction, removePending] = useActionState(
    removeMemberAction,
    initialActionState,
  );
  const [leaveState, leaveAction, leavePending] = useActionState(
    leaveProjectAction,
    initialActionState,
  );

  const [targetMember, setTargetMember] = useState<ProjectMemberItem | null>(null);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);

  const removeFormRef = useRef<HTMLFormElement>(null);
  const removeUserInputRef = useRef<HTMLInputElement>(null);
  const leaveFormRef = useRef<HTMLFormElement>(null);

  return (
    <section
      aria-labelledby="workspace-members-title"
      className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="workspace-members-title" className="text-lg font-semibold text-ink">
          Anggota Aktif ({activeMembers.length})
        </h2>

        {!isOwner ? (
          <form ref={leaveFormRef} action={leaveAction}>
            <input type="hidden" name="projectId" value={projectId} />
            <input type="hidden" name="slug" value={slug} />
            <button
              type="button"
              disabled={leavePending}
              onClick={() => setConfirmLeaveOpen(true)}
              className={secondaryButtonClass}
            >
              {leavePending ? "Memproses…" : "Keluar dari Proyek"}
            </button>
          </form>
        ) : null}
      </div>

      <div className="mt-3 space-y-2">
        <FormMessage state={removeState} />
        <FormMessage state={leaveState} />
      </div>

      <form ref={removeFormRef} action={removeAction} className="hidden">
        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="slug" value={slug} />
        <input ref={removeUserInputRef} type="hidden" name="memberUserId" value="" />
      </form>

      <ul className="mt-4 divide-y divide-line">
        {activeMembers.map((member) => {
          const canRemove = isOwner && member.projectRole !== "owner";
          return (
            <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-2.5">
                <Link
                  href={`/u/${member.userId}`}
                  className="text-sm font-semibold text-ink hover:text-accent hover:underline"
                >
                  {member.displayName}
                </Link>
                <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-xs font-medium text-muted">
                  {member.projectRole === "owner" ? "Pemilik" : "Anggota"}
                </span>
                {member.userId === currentUserId ? (
                  <span className="text-xs font-medium text-accent">(Anda)</span>
                ) : null}
              </div>

              {canRemove ? (
                <button
                  type="button"
                  disabled={removePending}
                  onClick={() => setTargetMember(member)}
                  className="inline-flex min-h-11 items-center rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Keluarkan
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={Boolean(targetMember)}
        title={`Keluarkan ${targetMember?.displayName ?? "anggota"}?`}
        description="Anggota akan langsung kehilangan akses workspace proyek ini, dan seluruh tugas yang ditugaskan kepadanya akan menjadi tanpa penanggung jawab."
        confirmLabel="Ya, keluarkan anggota"
        tone="destructive"
        pending={removePending}
        onCancel={() => setTargetMember(null)}
        onConfirm={() => {
          if (!targetMember || !removeUserInputRef.current || !removeFormRef.current) return;
          removeUserInputRef.current.value = targetMember.userId;
          setTargetMember(null);
          removeFormRef.current.requestSubmit();
        }}
      />

      <ConfirmDialog
        open={confirmLeaveOpen}
        title="Keluar dari proyek ini?"
        description="Anda akan langsung kehilangan akses workspace dan tugas yang ditugaskan kepada Anda akan dikosongkan. Riwayat keanggotaan tetap tersimpan."
        confirmLabel="Ya, keluar proyek"
        tone="destructive"
        pending={leavePending}
        onCancel={() => setConfirmLeaveOpen(false)}
        onConfirm={() => {
          setConfirmLeaveOpen(false);
          leaveFormRef.current?.requestSubmit();
        }}
      />
    </section>
  );
}
