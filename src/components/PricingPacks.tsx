"use client";

import {
  CheckCircle2,
  Eye,
  Globe,
  MessageCircle,
  Sparkles,
  Star,
} from "lucide-react";
import { useState } from "react";
import { AGENCY_CONFIG, PRICING_PACKS, type PricingPack } from "@/data/portfolio";
import { buildWhatsAppUrl, formatDZD } from "@/lib/whatsapp";

interface PricingPacksProps {
  onSelectPack?: (summary: string) => void;
}

export function PricingPacks({ onSelectPack }: PricingPacksProps) {
  const [siteOptionByPack, setSiteOptionByPack] = useState<
    Record<string, boolean>
  >({
    silver: false,
    gold: false,
  });

  const toggleSiteOption = (packId: string) => {
    setSiteOptionByPack((prev) => ({
      ...prev,
      [packId]: !prev[packId],
    }));
  };

  const getPackTotal = (pack: PricingPack) => {
    const hasOption =
      Boolean(pack.websiteOptionPrice) && Boolean(siteOptionByPack[pack.id]);
    return pack.monthlyPrice + (hasOption ? (pack.websiteOptionPrice ?? 0) : 0);
  };

  const buildPackSummary = (pack: PricingPack) => {
    const hasOption =
      Boolean(pack.websiteOptionPrice) && Boolean(siteOptionByPack[pack.id]);
    const total = getPackTotal(pack);
    return `${pack.name} (${formatDZD(total)}/mois — ${pack.viewsGuarantee})${
      hasOption ? " + Option Site Vitrine (+2 000 DA/mois)" : ""
    }`;
  };

  const handleChoosePack = (pack: PricingPack) => {
    const summary = buildPackSummary(pack);
    onSelectPack?.(summary);
  };

  return (
    <section
      id="packs"
      className="relative py-16 sm:py-24 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-cyan)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Grille Tarifaire Officielle</span>
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Nos Packs Clés en Main{" "}
            <span className="vectora-gradient-text">Tout Compris</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)]">
            Des formules mensuelles transparentes avec objectifs de vues
            garantis, production vidéo annuelle et sponsorisation incluse.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
          {PRICING_PACKS.map((pack) => {
            const total = getPackTotal(pack);
            const hasOption =
              Boolean(pack.websiteOptionPrice) &&
              Boolean(siteOptionByPack[pack.id]);
            const waUrl = buildWhatsAppUrl(
              `Bonjour ${AGENCY_CONFIG.brandName}, je souhaite souscrire au ${buildPackSummary(
                pack
              )}. Pouvons-nous planifier le lancement ?`
            );

            return (
              <article
                key={pack.id}
                className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-8 transition duration-200 ${
                  pack.popular
                    ? "glass-card border-2 border-[#0340F3]/55 shadow-2xl shadow-[#0340F3]/18 lg:-translate-y-2"
                    : "glass-card hover:border-[var(--border-strong)]"
                }`}
              >
                {pack.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1.5 rounded-full vectora-gradient-bg px-4 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-lg">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      Populaire
                    </span>
                  </div>
                )}

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                        {pack.tagline}
                      </p>
                      <h3 className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--text-primary)]">
                        {pack.name}
                      </h3>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0340F3]/30 bg-[#0340F3]/8 px-3 py-1 text-xs font-bold text-[#0340F3]">
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {pack.viewsGuarantee}
                    </span>
                  </div>

                  {/* Price Display */}
                  <div className="mt-6 flex items-baseline gap-2 border-b border-[var(--border-subtle)] pb-6">
                    <span className="font-[family-name:var(--font-mono)] text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                      {formatDZD(total)}
                    </span>
                    <span className="text-sm font-medium text-[var(--text-secondary)]">
                      / mois
                    </span>
                  </div>

                  {/* Website Included / Option */}
                  {pack.websiteIncluded ? (
                    <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-600/25 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700">
                      <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Site web professionnel inclus</span>
                    </div>
                  ) : pack.websiteOptionPrice ? (
                    <label className="mt-4 flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3 transition hover:border-[var(--border-strong)]">
                      <span className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text-primary)]">
                        <Globe
                          className="h-4 w-4 shrink-0 text-[#0BD7F5]"
                          aria-hidden="true"
                        />
                        <span>
                          Option Site Vitrine{" "}
                          <span className="font-[family-name:var(--font-mono)] text-[var(--accent-cyan)]">
                            +{formatDZD(pack.websiteOptionPrice)}/mois
                          </span>
                        </span>
                      </span>
                      <input
                        type="checkbox"
                        checked={hasOption}
                        onChange={() => toggleSiteOption(pack.id)}
                        className="h-5 w-5 rounded accent-[#0075FF] cursor-pointer"
                      />
                    </label>
                  ) : null}

                  {/* Features List */}
                  <ul className="mt-6 space-y-3">
                    {pack.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0BD7F5]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTAs */}
                <div className="mt-8 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleChoosePack(pack)}
                    className={`flex min-h-[48px] w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3] ${
                      pack.popular
                        ? "vectora-gradient-bg text-white shadow-xl shadow-[#0340F3]/25 hover:opacity-95"
                        : "border border-[var(--border-strong)] bg-[#0340F3]/10 text-[#0340F3] hover:bg-[#0340F3]/18"
                    }`}
                  >
                    Choisir ce pack
                  </button>

                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    <MessageCircle
                      className="h-4 w-4 text-[#0BD7F5]"
                      aria-hidden="true"
                    />
                    <span>Souscrire via WhatsApp</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
