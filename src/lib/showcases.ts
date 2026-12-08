import "server-only";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type ShowcaseItem = {
  id: string;
  projectId: string;
  projectTitle: string;
  projectSlug: string;
  projectSummary: string;
  projectCategory: string;
  ownerId: string;
  ownerName: string;
  isDemo: boolean;
  headline: string;
  resultDescription: string;
  demoUrl: string | null;
  repositoryUrl: string | null;
  coverImagePath: string | null;
  coverImageUrl: string | null;
  isPublished: boolean;
  publishedAt: string | null;
  hiddenAt: string | null;
  technologies: string[];
};

type RawShowcaseRow = {
  id: string;
  project_id: string;
  headline: string;
  result_description: string;
  demo_url: string | null;
  repository_url: string | null;
  cover_image_path: string | null;
  is_published: boolean;
  published_at: string | null;
  hidden_at: string | null;
  projects:
    | {
        title: string;
        slug: string;
        summary: string;
        category: string;
        owner_id: string;
        is_demo: boolean;
        profiles: { display_name: string } | { display_name: string }[] | null;
        project_technologies?: Array<{ name: string }>;
      }
    | Array<{
        title: string;
        slug: string;
        summary: string;
        category: string;
        owner_id: string;
        is_demo: boolean;
        profiles: { display_name: string } | { display_name: string }[] | null;
        project_technologies?: Array<{ name: string }>;
      }>
    | null;
};

function firstRel<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function getPublicStorageUrl(
  bucket: "avatars" | "showcase-covers",
  path: string | null,
): string | null {
  if (!path || !hasSupabaseConfig()) return null;
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;
  try {
    const origin = new URL(baseUrl).origin;
    const cleanPath = path.replace(/^\/+/, "");
    return `${origin}/storage/v1/object/public/${bucket}/${cleanPath}`;
  } catch {
    return null;
  }
}

function mapShowcase(row: RawShowcaseRow): ShowcaseItem | null {
  const project = firstRel(row.projects);
  if (!project) return null;
  const owner = firstRel(project.profiles);

  return {
    id: row.id,
    projectId: row.project_id,
    projectTitle: project.title,
    projectSlug: project.slug,
    projectSummary: project.summary,
    projectCategory: project.category,
    ownerId: project.owner_id,
    ownerName: owner?.display_name ?? "Pemilik Proyek",
    isDemo: project.is_demo,
    headline: row.headline,
    resultDescription: row.result_description,
    demoUrl: row.demo_url,
    repositoryUrl: row.repository_url,
    coverImagePath: row.cover_image_path,
    coverImageUrl: getPublicStorageUrl("showcase-covers", row.cover_image_path),
    isPublished: row.is_published,
    publishedAt: row.published_at,
    hiddenAt: row.hidden_at,
    technologies: (project.project_technologies ?? []).map((t) => t.name),
  };
}

export async function listPublicShowcases(): Promise<ShowcaseItem[]> {
  if (!hasSupabaseConfig()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("showcases")
    .select(
      `
      id,
      project_id,
      headline,
      result_description,
      demo_url,
      repository_url,
      cover_image_path,
      is_published,
      published_at,
      hidden_at,
      projects!showcases_project_id_fkey (
        title,
        slug,
        summary,
        category,
        owner_id,
        is_demo,
        profiles!projects_owner_id_fkey ( display_name ),
        project_technologies ( name )
      )
    `,
    )
    .eq("is_published", true)
    .is("hidden_at", null)
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error || !data) return [];

  return (data as unknown as RawShowcaseRow[])
    .map(mapShowcase)
    .filter((item): item is ShowcaseItem => item !== null);
}

export async function getShowcaseByProjectId(projectId: string): Promise<ShowcaseItem | null> {
  if (!hasSupabaseConfig()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("showcases")
    .select(
      `
      id,
      project_id,
      headline,
      result_description,
      demo_url,
      repository_url,
      cover_image_path,
      is_published,
      published_at,
      hidden_at,
      projects!showcases_project_id_fkey (
        title,
        slug,
        summary,
        category,
        owner_id,
        is_demo,
        profiles!projects_owner_id_fkey ( display_name ),
        project_technologies ( name )
      )
    `,
    )
    .eq("project_id", projectId)
    .maybeSingle();

  if (error || !data) return null;
  return mapShowcase(data as unknown as RawShowcaseRow);
}

export async function getPublicShowcaseBySlug(slug: string): Promise<ShowcaseItem | null> {
  if (!hasSupabaseConfig()) return null;

  const supabase = await createClient();
  const { data: project } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", slug)
    .is("deleted_at", null)
    .maybeSingle();

  if (!project) return null;
  return getShowcaseByProjectId(project.id);
}
