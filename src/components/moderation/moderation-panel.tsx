"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  moderateHideContentAction,
  moderateReportStatusAction,
  moderateSuspendUserAction,
  setUserRoleAction,
} from "@/actions/moderation";
import {
  buttonClass,
  destructiveButtonClass,
  FormMessage,
  inputClass,
  secondaryButtonClass,
} from "@/components/forms/form-parts";
import { ReportStatusBadge } from "@/components/ui/status-badge";
import type { GlobalRole } from "@/lib/auth";
import type {
  AuditLogItem,
  ModerationProjectItem,
  ModerationReportItem,
  ModerationUserItem,
} from "@/lib/moderation";
import { initialActionState } from "@/lib/validation/action-state";

function ReportRow({ report }: { report: ModerationReportItem }) {
  const [state, action, pending] = useActionState(moderateReportStatusAction, initialActionState);

  return (
    <article className="rounded-card border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            Pelapor: <span className="font-medium text-ink">{report.reporterName}</span> · Kategori:{" "}
            <span className="font-medium text-ink">{report.category}</span>
          </p>
          <h3 className="mt-1 text-base font-semibold text-ink">
            {report.projectId && report.projectSlug ? (
              <>
                Proyek:{" "}
                <Link
                  href={`/projects/${report.projectSlug}`}
                  className="text-accent hover:underline"
                >
                  {report.projectTitle ?? report.projectSlug}
                </Link>
              </>
            ) : report.reportedUserId ? (
              <>
                Pengguna:{" "}
                <Link href={`/u/${report.reportedUserId}`} className="text-accent hover:underline">
                  {report.reportedUserName ?? report.reportedUserId}
                </Link>
              </>
            ) : (
              "Target laporan"
            )}
          </h3>
        </div>
        <ReportStatusBadge status={report.status} />
      </div>

      <p className="mt-3 whitespace-pre-wrap rounded-lg border border-line bg-canvas p-3 text-sm text-ink/90">
        {report.description}
      </p>

      {report.resolutionNote ? (
        <p className="mt-2 text-xs text-muted">Catatan: {report.resolutionNote}</p>
      ) : null}

      <div className="mt-3">
        <FormMessage state={state} />
      </div>

      <form
        action={action}
        className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-end"
      >
        <input type="hidden" name="reportId" value={report.id} />
        <div className="flex-1">
          <label htmlFor={`note-${report.id}`} className="block text-xs font-medium text-muted">
            Catatan tinjauan (opsional)
          </label>
          <input
            id={`note-${report.id}`}
            name="resolutionNote"
            type="text"
            maxLength={500}
            defaultValue={report.resolutionNote ?? ""}
            placeholder="Ringkasan tindakan atau alasan"
            className={inputClass}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            name="status"
            value="reviewed"
            disabled={pending}
            className={secondaryButtonClass}
          >
            Tandai Ditinjau
          </button>
          <button
            type="submit"
            name="status"
            value="resolved"
            disabled={pending}
            className={buttonClass}
          >
            Selesaikan
          </button>
          <button
            type="submit"
            name="status"
            value="rejected"
            disabled={pending}
            className={secondaryButtonClass}
          >
            Tolak
          </button>
        </div>
      </form>
    </article>
  );
}

