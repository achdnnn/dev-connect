import type { Metadata } from "next";
import { ModerationPanel } from "@/components/moderation/moderation-panel";
import { ShieldIcon } from "@/components/ui/icons";
import { requireModerator } from "@/lib/auth";
import { listModerationDashboardData } from "@/lib/moderation";

export const metadata: Metadata = {
  title: "Moderasi Komunitas",
};

export const instant = false;

export default async function ModerationPage() {
  const user = await requireModerator("/moderation");
  const data = await listModerationDashboardData();

  return (
    <div className="space-y-8">
      <header className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          <ShieldIcon className="h-3.5 w-3.5" />
          Area Moderasi ({user.role})
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Moderasi & Keamanan Komunitas
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Tinjau laporan masuk, sembunyikan konten yang melanggar, kelola pembatasan akun, dan
          pantau audit log. Moderator tidak otomatis menjadi anggota proyek.
        </p>
      </header>

      <ModerationPanel
        currentUserId={user.id}
        currentUserRole={user.role}
        reports={data.reports}
        projects={data.projects}
        users={data.users}
        auditLogs={data.auditLogs}
      />
    </div>
  );
}
