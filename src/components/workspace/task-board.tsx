"use client";

import { useActionState, useRef, useState } from "react";
import { createTaskAction, deleteTaskAction, updateTaskAction } from "@/actions/tasks";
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
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ClockIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { TaskStatusBadge, type TaskStatus } from "@/components/ui/status-badge";
import type { ProjectMemberItem } from "@/lib/projects";
import type { TaskItem } from "@/lib/tasks";
import { initialActionState } from "@/lib/validation/action-state";

const COLUMNS: Array<{ status: TaskStatus; title: string }> = [
  { status: "todo", title: "Belum Mulai" },
  { status: "in_progress", title: "Sedang Dikerjakan" },
  { status: "done", title: "Selesai" },
];

function TaskCard({
  task,
  slug,
  activeMembers,
  canDelete,
}: {
  task: TaskItem;
  slug: string;
  activeMembers: ProjectMemberItem[];
  canDelete: boolean;
}) {
  const [updateState, updateAction, updatePending] = useActionState(
    updateTaskAction,
    initialActionState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteTaskAction,
    initialActionState,
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleteFormRef = useRef<HTMLFormElement>(null);

  return (
    <article className="rounded-card border border-line bg-surface p-4 shadow-[var(--shadow-soft)]">
      <div className="flex items-start justify-between gap-2">
        <TaskStatusBadge status={task.status} />
        {canDelete ? (
          <form ref={deleteFormRef} action={deleteAction}>
            <input type="hidden" name="taskId" value={task.id} />
            <input type="hidden" name="slug" value={slug} />
            <button
              type="button"
              disabled={deletePending}
              onClick={() => setConfirmDelete(true)}
              aria-label={`Hapus tugas ${task.title}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </form>
        ) : null}
      </div>

      <h4 className="mt-2 text-sm font-semibold text-ink">{task.title}</h4>
      {task.description ? (
        <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-muted">
          {task.description}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
        <span>Pembuat: {task.creatorName}</span>
        {task.dueDate ? (
          <span className="inline-flex items-center gap-1">
            <ClockIcon className="h-3.5 w-3.5" />
            Tenggat: {task.dueDate}
          </span>
        ) : null}
      </div>

      <div className="mt-2 space-y-1">
        <FormMessage state={updateState} />
        <FormMessage state={deleteState} />
      </div>

      <form action={updateAction} className="mt-3 space-y-2 border-t border-line pt-3">
        <input type="hidden" name="taskId" value={task.id} />
        <input type="hidden" name="slug" value={slug} />

        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`status-${task.id}`}
              className="block text-[11px] font-medium text-muted"
            >
              Status
            </label>
            <select
              id={`status-${task.id}`}
              name="status"
              defaultValue={task.status}
              className="mt-0.5 block min-h-11 w-full rounded-lg border border-line-strong bg-canvas px-2.5 text-xs text-ink"
            >
              <option value="todo">Belum mulai</option>
              <option value="in_progress">Dikerjakan</option>
              <option value="done">Selesai</option>
            </select>
          </div>
          <div>
            <label
              htmlFor={`assignee-${task.id}`}
              className="block text-[11px] font-medium text-muted"
            >
              Penanggung jawab
            </label>
            <select
              id={`assignee-${task.id}`}
              name="assigneeId"
              defaultValue={task.assigneeId ?? ""}
              className="mt-0.5 block min-h-11 w-full rounded-lg border border-line-strong bg-canvas px-2.5 text-xs text-ink"
            >
              <option value="">Belum ditugaskan</option>
              {activeMembers.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.displayName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={updatePending}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-line-strong bg-surface px-3 text-xs font-semibold text-ink hover:bg-surface-subtle disabled:opacity-50"
        >
          {updatePending ? "Menyimpan…" : "Simpan Perubahan Tugas"}
        </button>
      </form>

      <ConfirmDialog
        open={confirmDelete}
        title="Hapus tugas?"
        description={`Tugas "${task.title}" akan dihapus secara permanen dari workspace proyek ini.`}
        confirmLabel="Ya, hapus tugas"
        tone="destructive"
        pending={deletePending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          deleteFormRef.current?.requestSubmit();
        }}
      />
    </article>
  );
}

export function TaskBoard({
  projectId,
  slug,
  currentUserId,
  isOwner,
  activeMembers,
  tasks,
}: {
  projectId: string;
  slug: string;
  currentUserId: string;
  isOwner: boolean;
  activeMembers: ProjectMemberItem[];
  tasks: TaskItem[];
}) {
  const [createState, createAction, createPending] = useActionState(
    createTaskAction,
    initialActionState,
  );
  const createFormRef = useRef<HTMLFormElement>(null);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");

  const filteredTasks = tasks.filter((task) => {
    if (statusFilter !== "all" && task.status !== statusFilter) return false;
    if (assigneeFilter === "unassigned" && task.assigneeId !== null) return false;
    if (
      assigneeFilter !== "all" &&
      assigneeFilter !== "unassigned" &&
      task.assigneeId !== assigneeFilter
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="create-task-title"
        className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6"
      >
        <h2 id="create-task-title" className="text-lg font-semibold text-ink">
          Tambah Tugas Baru
        </h2>
        <form ref={createFormRef} action={createAction} className="mt-4 space-y-4" noValidate>
          <FieldErrorSummary state={createState} formRef={createFormRef} />
          <FormMessage state={createState} successTestId="task-created" />

          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="slug" value={slug} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="task-title" className={requiredLabelClass}>
                Judul tugas
              </label>
              <input
                id="task-title"
                name="title"
                type="text"
                required
                minLength={2}
                maxLength={150}
                placeholder="Mis. Buat halaman detail proyek"
                className={inputClass}
                {...fieldA11y("title", createState.fieldErrors)}
              />
              <FieldError fieldErrors={createState.fieldErrors} name="title" />
            </div>

            <div>
              <label htmlFor="task-assignee" className={labelClass}>
                Penanggung jawab (opsional)
              </label>
              <select
                id="task-assignee"
                name="assigneeId"
                defaultValue=""
                className={inputClass}
                {...fieldA11y("assigneeId", createState.fieldErrors)}
              >
                <option value="">Belum ditugaskan</option>
                {activeMembers.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.displayName}
                  </option>
                ))}
              </select>
              <FieldError fieldErrors={createState.fieldErrors} name="assigneeId" />
            </div>

            <div>
              <label htmlFor="task-due" className={labelClass}>
                Tenggat (opsional)
              </label>
              <input
                id="task-due"
                name="dueDate"
                type="date"
                className={inputClass}
                {...fieldA11y("dueDate", createState.fieldErrors)}
              />
              <FieldError fieldErrors={createState.fieldErrors} name="dueDate" />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="task-desc" className={labelClass}>
                Catatan tugas (opsional)
              </label>
              <textarea
                id="task-desc"
                name="description"
                rows={2}
                maxLength={2000}
                placeholder="Detail singkat atau kriteria selesai tugas ini."
                className={inputClass}
                {...fieldA11y("description", createState.fieldErrors)}
              />
              <FieldError fieldErrors={createState.fieldErrors} name="description" />
            </div>
          </div>

          <button type="submit" disabled={createPending} className={buttonClass}>
            <PlusIcon className="h-4 w-4" />
            {createPending ? "Menambahkan…" : "Tambah Tugas"}
          </button>
        </form>
      </section>

      <section aria-labelledby="task-board-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="task-board-title" className="text-xl font-semibold text-ink">
              Daftar Tugas Tim ({filteredTasks.length})
            </h2>
            <p className="text-sm text-muted">
              Hanya anggota aktif proyek yang dapat melihat dan memperbarui tugas di papan ini.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div>
              <label htmlFor="filter-task-status" className="block text-xs font-medium text-muted">
                Filter status
              </label>
              <select
                id="filter-task-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="mt-1 block min-h-11 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink"
              >
                <option value="all">Semua status</option>
                <option value="todo">Belum mulai</option>
                <option value="in_progress">Dikerjakan</option>
                <option value="done">Selesai</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="filter-task-assignee"
                className="block text-xs font-medium text-muted"
              >
                Filter penanggung jawab
              </label>
              <select
                id="filter-task-assignee"
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                className="mt-1 block min-h-11 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink"
              >
                <option value="all">Semua anggota</option>
                <option value="unassigned">Belum ditugaskan</option>
                {activeMembers.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <EmptyState
            title="Belum ada tugas yang ditampilkan"
            description="Tambahkan tugas pertama di atas atau ubah filter untuk melihat tugas lainnya."
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            {COLUMNS.filter((col) => statusFilter === "all" || statusFilter === col.status).map(
              (col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col.status);
                return (
                  <div
                    key={col.status}
                    className="space-y-3 rounded-card border border-line bg-surface-subtle p-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-ink">{col.title}</h3>
                      <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-muted">
                        {colTasks.length}
                      </span>
                    </div>
                    {colTasks.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-line bg-surface/60 p-4 text-center text-xs text-muted">
                        Tidak ada tugas di kolom ini.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {colTasks.map((task) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            slug={slug}
                            activeMembers={activeMembers}
                            canDelete={isOwner || task.createdBy === currentUserId}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              },
            )}
          </div>
        )}
      </section>
    </div>
  );
}
