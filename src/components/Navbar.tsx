"use client";

import { Menu, X } from "lucide-react";
import { useState } from "react";
import { VectoraLogo } from "./VectoraLogo";

const NAV_LINKS = [
  { href: "#realisations", label: "Réalisations" },
  { href: "#reels", label: "Reels & Vidéos" },
  { href: "#services", label: "Services" },
  { href: "#packs", label: "Nos Packs" },
  { href: "#contact", label: "Contact" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 glass-nav">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0075FF]"
          aria-label="Vectora Digital - Retour en haut"
        >
          <VectoraLogo />
        </a>

        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0075FF]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-primary)] lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0075FF] cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Menu mobile"
          className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-4 shadow-lg lg:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 text-base font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-muted)]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
