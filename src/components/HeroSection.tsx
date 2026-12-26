"use client";

import { ArrowRight, MapPin } from "lucide-react";
import { AGENCY_CONFIG } from "@/data/portfolio";

const HERO_STAT_LINKS: Record<string, { href: string; action: string }> = {
  "50K à 1M+": { href: "#packs", action: "Voir les packs" },
  "100%": { href: "#services", action: "Voir les services" },
};

export function HeroSection() {
  return (
    <section
      id="top"
      className="hero-section relative overflow-hidden pt-10 pb-36 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-28"
    >
      <div aria-hidden="true" className="hero-mesh pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-[8%] h-80 w-80 rounded-full bg-[#02C5FB]/22 blur-[110px] ambient-aura"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-[4%] h-[420px] w-[420px] rounded-full bg-[#8805FF]/16 blur-[130px] ambient-aura"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 left-1/2 h-56 w-[70%] -translate-x-1/2 rounded-full bg-[#0340F3]/8 blur-[90px]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(300px,0.88fr)] lg:gap-14 lg:px-8">
        <div className="text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-[rgba(3,64,243,0.16)] bg-white/80 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-blue)] shadow-sm backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Agence créative · Alger</span>
          </p>

          <h1 className="mt-5 font-[family-name:var(--font-heading)] text-[2.15rem] font-bold leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.05]">
            Transformez votre image en{" "}
            <span className="vectora-gradient-text">
              machine à clients &amp; visibilité
            </span>
            .
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg lg:mx-0">
            Production vidéo &amp; Reels cinéma 4K, maquettes UI/UX Figma, sites
            web &amp; e-commerce Next.js (CIB/Edahabia), campagnes Meta &amp;
            TikTok Ads et certification Google — des solutions clé en main pensées
            pour générer un retour mesurable.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
            <a
              href="#realisations"
              className="hero-cta inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl vectora-gradient-bg px-8 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#0340F3]/28 transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3] sm:text-[0.95rem]"
            >
              <span>Explorer nos réalisations</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 pb-10 sm:grid-cols-3 sm:pb-4 lg:grid-cols-1 lg:pb-0">
          {AGENCY_CONFIG.heroStats.map((stat) => {
            const link = HERO_STAT_LINKS[stat.value];
            const body = (
              <>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] vectora-gradient-bg"
                />
                <p className="font-[family-name:var(--font-mono)] text-xl font-bold whitespace-nowrap vectora-gradient-text sm:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  {stat.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {stat.detail}
                </p>
                {link ? (
                  <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-blue)]">
                    {link.action}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </p>
                ) : null}
              </>
            );

            const cardClassName =
              "hero-stat glass-card relative overflow-hidden rounded-2xl p-5 text-left transition hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3] max-sm:pr-[4.75rem]";

            if (!link) {
              return (
                <div key={stat.label} className={cardClassName}>
                  {body}
                </div>
              );
            }

            return (
              <a
                key={stat.label}
                href={link.href}
                aria-label={`${stat.value} — ${stat.label}. ${link.action}`}
                className={cardClassName}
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
