import type { ProjectStatus } from "@/components/ui/status-badge";

export const PROJECT_CATEGORIES = [
  { value: "web-app", label: "Aplikasi Web" },
  { value: "mobile-app", label: "Aplikasi Mobile" },
  { value: "ai-data", label: "AI & Data" },
  { value: "developer-tools", label: "Alat Developer" },
  { value: "design-ui", label: "Desain & UI/UX" },
  { value: "open-source", label: "Open Source" },
  { value: "education", label: "Edukasi" },
  { value: "other", label: "Lainnya" },
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number]["value"];

export const PROJECT_STATUS_OPTIONS: Array<{ value: ProjectStatus; label: string }> = [
  { value: "draft", label: "Draft" },
  { value: "open", label: "Terbuka" },
  { value: "in_progress", label: "Sedang dikerjakan" },
  { value: "completed", label: "Selesai" },
  { value: "closed", label: "Ditutup" },
];

export const PUBLIC_PROJECT_STATUS_OPTIONS = PROJECT_STATUS_OPTIONS.filter(
  (item) => item.value !== "draft",
);

export const ALLOWED_PROJECT_TRANSITIONS: Record<
  ProjectStatus,
  Array<{
    to: ProjectStatus;
    label: string;
    requiresConfirmation?: boolean;
    confirmationText?: string;
  }>
> = {
  draft: [{ to: "open", label: "Publikasikan Proyek" }],
  open: [
    { to: "in_progress", label: "Mulai Pengerjaan" },
    {
      to: "closed",
      label: "Tutup / Arsipkan",
      requiresConfirmation: true,
      confirmationText:
        "Menutup proyek akan menghentikan penerimaan anggota baru. Anda tetap dapat membukanya kembali nanti.",
    },
  ],
  in_progress: [
    { to: "open", label: "Buka Kembali Penerimaan" },
    {
      to: "completed",
      label: "Tandai Selesai",
      requiresConfirmation: true,
      confirmationText:
        "Status selesai bersifat final dan tidak dapat diubah kembali. Setelah selesai, Anda dapat mempublikasikan showcase proyek.",
    },
    {
      to: "closed",
      label: "Tutup Proyek",
      requiresConfirmation: true,
      confirmationText: "Proyek akan ditutup dan tidak menerima permintaan bergabung baru.",
    },
  ],
  closed: [{ to: "open", label: "Buka Kembali Proyek" }],
  completed: [],
};

export function isValidProjectTransition(from: ProjectStatus, to: ProjectStatus): boolean {
  return ALLOWED_PROJECT_TRANSITIONS[from].some((item) => item.to === to);
}

export function getCategoryLabel(category: string): string {
  return PROJECT_CATEGORIES.find((item) => item.value === category)?.label ?? "Lainnya";
}
