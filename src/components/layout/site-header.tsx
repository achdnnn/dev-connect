import Link from "next/link";
import { Suspense } from "react";
import { logoutAction } from "@/actions/auth";
import { MobileNav, type NavLinkItem } from "@/components/layout/mobile-nav";
import { LayersIcon } from "@/components/ui/icons";
import { getVerifiedUser } from "@/lib/auth";
import { hasSupabaseConfig } from "@/lib/supabase/env";

const PUBLIC_LINKS: NavLinkItem[] = [
  { href: "/", label: "Beranda" },
  { href: "/projects", label: "Jelajahi Proyek" },
  { href: "/showcase", label: "Showcase" },
  { href: "/login", label: "Masuk" },
  { href: "/register", label: "Daftar", accent: true },
];

async function HeaderNavContent() {
  const user = hasSupabaseConfig() ? await getVerifiedUser() : null;

  const links: NavLinkItem[] = user
    ? [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/projects", label: "Jelajahi Proyek" },
        { href: "/my-projects", label: "Proyek Saya" },
        { href: "/join-requests", label: "Permintaan" },
        { href: "/showcase", label: "Showcase" },
        { href: "/profile", label: "Profil" },
        ...(user.role === "moderator" || user.role === "admin"
          ? [{ href: "/moderation", label: "Moderasi" }]
          : []),
      ]
    : PUBLIC_LINKS;

  return (
    <>
      <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
        {links.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={
              item.accent
                ? "ml-2 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
                : "inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
            }
          >
            {item.label}
          </Link>
        ))}
        {user ? (
          <form action={logoutAction} className="ml-2">
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface-subtle hover:text-ink"
            >
              Keluar
            </button>
          </form>
        ) : null}
      </nav>
      <MobileNav links={links} isAuthenticated={Boolean(user)} />
    </>
  );
}

function HeaderNavFallback() {
  return (
    <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
      {PUBLIC_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={
            item.accent
              ? "ml-2 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-white"
              : "inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-muted"
          }
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-xs">
      <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-lg pr-2 font-semibold tracking-tight text-ink transition-colors hover:text-accent"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white shadow-xs">
            <LayersIcon className="h-4 w-4" />
          </span>
          <span className="font-[var(--font-display)] text-lg font-bold">DevConnect</span>
        </Link>

        <Suspense fallback={<HeaderNavFallback />}>
          <HeaderNavContent />
        </Suspense>
      </div>
    </header>
  );
}
