import "server-only";
import type { TaskStatus } from "@/components/ui/status-badge";
import { getProjectBySlug, listMyProjects, type ProjectDetail } from "@/lib/projects";
import { listIncomingJoinRequests, listMySentJoinRequests } from "@/lib/membership";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type TaskItem = {
  id: string;
  projectId: string;
  assigneeId: string | null;
  assigneeName: string | null;
  createdBy: string;
  creatorName: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
};

export type WorkspaceAccessResult =
  | { status: "not_found" }
  | { status: "forbidden"; projectTitle: string; projectSlug: string }
  | { status: "ok"; project: ProjectDetail; tasks: TaskItem[] };

type RawTaskRow = {
  id: string;
  project_id: string;
  assignee_id: string | null;
  created_by: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  assignee: { display_name: string } | { display_name: string }[] | null;
  creator: { display_name: string } | { display_name: string }[] | null;
};

function firstRel<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export async function getWorkspaceData(
  slug: string,
  userId: string,
): Promise<WorkspaceAccessResult> {
  if (!hasSupabaseConfig()) return { status: "not_found" };

  const project = await getProjectBySlug(slug);
  if (!project) return { status: "not_found" };

  const isActiveMember = project.members.some(
    (member) => member.userId === userId && member.status === "active",
  );

  if (!isActiveMember) {
    return {
      status: "forbidden",
      projectTitle: project.title,
      projectSlug: project.slug,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select(
      `
      id,
      project_id,
      assignee_id,
      created_by,
      title,
      description,
      status,
      due_date,
      created_at,
      assignee:profiles!tasks_assignee_id_fkey ( display_name ),
      creator:profiles!tasks_created_by_fkey ( display_name )
    `,
    )
    .eq("project_id", project.id)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return { status: "ok", project, tasks: [] };
  }

  const tasks: TaskItem[] = (data as unknown as RawTaskRow[]).map((row) => ({
    id: row.id,
    projectId: row.project_id,
    assigneeId: row.assignee_id,
    assigneeName: firstRel(row.assignee)?.display_name ?? null,
    createdBy: row.created_by,
    creatorName: firstRel(row.creator)?.display_name ?? "Anggota",
    title: row.title,
    description: row.description,
    status: row.status,
    dueDate: row.due_date,
    createdAt: row.created_at,
  }));

  return { status: "ok", project, tasks };
}

export async function getDashboardSummary(userId: string) {
  const [{ owned, joined }, incoming, sent] = await Promise.all([
    listMyProjects(userId),
    listIncomingJoinRequests(userId),
    listMySentJoinRequests(userId),
  ]);

  let assignedTasks: Array<{
    id: string;
    title: string;
    status: TaskStatus;
    dueDate: string | null;
    projectTitle: string;
    projectSlug: string;
  }> = [];

  if (hasSupabaseConfig()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("tasks")
      .select("id, title, status, due_date, projects!tasks_project_id_fkey ( title, slug )")
      .eq("assignee_id", userId)
      .neq("status", "done")
      .order("due_date", { ascending: true, nullsFirst: false })
      .limit(8);

    assignedTasks = (data ?? []).map((row) => {
      const proj = firstRel(
        row.projects as { title: string; slug: string } | { title: string; slug: string }[] | null,
      );
      return {
        id: row.id,
        title: row.title,
        status: row.status as TaskStatus,
        dueDate: row.due_date,
        projectTitle: proj?.title ?? "Proyek",
        projectSlug: proj?.slug ?? "",
      };
    });
  }

  return {
    owned,
    joined,
    pendingIncomingCount: incoming.filter((r) => r.status === "pending").length,
    pendingSentCount: sent.filter((r) => r.status === "pending").length,
    assignedTasks,
  };
}
