"use client";

import { ArrowRight } from "lucide-react";
import { AGENCY_CONFIG } from "@/data/portfolio";

const HERO_STAT_LINKS: Record<string, { href: string; action: string }> = {
  "50K à 1M+": { href: "#packs", action: "Voir les packs" },
  "100%": { href: "#services", action: "Voir les services" },
};

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
    >
      {/* Ambient Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 h-96 w-96 rounded-full bg-[#02C5FB]/14 blur-[120px] ambient-aura"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-1/5 h-[420px] w-[420px] rounded-full bg-[#8805FF]/12 blur-[130px] ambient-aura"
      />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <h1 className="font-[family-name:var(--font-heading)] text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl lg:leading-[1.08]">
          Transformez votre image en{" "}
          <span className="vectora-gradient-text">
            machine à clients &amp; visibilité
          </span>
          .
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          Production vidéo &amp; Reels cinéma 4K, maquettes UI/UX Figma, sites
          web &amp; e-commerce Next.js (CIB/Edahabia), campagnes Meta &amp;
          TikTok Ads et certification Google — des solutions clé en main pensées
          pour générer un retour mesurable.
        </p>

        <div className="mt-8 flex justify-center">
          <a
            href="#realisations"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl vectora-gradient-bg px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#0340F3]/25 transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3]"
          >
            <span>Explorer nos réalisations</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Key Indicators */}
        <div className="mt-12 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
          {AGENCY_CONFIG.heroStats.map((stat) => {
            const link = HERO_STAT_LINKS[stat.value];
            const body = (
              <>
                <p className="font-[family-name:var(--font-mono)] text-xl font-bold vectora-gradient-text sm:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {stat.detail}
                </p>
              </>
            );

            if (!link) {
              return (
                <div
                  key={stat.label}
                  className="glass-card rounded-2xl p-5 transition hover:border-[var(--border-strong)]"
                >
                  {body}
                </div>
              );
            }

            return (
              <a
                key={stat.label}
                href={link.href}
                aria-label={`${stat.value} — ${stat.label}. ${link.action}`}
                className="glass-card rounded-2xl p-5 transition hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3]"
              >
                {body}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
