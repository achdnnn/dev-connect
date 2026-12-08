import "server-only";
import type { JoinRequestStatus, ProjectStatus } from "@/components/ui/status-badge";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type JoinRequestItem = {
  id: string;
  projectId: string;
  projectTitle: string;
  projectSlug: string;
  projectStatus: ProjectStatus;
  userId: string;
  applicantName: string;
  message: string;
  status: JoinRequestStatus;
  createdAt: string;
  reviewedAt: string | null;
};

type RawJoinRequestRow = {
  id: string;
  project_id: string;
  user_id: string;
  message: string;
  status: JoinRequestStatus;
  created_at: string;
  reviewed_at: string | null;
  projects:
    | { title: string; slug: string; status: ProjectStatus; owner_id: string }
    | { title: string; slug: string; status: ProjectStatus; owner_id: string }[]
    | null;
  profiles: { display_name: string } | { display_name: string }[] | null;
};

function firstRel<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapJoinRequest(row: RawJoinRequestRow): JoinRequestItem {
  const project = firstRel(row.projects);
  const applicant = firstRel(row.profiles);

  return {
    id: row.id,
    projectId: row.project_id,
    projectTitle: project?.title ?? "Proyek",
    projectSlug: project?.slug ?? "",
    projectStatus: project?.status ?? "open",
    userId: row.user_id,
    applicantName: applicant?.display_name ?? "Pengguna",
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at,
  };
}

export async function getLatestJoinRequestForProject(
  projectId: string,
  userId: string,
): Promise<{ id: string; status: JoinRequestStatus; message: string } | null> {
  if (!hasSupabaseConfig()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("join_requests")
    .select("id, status, message")
    .eq("project_id", projectId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return {
    id: data.id,
    status: data.status as JoinRequestStatus,
    message: data.message,
  };
}

export async function listMySentJoinRequests(userId: string): Promise<JoinRequestItem[]> {
  if (!hasSupabaseConfig()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("join_requests")
    .select(
      `
      id,
      project_id,
      user_id,
      message,
      status,
      created_at,
      reviewed_at,
      projects!join_requests_project_id_fkey ( title, slug, status, owner_id ),
      profiles!join_requests_user_id_fkey ( display_name )
    `,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as unknown as RawJoinRequestRow[]).map(mapJoinRequest);
}

export async function listIncomingJoinRequests(ownerId: string): Promise<JoinRequestItem[]> {
  if (!hasSupabaseConfig()) return [];

  const supabase = await createClient();
  const { data: myProjects } = await supabase
    .from("projects")
    .select("id")
    .eq("owner_id", ownerId)
    .is("deleted_at", null);

  const projectIds = (myProjects ?? []).map((p) => p.id);
  if (projectIds.length === 0) return [];

  const { data, error } = await supabase
    .from("join_requests")
    .select(
      `
      id,
      project_id,
      user_id,
      message,
      status,
      created_at,
      reviewed_at,
      projects!join_requests_project_id_fkey ( title, slug, status, owner_id ),
      profiles!join_requests_user_id_fkey ( display_name )
    `,
    )
    .in("project_id", projectIds)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as unknown as RawJoinRequestRow[]).map(mapJoinRequest);
}
