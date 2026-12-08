import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  publicProfileRowSchema,
  skillsCatalogRowSchema,
  userSkillRowSchema,
} from "@/lib/validation/profile";

/** DTO publik: sengaja tidak memuat email atau kolom privat lainnya. */
export type PublicProfile = {
  id: string;
  displayName: string;
  bio: string | null;
  portfolioUrl: string | null;
  avatarPath: string | null;
  createdAt: string;
};

export type SkillOption = { id: string; name: string; slug: string };

export type UserSkill = {
  skillId: string;
  name: string;
  slug: string;
  proficiencyLabel: string | null;
};

const publicProfileColumns = "id, display_name, bio, avatar_path, portfolio_url, created_at";

export async function getPublicProfile(userId: string): Promise<PublicProfile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(publicProfileColumns)
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;

  const row = publicProfileRowSchema.parse(data);
  return {
    id: row.id,
    displayName: row.display_name,
    bio: row.bio,
    portfolioUrl: row.portfolio_url,
    avatarPath: row.avatar_path,
    createdAt: row.created_at,
  };
}

export async function getSkillsCatalog(): Promise<SkillOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("skills").select("id, name, slug").order("name");

  if (error || !data) return [];

  return skillsCatalogRowSchema
    .array()
    .parse(data)
    .map(({ id, name, slug }) => ({ id, name, slug }));
}

export async function getUserSkills(userId: string): Promise<UserSkill[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_skills")
    .select("skill_id, proficiency_label, skills ( id, name, slug )")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error || !data) return [];

  return userSkillRowSchema
    .array()
    .parse(data)
    .flatMap((row) => {
      const skill = Array.isArray(row.skills) ? row.skills[0] : row.skills;
      if (!skill) return [];
      return [
        {
          skillId: row.skill_id,
          name: skill.name,
          slug: skill.slug,
          proficiencyLabel: row.proficiency_label ?? null,
        },
      ];
    });
}
