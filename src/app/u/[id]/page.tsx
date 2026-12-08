import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ReportFormBox } from "@/components/moderation/report-form-box";
import { getVerifiedUser } from "@/lib/auth";
import { getPublicProfile, getUserSkills } from "@/lib/profile";
import { getPublicStorageUrl } from "@/lib/showcases";

export const metadata: Metadata = {
  title: "Profil publik — DevConnect",
};

// Profil publik diambil per request agar perubahan langsung terlihat.
export const instant = false;

export default async function PublicProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [profile, skills, currentUser] = await Promise.all([
    getPublicProfile(id),
    getUserSkills(id),
    getVerifiedUser(),
  ]);
  if (!profile) notFound();

  const avatarUrl = getPublicStorageUrl("avatars", profile.avatarPath);
  const canReport = Boolean(currentUser && currentUser.id !== profile.id);

  return (
    <article className="mx-auto w-full max-w-2xl space-y-6">
      <header className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <div className="flex flex-wrap items-start gap-4">
          {avatarUrl ? (
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-line bg-surface-subtle">
              <Image
                src={avatarUrl}
                alt={`Avatar ${profile.displayName}`}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xl font-bold text-accent"
            >
              {profile.displayName.slice(0, 1).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Profil publik</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              {profile.displayName}
            </h1>
            {profile.bio ? (
              <p className="mt-3 whitespace-pre-wrap text-sm text-muted">{profile.bio}</p>
            ) : (
              <p className="mt-3 text-sm text-muted">Belum ada bio.</p>
            )}
            {profile.portfolioUrl ? (
              <a
                href={profile.portfolioUrl}
                rel="noopener noreferrer nofollow"
                target="_blank"
                className="mt-4 inline-block break-all text-sm font-medium text-accent hover:underline"
              >
                {profile.portfolioUrl}
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <section className="rounded-card border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg font-semibold text-ink">Skill</h2>
        {skills.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Pengguna ini belum menambahkan skill.</p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2" data-testid="public-skills">
            {skills.map((skill) => (
              <li
                key={skill.skillId}
                className="rounded-full border border-line bg-canvas px-3 py-1 text-sm"
              >
                {skill.name}
                {skill.proficiencyLabel ? ` — ${skill.proficiencyLabel}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>

      {canReport ? <ReportFormBox reportedUserId={profile.id} targetLabel="profil ini" /> : null}

      <Link href="/" className="inline-block text-sm font-medium text-accent hover:underline">
        Kembali ke beranda
      </Link>
    </article>
  );
}
