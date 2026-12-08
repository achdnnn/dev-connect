import "server-only";
import type { MemberStatus, ProjectStatus } from "@/components/ui/status-badge";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type ProjectSkillItem = {
  skillId: string;
  name: string;
  slug: string;
  isRequired: boolean;
};

export type ProjectSummary = {
  id: string;
  ownerId: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  status: ProjectStatus;
  commitmentLabel: string | null;
  teamSizeTarget: number | null;
  isDemo: boolean;
  publishedAt: string | null;
  createdAt: string;
  ownerName: string;
  activeMemberCount: number;
  skills: ProjectSkillItem[];
  technologies: string[];
};

export type ProjectMemberItem = {
  id: string;
  userId: string;
  displayName: string;
  projectRole: "owner" | "member";
  status: MemberStatus;
  joinedAt: string;
};

export type ProjectDetail = ProjectSummary & {
  description: string;
  completedAt: string | null;
  hiddenAt: string | null;
  members: ProjectMemberItem[];
};

export type ProjectListFilters = {
  q?: string;
  category?: string;
  status?: string;
  skill?: string;
  tech?: string;
  page?: number;
  pageSize?: number;
};

export type ProjectListResult = {
  items: ProjectSummary[];
  total: number;
  page: number;
  totalPages: number;
};

type RawProjectRow = {
  id: string;
  owner_id: string;
  title: string;
  slug: string;
  summary: string;
  description?: string;
  category: string;
  status: ProjectStatus;
  commitment_label: string | null;
  team_size_target: number | null;
  is_demo: boolean;
  published_at: string | null;
  completed_at?: string | null;
  hidden_at?: string | null;
  created_at: string;
  profiles: { display_name: string } | { display_name: string }[] | null;
  project_skills?: Array<{
    skill_id: string;
    is_required: boolean;
    skills:
      | { id: string; name: string; slug: string }
      | { id: string; name: string; slug: string }[]
      | null;
  }>;
  project_technologies?: Array<{ name: string }>;
  project_members?: Array<{
    id: string;
    user_id: string;
    project_role: "owner" | "member";
    status: MemberStatus;
    joined_at: string;
    profiles?: { display_name: string } | { display_name: string }[] | null;
  }>;
};

function firstRel<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapProjectSummary(row: RawProjectRow): ProjectSummary {
  const owner = firstRel(row.profiles);
  const skills: ProjectSkillItem[] = (row.project_skills ?? []).flatMap((ps) => {
    const s = firstRel(ps.skills);
    if (!s) return [];
    return [
      {
        skillId: ps.skill_id,
        name: s.name,
        slug: s.slug,
        isRequired: ps.is_required,
      },
    ];
  });

  const activeMembers = (row.project_members ?? []).filter((m) => m.status === "active");

  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    category: row.category,
    status: row.status,
    commitmentLabel: row.commitment_label,
    teamSizeTarget: row.team_size_target,
    isDemo: row.is_demo,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    ownerName: owner?.display_name ?? "Pemilik Proyek",
    activeMemberCount: activeMembers.length || 1,
    skills,
    technologies: (row.project_technologies ?? []).map((t) => t.name),
  };
}

export async function listPublicProjects(
  filters: ProjectListFilters = {},
): Promise<ProjectListResult> {
  const pageSize = filters.pageSize ?? 9;
  const page = Math.max(1, filters.page ?? 1);

  if (!hasSupabaseConfig()) {
    return { items: [], total: 0, page, totalPages: 1 };
  }

  const supabase = await createClient();

  // Bila filter skill atau teknologi aktif, kumpulkan project_id yang cocok terlebih dahulu.
  let constrainedProjectIds: string[] | null = null;

  if (filters.skill) {
    const { data: skillRow } = await supabase
      .from("skills")
      .select("id")
      .eq("slug", filters.skill)
      .maybeSingle();

    if (!skillRow) {
      return { items: [], total: 0, page: 1, totalPages: 1 };
    }

    const { data: psRows } = await supabase
      .from("project_skills")
      .select("project_id")
      .eq("skill_id", skillRow.id);

    constrainedProjectIds = (psRows ?? []).map((r) => r.project_id);
    if (constrainedProjectIds.length === 0) {
      return { items: [], total: 0, page: 1, totalPages: 1 };
    }
  }

  if (filters.tech) {
    const { data: techRows } = await supabase
      .from("project_technologies")
      .select("project_id")
      .ilike("name", `%${filters.tech}%`);

    const techIds = (techRows ?? []).map((r) => r.project_id);
    if (techIds.length === 0) {
      return { items: [], total: 0, page: 1, totalPages: 1 };
    }

    constrainedProjectIds = constrainedProjectIds
      ? constrainedProjectIds.filter((id) => techIds.includes(id))
      : techIds;

    if (constrainedProjectIds.length === 0) {
      return { items: [], total: 0, page: 1, totalPages: 1 };
    }
  }

  let query = supabase
    .from("projects")
    .select(
      `
      id,
      owner_id,
      title,
      slug,
      summary,
      category,
      status,
      commitment_label,
      team_size_target,
      is_demo,
      published_at,
      created_at,
      profiles!projects_owner_id_fkey ( display_name ),
      project_skills ( skill_id, is_required, skills ( id, name, slug ) ),
      project_technologies ( name ),
      project_members ( id, user_id, project_role, status, joined_at )
    `,
      { count: "exact" },
    )
    .neq("status", "draft")
    .is("hidden_at", null)
    .is("deleted_at", null);

  if (filters.category) {
    query = query.eq("category", filters.category);
  }

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  if (filters.q) {
    const safeQ = filters.q.replace(/[,()]/g, " ").trim();
    if (safeQ.length > 0) {
      query = query.or(
        `title.ilike.%${safeQ}%,summary.ilike.%${safeQ}%,description.ilike.%${safeQ}%`,
      );
    }
  }

  if (constrainedProjectIds) {
    query = query.in("id", constrainedProjectIds);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count, error } = await query
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error || !data) {
    return { items: [], total: 0, page: 1, totalPages: 1 };
  }

  const total = count ?? data.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const items = (data as unknown as RawProjectRow[]).map(mapProjectSummary);

  return { items, total, page, totalPages };
}

