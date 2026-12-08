import "server-only";
import type { ReportStatus } from "@/components/ui/status-badge";
import type { GlobalRole } from "@/lib/auth";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type ModerationReportItem = {
  id: string;
  reporterName: string;
  projectId: string | null;
  projectTitle: string | null;
  projectSlug: string | null;
  reportedUserId: string | null;
  reportedUserName: string | null;
  category: string;
  description: string;
  status: ReportStatus;
  resolutionNote: string | null;
  createdAt: string;
};

export type AuditLogItem = {
  id: string;
  actorName: string;
  action: string;
  subjectType: string;
  subjectId: string;
  reason: string | null;
  createdAt: string;
};

export type ModerationUserItem = {
  userId: string;
  displayName: string;
  role: GlobalRole;
  suspendedAt: string | null;
  suspendedReason: string | null;
};

export type ModerationProjectItem = {
  id: string;
  title: string;
  slug: string;
  status: string;
  hiddenAt: string | null;
  ownerName: string;
};

function firstRel<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export async function listModerationDashboardData() {
  if (!hasSupabaseConfig()) {
    return {
      reports: [] as ModerationReportItem[],
      auditLogs: [] as AuditLogItem[],
      users: [] as ModerationUserItem[],
      projects: [] as ModerationProjectItem[],
    };
  }

  const supabase = await createClient();

  const [{ data: reportRows }, { data: auditRows }, { data: userRows }, { data: projectRows }] =
    await Promise.all([
      supabase
        .from("reports")
        .select(
          `
          id,
          project_id,
          reported_user_id,
          category,
          description,
          status,
          resolution_note,
          created_at,
          reporter:profiles!reports_reporter_id_fkey ( display_name ),
          project:projects!reports_project_id_fkey ( title, slug ),
          reported_user:profiles!reports_reported_user_id_fkey ( display_name )
        `,
        )
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("audit_logs")
        .select(
          `
          id,
          action,
          subject_type,
          subject_id,
          reason,
          created_at,
          actor:profiles!audit_logs_actor_id_fkey ( display_name )
        `,
        )
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("account_controls")
        .select(
          `
          user_id,
          role,
          suspended_at,
          suspended_reason,
          profiles!account_controls_user_id_fkey ( display_name )
        `,
        )
        .order("updated_at", { ascending: false })
        .limit(50),
      supabase
        .from("projects")
        .select(
          `
          id,
          title,
          slug,
          status,
          hidden_at,
          profiles!projects_owner_id_fkey ( display_name )
        `,
        )
        .is("deleted_at", null)
        .order("updated_at", { ascending: false })
        .limit(30),
    ]);

  const reports: ModerationReportItem[] = (reportRows ?? []).map((r) => {
    const reporter = firstRel(
      r.reporter as { display_name: string } | { display_name: string }[] | null,
    );
    const project = firstRel(
      r.project as { title: string; slug: string } | { title: string; slug: string }[] | null,
    );
    const reportedUser = firstRel(
      r.reported_user as { display_name: string } | { display_name: string }[] | null,
    );
    return {
      id: r.id,
      reporterName: reporter?.display_name ?? "Pengguna",
      projectId: r.project_id,
      projectTitle: project?.title ?? null,
      projectSlug: project?.slug ?? null,
      reportedUserId: r.reported_user_id,
      reportedUserName: reportedUser?.display_name ?? null,
      category: r.category,
      description: r.description,
      status: r.status as ReportStatus,
      resolutionNote: r.resolution_note,
      createdAt: r.created_at,
    };
  });

  const auditLogs: AuditLogItem[] = (auditRows ?? []).map((a) => {
    const actor = firstRel(a.actor as { display_name: string } | { display_name: string }[] | null);
    return {
      id: a.id,
      actorName: actor?.display_name ?? "Sistem",
      action: a.action,
      subjectType: a.subject_type,
      subjectId: a.subject_id,
      reason: a.reason,
      createdAt: a.created_at,
    };
  });

  const users: ModerationUserItem[] = (userRows ?? []).map((u) => {
    const profile = firstRel(
      u.profiles as { display_name: string } | { display_name: string }[] | null,
    );
    return {
      userId: u.user_id,
      displayName: profile?.display_name ?? "Pengguna",
      role: u.role as GlobalRole,
      suspendedAt: u.suspended_at,
      suspendedReason: u.suspended_reason,
    };
  });

  const projects: ModerationProjectItem[] = (projectRows ?? []).map((p) => {
    const owner = firstRel(
      p.profiles as { display_name: string } | { display_name: string }[] | null,
    );
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      status: p.status,
      hiddenAt: p.hidden_at,
      ownerName: owner?.display_name ?? "Pemilik",
    };
  });

  return { reports, auditLogs, users, projects };
}
