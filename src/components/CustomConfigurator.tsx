"use client";

import {
  Check,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  AGENCY_CONFIG,
  CUSTOM_MONTHLY_UNITS,
  CUSTOM_ONE_TIME_OPTIONS,
} from "@/data/portfolio";
import { buildWhatsAppUrl, formatDZD } from "@/lib/whatsapp";

interface CustomConfiguratorProps {
  onAttachToContact?: (summary: string) => void;
}

export function CustomConfigurator({
  onAttachToContact,
}: CustomConfiguratorProps) {
  const [monthlyQty, setMonthlyQty] = useState<Record<string, number>>({
    "reel-montage": 2,
    carrousel: 2,
    "maquette-rs": 2,
    "voix-off": 1,
  });

  const [selectedOneTime, setSelectedOneTime] = useState<
    Record<string, boolean>
  >({
    "gmb-cert": false,
    "site-vitrine": false,
    "site-ecommerce": false,
  });

  const [extraPages, setExtraPages] = useState(0);
  const [extraLanguages, setExtraLanguages] = useState(0);

  const adjustMonthly = (id: string, delta: number, maxQty: number) => {
    setMonthlyQty((prev) => {
      const next = Math.max(0, Math.min(maxQty, (prev[id] ?? 0) + delta));
      return { ...prev, [id]: next };
    });
  };

  const toggleOneTime = (id: string) => {
    setSelectedOneTime((prev) => {
      const nextVal = !prev[id];
      if (id === "site-vitrine" && !nextVal) {
        setExtraPages(0);
        setExtraLanguages(0);
      }
      return { ...prev, [id]: nextVal };
    });
  };

  const resetAll = () => {
    setMonthlyQty({
      "reel-montage": 0,
      carrousel: 0,
      "maquette-rs": 0,
      "voix-off": 0,
    });
    setSelectedOneTime({
      "gmb-cert": false,
      "site-vitrine": false,
      "site-ecommerce": false,
    });
    setExtraPages(0);
    setExtraLanguages(0);
  };

  const { monthlyTotal, oneTimeTotal, summaryLines, whatsappMessage } =
    useMemo(() => {
      let mTotal = 0;
      let oTotal = 0;
      const lines: string[] = [];

      for (const item of CUSTOM_MONTHLY_UNITS) {
        const qty = monthlyQty[item.id] ?? 0;
        if (qty > 0) {
          const linePrice = qty * item.unitPrice;
          mTotal += linePrice;
          lines.push(
            `• ${qty}x ${item.label} (${formatDZD(item.unitPrice)}) = ${formatDZD(
              linePrice
            )} / mois`
          );
        }
      }

      for (const opt of CUSTOM_ONE_TIME_OPTIONS) {
        if (!selectedOneTime[opt.id]) continue;
        oTotal += opt.price;
        lines.push(`• ${opt.label} = ${formatDZD(opt.price)} (ponctuel)`);

        if (opt.id === "site-vitrine") {
          if (extraPages > 0 && opt.extraPagePrice) {
            const pCost = extraPages * opt.extraPagePrice;
            oTotal += pCost;
            lines.push(
              `  + ${extraPages} page(s) supp. = ${formatDZD(pCost)}`
            );
          }
          if (extraLanguages > 0 && opt.extraLanguagePrice) {
            const lCost = extraLanguages * opt.extraLanguagePrice;
            oTotal += lCost;
            lines.push(
              `  + ${extraLanguages} langue(s) supp. = ${formatDZD(lCost)}`
            );
          }
        }
      }

      const msgParts = [
        `Bonjour ${AGENCY_CONFIG.brandName}, voici ma sélection Sur-Mesure :`,
        "",
        ...(lines.length > 0
          ? lines
          : ["(Aucune prestation sélectionnée pour le moment)"]),
        "",
        `Total Mensuel : ${formatDZD(mTotal)} / mois`,
        `Prestations Ponctuelles : ${formatDZD(oTotal)}`,
        "",
        "Merci de me recontacter pour finaliser ce devis.",
      ];

      return {
        monthlyTotal: mTotal,
        oneTimeTotal: oTotal,
        summaryLines: lines,
        whatsappMessage: msgParts.join("\n"),
      };
    }, [monthlyQty, selectedOneTime, extraPages, extraLanguages]);

  const hasSelection = monthlyTotal > 0 || oneTimeTotal > 0;
  const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

  return (
    <section
      id="sur-mesure"
      className="relative py-16 sm:py-24 border-t border-[var(--border-subtle)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-cyan)]">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Configurateur Temps Réel</span>
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Composez Votre{" "}
              <span className="vectora-gradient-text">Offre Sur-Mesure</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-[var(--text-secondary)]">
              Ajustez vos volumes mensuels et ajoutez vos prestations web ou
              Google My Business à la carte. Exportez instantanément votre devis
              chiffré sur WhatsApp.
            </p>
          </div>

          <button
            type="button"
            onClick={resetAll}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remettre à zéro</span>
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Controls */}
          <div className="space-y-8 lg:col-span-7">
            {/* Monthly Content Creation */}
            <div className="glass-card rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--text-primary)]">
                    1. Contenu Mensuel (À l&apos;unité)
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Tarifs unitaires transparents pour votre rythme de
                    publication
                  </p>
                </div>
                <span className="rounded-lg bg-[#0340F3]/10 px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs font-bold text-[#0340F3]">
                  Récurrent / mois
                </span>
              </div>

              <div className="mt-4 divide-y divide-[var(--border-subtle)]">
                {CUSTOM_MONTHLY_UNITS.map((unit) => {
                  const qty = monthlyQty[unit.id] ?? 0;
                  return (
                    <div
                      key={unit.id}
                      className="flex flex-col gap-3 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="max-w-md">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[var(--text-primary)]">
                            {unit.label}
                          </span>
                          <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-cyan)]">
                            {formatDZD(unit.unitPrice)} / unité
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {unit.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => adjustMonthly(unit.id, -1, unit.maxQty)}
                          disabled={qty === 0}
                          aria-label={`Diminuer ${unit.label}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <span
                          aria-live="polite"
                          className="w-10 text-center font-[family-name:var(--font-mono)] text-base font-bold text-[var(--text-primary)]"
                        >
                          {qty}
                        </span>

                        <button
                          type="button"
                          onClick={() => adjustMonthly(unit.id, 1, unit.maxQty)}
                          disabled={qty >= unit.maxQty}
                          aria-label={`Augmenter ${unit.label}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* One-Time Digital Assets */}
            <div className="glass-card rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--text-primary)]">
                    2. Prestations Ponctuelles (Web &amp; Google)
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Investissement unique pour bâtir votre infrastructure
                    digitale
                  </p>
                </div>
                <span className="rounded-lg bg-[#8805FF]/12 px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs font-bold text-[#8805FF]">
                  Forfait unique
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {CUSTOM_ONE_TIME_OPTIONS.map((opt) => {
                  const checked = Boolean(selectedOneTime[opt.id]);
                  return (
                    <div
                      key={opt.id}
                      className={`rounded-2xl border p-4 transition ${
                        checked
                          ? "border-[#0340F3]/50 bg-[#0340F3]/8"
                          : "border-[var(--border-subtle)] bg-[var(--surface-muted)]"
                      }`}
                    >
                      <label className="flex cursor-pointer items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                              checked
                                ? "vectora-gradient-bg border-transparent text-white"
                                : "border-[var(--border-subtle)] bg-[var(--bg-primary)]/40"
                            }`}
                          >
                            {checked && (
                              <Check className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOneTime(opt.id)}
                            className="sr-only"
                          />
                          <div>
                            <p className="text-sm font-bold text-[var(--text-primary)]">
                              {opt.label}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                              {opt.description}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 font-[family-name:var(--font-mono)] text-sm font-bold text-[var(--accent-cyan)]">
                          {formatDZD(opt.price)}
                        </span>
                      </label>

                      {/* Sub-options for Site Web Vitrine */}
                      {opt.id === "site-vitrine" && checked && (
                        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
                          <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/40 px-3 py-2.5">
                            <div>
                              <p className="text-xs font-semibold text-[var(--text-primary)]">
                                Pages supplémentaires
                              </p>
                              <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-cyan)]">
                                +{formatDZD(opt.extraPagePrice ?? 10000)} / page
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setExtraPages((p) => Math.max(0, p - 1))
                                }
                                aria-label="Retirer une page supplémentaire"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="w-6 text-center font-[family-name:var(--font-mono)] text-sm font-bold">
                                {extraPages}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setExtraPages((p) => Math.min(12, p + 1))
                                }
                                aria-label="Ajouter une page supplémentaire"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/40 px-3 py-2.5">
                            <div>
                              <p className="text-xs font-semibold text-[var(--text-primary)]">
                                Langues supp. (AR / EN)
                              </p>
                              <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--accent-cyan)]">
                                +{formatDZD(opt.extraLanguagePrice ?? 10000)} /
                                langue
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setExtraLanguages((l) => Math.max(0, l - 1))
                                }
                                aria-label="Retirer une langue supplémentaire"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="w-6 text-center font-[family-name:var(--font-mono)] text-sm font-bold">
                                {extraLanguages}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setExtraLanguages((l) => Math.min(4, l + 1))
                                }
                                aria-label="Ajouter une langue supplémentaire"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Quote Summary */}
          <aside className="glass-card sticky top-24 rounded-3xl border border-[var(--border-strong)] p-6 sm:p-7 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Estimation Instantanée</span>
                </span>
                <h3 className="mt-1 font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--text-primary)]">
                  Votre Récapitulatif Chiffré
                </h3>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {summaryLines.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--border-subtle)] p-4 text-center text-xs text-[var(--text-secondary)]">
                  Sélectionnez au moins un service à gauche pour calculer votre
                  devis personnalisé.
                </p>
              ) : (
                summaryLines.map((line) => (
                  <p
                    key={line}
                    className="rounded-xl bg-[var(--surface-muted)] px-3.5 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--text-primary)]"
                  >
                    {line}
                  </p>
                ))
              )}
            </div>

            <div className="mt-6 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/55 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--text-secondary)]">
                  Total Mensuel
                </span>
                <span className="font-[family-name:var(--font-mono)] text-2xl font-bold vectora-gradient-text">
                  {formatDZD(monthlyTotal)}
                  <span className="text-xs font-normal text-[var(--text-secondary)]">
                    {" "}
                    / mois
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <span className="text-sm text-[var(--text-secondary)]">
                  Prestations Ponctuelles
                </span>
                <span className="font-[family-name:var(--font-mono)] text-lg font-bold text-[var(--text-primary)]">
                  {formatDZD(oneTimeTotal)}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <a
                href={hasSelection ? whatsappUrl : "#sur-mesure"}
                target={hasSelection ? "_blank" : undefined}
                rel={hasSelection ? "noopener noreferrer" : undefined}
                aria-disabled={!hasSelection}
                className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition ${
                  hasSelection
                    ? "vectora-gradient-bg text-white shadow-xl shadow-[#0340F3]/25 hover:opacity-95"
                    : "cursor-not-allowed bg-[var(--surface-muted)] text-[var(--text-muted)]"
                }`}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Envoyer cette sélection sur WhatsApp</span>
              </a>

              <button
                type="button"
                disabled={!hasSelection}
                onClick={() =>
                  onAttachToContact?.(
                    `Devis Sur-Mesure (${formatDZD(
                      monthlyTotal
                    )}/mois + ${formatDZD(oneTimeTotal)} ponctuel) :\n${summaryLines.join(
                      "\n"
                    )}`
                  )
                }
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Send className="h-3.5 w-3.5 text-[#0BD7F5]" aria-hidden="true" />
                <span>Pré-remplir le formulaire de RDV</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