export async function getProjectBySlug(slug: string): Promise<ProjectDetail | null> {
  if (!hasSupabaseConfig()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      id,
      owner_id,
      title,
      slug,
      summary,
      description,
      category,
      status,
      commitment_label,
      team_size_target,
      is_demo,
      published_at,
      completed_at,
      hidden_at,
      created_at,
      profiles!projects_owner_id_fkey ( display_name ),
      project_skills ( skill_id, is_required, skills ( id, name, slug ) ),
      project_technologies ( name ),
      project_members (
        id,
        user_id,
        project_role,
        status,
        joined_at,
        profiles ( display_name )
      )
    `,
    )
    .eq("slug", slug)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !data) return null;

  const raw = data as unknown as RawProjectRow;
  const summary = mapProjectSummary(raw);
  const members: ProjectMemberItem[] = (raw.project_members ?? []).map((m) => ({
    id: m.id,
    userId: m.user_id,
    displayName: firstRel(m.profiles)?.display_name ?? "Anggota",
    projectRole: m.project_role,
    status: m.status,
    joinedAt: m.joined_at,
  }));

  return {
    ...summary,
    description: raw.description ?? "",
    completedAt: raw.completed_at ?? null,
    hiddenAt: raw.hidden_at ?? null,
    members,
  };
}

export async function listMyProjects(userId: string): Promise<{
  owned: ProjectSummary[];
  joined: ProjectSummary[];
}> {
  if (!hasSupabaseConfig()) return { owned: [], joined: [] };

  const supabase = await createClient();

  const [{ data: ownedRows }, { data: memberRows }] = await Promise.all([
    supabase
      .from("projects")
      .select(
        `
        id,
        owner_id,
        title,
        slug,
        summary,
        category,
        status,
        commitment_label,
        team_size_target,
        is_demo,
        published_at,
        created_at,
        profiles!projects_owner_id_fkey ( display_name ),
        project_skills ( skill_id, is_required, skills ( id, name, slug ) ),
        project_technologies ( name ),
        project_members ( id, user_id, project_role, status, joined_at )
      `,
      )
      .eq("owner_id", userId)
      .is("deleted_at", null)
      .order("updated_at", { ascending: false }),
    supabase
      .from("project_members")
      .select("project_id")
      .eq("user_id", userId)
      .eq("status", "active")
      .eq("project_role", "member"),
  ]);

  const owned = ((ownedRows ?? []) as unknown as RawProjectRow[]).map(mapProjectSummary);
  const joinedIds = (memberRows ?? []).map((r) => r.project_id);

  if (joinedIds.length === 0) {
    return { owned, joined: [] };
  }

  const { data: joinedRows } = await supabase
    .from("projects")
    .select(
      `
      id,
      owner_id,
      title,
      slug,
      summary,
      category,
      status,
      commitment_label,
      team_size_target,
      is_demo,
      published_at,
      created_at,
      profiles!projects_owner_id_fkey ( display_name ),
      project_skills ( skill_id, is_required, skills ( id, name, slug ) ),
      project_technologies ( name ),
      project_members ( id, user_id, project_role, status, joined_at )
    `,
    )
    .in("id", joinedIds)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false });

  const joined = ((joinedRows ?? []) as unknown as RawProjectRow[]).map(mapProjectSummary);
  return { owned, joined };
}
