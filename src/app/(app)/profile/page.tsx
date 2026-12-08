import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/profile-form";
import { SkillsManager } from "@/components/profile/skills-manager";
import { getVerifiedUser } from "@/lib/auth";
import { getPublicProfile, getSkillsCatalog, getUserSkills } from "@/lib/profile";
import { getPublicStorageUrl } from "@/lib/showcases";

export const metadata: Metadata = {
  title: "Profil saya — DevConnect",
};

export default async function ProfilePage() {
  const user = await getVerifiedUser();
  if (!user) redirect("/login?next=%2Fprofile");

  const [profile, catalog, skills] = await Promise.all([
    getPublicProfile(user.id),
    getSkillsCatalog(),
    getUserSkills(user.id),
  ]);

  if (!profile) {
    return (
      <section className="rounded-card border border-line bg-surface p-6">
        <h1 className="text-2xl font-semibold">Profil belum tersedia</h1>
        <p className="mt-2 text-sm text-muted">
          Data profil tidak ditemukan. Hubungi dukungan bila masalah ini berlanjut.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Profil saya</h1>
        <p className="mt-2 text-sm text-muted">
          Hanya Anda yang dapat mengubah data di halaman ini. Email tidak pernah ditampilkan di
          profil publik.
        </p>
        <Link
          href={`/u/${user.id}`}
          className="mt-2 inline-block text-sm text-accent hover:underline"
        >
          Lihat pratinjau profil publik
        </Link>
      </header>

      <section className="rounded-card border border-line bg-surface p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold">Informasi dasar</h2>
        <ProfileForm
          profile={profile}
          avatarUrl={getPublicStorageUrl("avatars", profile.avatarPath)}
        />
      </section>

      <section className="rounded-card border border-line bg-surface p-6 shadow-sm">
        <SkillsManager catalog={catalog} selected={skills} />
      </section>
    </div>
  );
}
