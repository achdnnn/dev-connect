export type ProjectStatus = "draft" | "open" | "in_progress" | "completed" | "closed";
export type JoinRequestStatus = "pending" | "accepted" | "rejected" | "withdrawn";
export type TaskStatus = "todo" | "in_progress" | "done";
export type MemberStatus = "active" | "removed" | "left";
export type ReportStatus = "pending" | "reviewed" | "resolved" | "rejected";

type BadgeConfig = {
  label: string;
  classes: string;
  dotClass: string;
};

const PROJECT_STATUS_META: Record<ProjectStatus, BadgeConfig> = {
  draft: {
    label: "Draft",
    classes: "border-slate-200 bg-slate-100 text-slate-700",
    dotClass: "bg-slate-500",
  },
  open: {
    label: "Terbuka",
    classes: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotClass: "bg-emerald-600",
  },
  in_progress: {
    label: "Sedang dikerjakan",
    classes: "border-indigo-200 bg-indigo-50 text-indigo-800",
    dotClass: "bg-indigo-600",
  },
  completed: {
    label: "Selesai",
    classes: "border-teal-200 bg-teal-50 text-teal-800",
    dotClass: "bg-teal-600",
  },
  closed: {
    label: "Ditutup",
    classes: "border-zinc-200 bg-zinc-100 text-zinc-700",
    dotClass: "bg-zinc-500",
  },
};

const JOIN_REQUEST_META: Record<JoinRequestStatus, BadgeConfig> = {
  pending: {
    label: "Menunggu tinjauan",
    classes: "border-amber-200 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-600",
  },
  accepted: {
    label: "Diterima",
    classes: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotClass: "bg-emerald-600",
  },
  rejected: {
    label: "Ditolak",
    classes: "border-red-200 bg-red-50 text-red-800",
    dotClass: "bg-red-600",
  },
  withdrawn: {
    label: "Ditarik",
    classes: "border-slate-200 bg-slate-100 text-slate-700",
    dotClass: "bg-slate-500",
  },
};

const TASK_STATUS_META: Record<TaskStatus, BadgeConfig> = {
  todo: {
    label: "Belum mulai",
    classes: "border-slate-200 bg-slate-100 text-slate-700",
    dotClass: "bg-slate-500",
  },
  in_progress: {
    label: "Dikerjakan",
    classes: "border-indigo-200 bg-indigo-50 text-indigo-800",
    dotClass: "bg-indigo-600",
  },
  done: {
    label: "Selesai",
    classes: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotClass: "bg-emerald-600",
  },
};

const REPORT_STATUS_META: Record<ReportStatus, BadgeConfig> = {
  pending: {
    label: "Menunggu",
    classes: "border-amber-200 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-600",
  },
  reviewed: {
    label: "Ditinjau",
    classes: "border-indigo-200 bg-indigo-50 text-indigo-800",
    dotClass: "bg-indigo-600",
  },
  resolved: {
    label: "Diselesaikan",
    classes: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotClass: "bg-emerald-600",
  },
  rejected: {
    label: "Ditolak",
    classes: "border-zinc-200 bg-zinc-100 text-zinc-700",
    dotClass: "bg-zinc-500",
  },
};

function RenderBadge({ meta }: { meta: BadgeConfig }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return <RenderBadge meta={PROJECT_STATUS_META[status]} />;
}

export function JoinRequestStatusBadge({ status }: { status: JoinRequestStatus }) {
  return <RenderBadge meta={JOIN_REQUEST_META[status]} />;
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <RenderBadge meta={TASK_STATUS_META[status]} />;
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  return <RenderBadge meta={REPORT_STATUS_META[status]} />;
}