function ProjectModerationRow({ project }: { project: ModerationProjectItem }) {
  const [state, action, pending] = useActionState(moderateHideContentAction, initialActionState);
  const isHidden = Boolean(project.hiddenAt);

  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/projects/${project.slug}`}
            className="font-semibold text-ink hover:text-accent hover:underline"
          >
            {project.title}
          </Link>
          <p className="text-xs text-muted">
            Pemilik: {project.ownerName} · Status: {project.status} ·{" "}
            {isHidden ? "Disembunyikan" : "Tampil sesuai status"}
          </p>
        </div>
      </div>

      <div className="mt-2">
        <FormMessage state={state} />
      </div>

      <form action={action} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <input type="hidden" name="subjectType" value="project" />
        <input type="hidden" name="subjectId" value={project.id} />
        <input type="hidden" name="hide" value={isHidden ? "false" : "true"} />
        <input
          name="reason"
          type="text"
          required
          minLength={3}
          maxLength={500}
          aria-label={`Alasan moderasi untuk ${project.title}`}
          placeholder="Alasan wajib (min. 3 karakter)"
          className="min-h-11 flex-1 rounded-lg border border-line-strong bg-canvas px-3 text-sm text-ink"
        />
        <button
          type="submit"
          disabled={pending}
          className={isHidden ? secondaryButtonClass : destructiveButtonClass}
        >
          {pending ? "Memproses…" : isHidden ? "Tampilkan Kembali" : "Sembunyikan Proyek"}
        </button>
      </form>
    </div>
  );
}

function UserModerationRow({
  target,
  currentAdminId,
  isAdmin,
}: {
  target: ModerationUserItem;
  currentAdminId: string;
  isAdmin: boolean;
}) {
  const [suspendState, suspendAction, suspendPending] = useActionState(
    moderateSuspendUserAction,
    initialActionState,
  );
  const [roleState, roleAction, rolePending] = useActionState(
    setUserRoleAction,
    initialActionState,
  );
  const isSuspended = Boolean(target.suspendedAt);
  const isSelf = target.userId === currentAdminId;

  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link
            href={`/u/${target.userId}`}
            className="font-semibold text-ink hover:text-accent hover:underline"
          >
            {target.displayName}
          </Link>
          <p className="text-xs text-muted">
            Role: <span className="font-semibold text-ink">{target.role}</span> ·{" "}
            {isSuspended ? `Disuspend (${target.suspendedReason ?? "-"})` : "Aktif"}
          </p>
        </div>
      </div>

      <div className="mt-2 space-y-1">
        <FormMessage state={suspendState} />
        <FormMessage state={roleState} />
      </div>

      {!isSelf ? (
        <div className="mt-3 space-y-3">
          <form action={suspendAction} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input type="hidden" name="targetUserId" value={target.userId} />
            <input type="hidden" name="suspend" value={isSuspended ? "false" : "true"} />
            <input
              name="reason"
              type="text"
              required
              minLength={3}
              maxLength={500}
              aria-label={`Alasan pembatasan untuk ${target.displayName}`}
              placeholder="Alasan pembatasan / pemulihan"
              className="min-h-11 flex-1 rounded-lg border border-line-strong bg-canvas px-3 text-sm text-ink"
            />
            <button
              type="submit"
              disabled={suspendPending}
              className={isSuspended ? secondaryButtonClass : destructiveButtonClass}
            >
              {suspendPending ? "Memproses…" : isSuspended ? "Cabut Suspend" : "Suspend Akun"}
            </button>
          </form>

          {isAdmin ? (
            <form
              action={roleAction}
              className="flex flex-col gap-2 border-t border-line pt-3 sm:flex-row sm:items-center"
            >
              <input type="hidden" name="targetUserId" value={target.userId} />
              <select
                name="newRole"
                defaultValue={target.role}
                aria-label={`Role baru untuk ${target.displayName}`}
                className="min-h-11 rounded-lg border border-line-strong bg-canvas px-3 text-sm text-ink"
              >
                <option value="user">user</option>
                <option value="moderator">moderator</option>
                <option value="admin">admin</option>
              </select>
              <input
                name="reason"
                type="text"
                required
                minLength={3}
                maxLength={500}
                aria-label={`Alasan ubah role untuk ${target.displayName}`}
                placeholder="Alasan perubahan role"
                className="min-h-11 flex-1 rounded-lg border border-line-strong bg-canvas px-3 text-sm text-ink"
              />
              <button type="submit" disabled={rolePending} className={secondaryButtonClass}>
                {rolePending ? "Menyimpan…" : "Ubah Role"}
              </button>
            </form>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function ModerationPanel({
  currentUserId,
  currentUserRole,
  reports,
  projects,
  users,
  auditLogs,
}: {
  currentUserId: string;
  currentUserRole: GlobalRole;
  reports: ModerationReportItem[];
  projects: ModerationProjectItem[];
  users: ModerationUserItem[];
  auditLogs: AuditLogItem[];
}) {
  const isAdmin = currentUserRole === "admin";

  return (
    <div className="space-y-12">
      <section aria-labelledby="mod-reports-title" className="space-y-4">
        <h2 id="mod-reports-title" className="text-xl font-semibold text-ink">
          Antrean Laporan ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <p className="rounded-card border border-dashed border-line-strong bg-surface p-6 text-sm text-muted">
            Belum ada laporan masuk.
          </p>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <ReportRow key={report.id} report={report} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="mod-projects-title" className="space-y-4">
        <h2 id="mod-projects-title" className="text-xl font-semibold text-ink">
          Moderasi Konten Proyek ({projects.length})
        </h2>
        {projects.length === 0 ? (
          <p className="rounded-card border border-dashed border-line-strong bg-surface p-6 text-sm text-muted">
            Belum ada proyek untuk dimoderasi.
          </p>
        ) : (
          <div className="space-y-3">
            {projects.map((p) => (
              <ProjectModerationRow key={p.id} project={p} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="mod-users-title" className="space-y-4">
        <h2 id="mod-users-title" className="text-xl font-semibold text-ink">
          Kontrol Akun Pengguna ({users.length})
        </h2>
        <div className="space-y-3">
          {users.map((u) => (
            <UserModerationRow
              key={u.userId}
              target={u}
              currentAdminId={currentUserId}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="mod-audit-title" className="space-y-4">
        <h2 id="mod-audit-title" className="text-xl font-semibold text-ink">
          Audit Log ({auditLogs.length})
        </h2>
        <div className="overflow-x-auto rounded-card border border-line bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-subtle text-xs font-semibold text-muted">
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Aktor</th>
                <th className="px-4 py-3">Aksi</th>
                <th className="px-4 py-3">Subjek</th>
                <th className="px-4 py-3">Alasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    Belum ada catatan audit.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-xs text-muted">
                      {new Date(log.createdAt).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">{log.actorName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-accent">{log.action}</td>
                    <td className="px-4 py-3 text-xs text-muted">{log.subjectType}</td>
                    <td className="px-4 py-3 text-sm text-ink">{log.reason ?? "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
