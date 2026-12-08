"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { logoutAction } from "@/actions/auth";
import { MenuIcon, XIcon } from "@/components/ui/icons";

export type NavLinkItem = {
  href: string;
  label: string;
  accent?: boolean;
};

export function MobileNav({
  links,
  isAuthenticated,
}: {
  links: NavLinkItem[];
  isAuthenticated: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-navigation-drawer"
        aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-surface-subtle"
      >
        {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
      </button>

      {open ? (
        <div
          id="mobile-navigation-drawer"
          className="absolute inset-x-0 top-full z-40 border-b border-line bg-surface px-4 py-4 shadow-[var(--shadow-elevated)]"
        >
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1.5">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={
                  item.accent
                    ? "flex min-h-11 items-center rounded-lg bg-accent px-3.5 text-sm font-semibold text-white hover:bg-accent-strong"
                    : "flex min-h-11 items-center rounded-lg px-3.5 text-sm font-medium text-ink hover:bg-surface-subtle"
                }
              >
                {item.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <form action={logoutAction} className="pt-1">
                <button
                  type="submit"
                  className="flex min-h-11 w-full items-center rounded-lg border border-line px-3.5 text-left text-sm font-medium text-muted hover:bg-surface-subtle hover:text-ink"
                >
                  Keluar
                </button>
              </form>
            ) : null}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
