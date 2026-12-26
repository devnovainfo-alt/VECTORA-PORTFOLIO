"use client";

import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AGENCY_CONFIG,
  PORTFOLIO_SECTORS,
  type PortfolioItem,
  type PortfolioSector,
} from "@/data/portfolio";
import { useModalDialog } from "@/lib/useModalDialog";
import { useVisibleCount } from "@/lib/useVisibleCount";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { ShowMoreButton } from "./ShowMoreButton";

const PORTFOLIO_PAGE_SIZE = 6;

function MaquetteImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  return (
    // Native img keeps each maquette at its intrinsic aspect ratio.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src || "/placeholder.svg"} alt={alt} className={className} />
  );
}

interface PortfolioShowcaseProps {
  items: PortfolioItem[];
  onRequestSimilarProject?: (projectSummary: string) => void;
}

export function PortfolioShowcase({
  items,
  onRequestSimilarProject,
}: PortfolioShowcaseProps) {
  const [selectedSector, setSelectedSector] = useState<PortfolioSector>("Tous");
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const { visibleCount, showMore, showLess } = useVisibleCount(
    PORTFOLIO_PAGE_SIZE,
    selectedSector
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      return selectedSector === "Tous" || item.sector === selectedSector;
    });
  }, [items, selectedSector]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const displayedCount = visibleItems.length;

  const closeModal = useCallback(() => {
    setActiveItem(null);
    setSlideIndex(0);
  }, []);

  const dialogRef = useModalDialog(Boolean(activeItem), closeModal);

  const openProject = (item: PortfolioItem) => {
    setActiveItem(item);
    setSlideIndex(0);
  };

  const totalSlides = activeItem?.slides.length ?? 0;

  const goPrevSlide = useCallback(() => {
    if (!totalSlides) return;
    setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goNextSlide = useCallback(() => {
    if (!totalSlides) return;
    setSlideIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrevSlide();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNextSlide();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeItem, goNextSlide, goPrevSlide]);

  const activeSlide = activeItem?.slides[slideIndex] ?? activeItem?.slides[0];

  const handleRequestSimilar = (item: PortfolioItem) => {
    const summary = `Projet similaire à : ${item.title} (${item.sector})`;
    closeModal();
    if (onRequestSimilarProject) {
      onRequestSimilarProject(summary);
    }
  };

  return (
    <section
      id="realisations"
      className="relative py-16 sm:py-24 border-t border-[var(--border-subtle)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-sm:pb-20">
            <span className="inline-flex max-w-full items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-cyan)] max-sm:pr-20">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Portfolio &amp; Maquettes Interactives</span>
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--text-primary)] max-sm:pr-20 sm:text-4xl">
              <span className="sm:hidden">
                Nos Réalisations
                <span className="block">
                  &amp;{" "}
                  <span className="vectora-gradient-text">Carrousels Clients</span>
                </span>
              </span>
              <span className="hidden sm:inline">
                Nos Réalisations &amp;{" "}
                <span className="vectora-gradient-text">Carrousels Clients</span>
              </span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)] max-sm:max-w-[15.5rem] sm:text-base">
              Cliquez sur n&apos;importe quelle maquette ou carrousel pour
              l&apos;ouvrir en plein écran haute définition et parcourir chaque
              slide lors de votre démonstration.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)]">
            <span>
              {displayedCount} projet{displayedCount > 1 ? "s" : ""} affiché
              {displayedCount > 1 ? "s" : ""}
              {filteredItems.length > displayedCount
                ? ` sur ${filteredItems.length}`
                : ""}
            </span>
            {selectedSector !== "Tous" && (
              <button
                type="button"
                onClick={() => {
                  setSelectedSector("Tous");
                }}
                className="ml-2 font-semibold text-[var(--accent-cyan)] hover:underline cursor-pointer"
              >
                Réinitialiser
              </button>
            )}
          </div>
        </div>
        {/* Sector Filter */}
        <div className="mt-8 space-y-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Filtrer par secteur d&apos;activité
            </p>
            <div className="flex flex-wrap gap-2">
              {PORTFOLIO_SECTORS.map((sector) => {
                const active = selectedSector === sector;
                return (
                  <button
                    key={sector}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSector(sector)}
                    className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3] ${
                      active
                        ? "border border-[#0340F3] bg-[#0340F3]/10 text-[#0340F3]"
                        : "border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {sector}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Portfolio Grid */}
        {filteredItems.length === 0 ? (
          <div className="glass-card mt-10 rounded-3xl p-10 text-center">
            <p className="text-base font-semibold text-[var(--text-primary)]">
              Aucune réalisation ne correspond exactement à ce secteur.
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Réinitialisez le filtre pour afficher l&apos;ensemble du portfolio.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSector("Tous");
              }}
              className="mt-5 inline-flex min-h-[44px] items-center rounded-xl vectora-gradient-bg px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Tout afficher
            </button>
          </div>
        ) : (
          <>
            <div
              id="portfolio-grid"
              className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="glass-card group flex flex-col overflow-hidden rounded-3xl transition duration-200 hover:-translate-y-1 hover:border-[var(--border-strong)]"
              >
                <button
                  type="button"
                  onClick={() => openProject(item)}
                  className="group/preview relative w-full overflow-hidden bg-[#060913] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0BD7F5]"
                  aria-label={`Ouvrir l'aperçu de ${item.title}`}
                >
                  <MaquetteImage
                    src={item.slides[0]?.image ?? ""}
                    alt={item.title}
                    className="block h-auto w-full"
                  />

                  {/* Top Badges */}
                  <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#080B11]/85 px-3 py-1 text-[11px] font-semibold text-[#0BD7F5] backdrop-blur-md border border-white/10">
                      {item.sector}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#080B11]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md border border-white/10">
                      <Layers className="h-3 w-3 text-[#0BD7F5]" aria-hidden="true" />
                      {item.slides.length} slide{item.slides.length > 1 ? "s" : ""}
                    </span>
                  </div>

                  {/* Touch / coarse pointer: hint stays visible without covering the mockup */}
                  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center [@media(hover:hover)]:hidden">
                    <span className="inline-flex items-center gap-2 rounded-full vectora-gradient-bg px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-lg">
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Aperçu plein écran</span>
                    </span>
                  </div>

                  {/* Hover Preview Overlay — also shown on keyboard focus */}
                  <div className="preview-overlay pointer-events-none absolute inset-0 hidden items-center justify-center bg-[#080B11]/50 transition duration-200 [@media(hover:hover)]:flex">
                    <span className="inline-flex items-center gap-2 rounded-full vectora-gradient-bg px-4 py-2 text-xs font-semibold text-white shadow-lg">
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>Aperçu plein écran</span>
                    </span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-[var(--text-muted)]">{item.sector}</span>
                    <span className="shrink-0 rounded-md bg-[#0340F3]/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[#0340F3]">
                      {item.resultBadge}
                    </span>
                  </div>

                  <h3 className="mt-2 font-[family-name:var(--font-heading)] text-lg font-bold leading-snug text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                    {item.client}
                  </p>
                  <p className="mt-3 line-clamp-2 text-sm text-[var(--text-secondary)]">
                    {item.objective}
                  </p>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => openProject(item)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[var(--accent-cyan)] hover:underline cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Voir la maquette ({item.slides.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRequestSimilar(item)}
                      className="inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] cursor-pointer"
                    >
                      Projet similaire
                    </button>
                  </div>
                </div>
              </article>
            ))}
            </div>
            <ShowMoreButton
              visibleCount={visibleItems.length}
              totalCount={filteredItems.length}
              pageSize={PORTFOLIO_PAGE_SIZE}
              itemLabel="réalisation"
              controlsId="portfolio-grid"
              onShowMore={showMore}
              onShowLess={showLess}
            />
          </>
        )}
      </div>

      {/* Lightbox Modal (<dialog>) */}
      <dialog
        ref={dialogRef}
        {...({ closedby: "any" } as Record<string, string>)}
        aria-labelledby="lightbox-title"
        className="w-full max-w-5xl rounded-3xl lg:w-fit"
      >
        {activeItem && activeSlide && (
          <div className="glass-card flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] lg:w-fit">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-[#0BD7F5]/15 px-2.5 py-0.5 font-semibold text-[var(--accent-cyan)]">
                    {activeItem.sector}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {activeItem.category}
                  </span>
                </div>
                <h1
                  id="lightbox-title"
                  className="mt-1 font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--text-primary)] sm:text-xl"
                >
                  {activeItem.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Fermer l'aperçu"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0BD7F5]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row">
              {/* Slide Viewer */}
              <div className="relative flex w-full min-w-0 flex-col items-center bg-[var(--bg-secondary)] px-0 py-3 lg:w-auto lg:px-4 lg:py-4">
                <div className="flex w-full max-w-full flex-col items-center lg:w-auto">
                  <div className="relative flex w-full max-w-full justify-center overflow-hidden lg:w-auto lg:rounded-2xl">
                    <MaquetteImage
                      src={activeSlide.image}
                      alt={`${activeItem.title} - ${activeSlide.title}`}
                      className="block h-auto max-h-[min(68dvh,700px)] w-auto max-w-full"
                    />

                    {totalSlides > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={goPrevSlide}
                          aria-label="Slide précédente"
                          className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#080B11]/80 text-white border border-white/15 backdrop-blur-md transition hover:bg-[#0075FF] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0BD7F5]"
                        >
                          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={goNextSlide}
                          aria-label="Slide suivante"
                          className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#080B11]/80 text-white border border-white/15 backdrop-blur-md transition hover:bg-[#0075FF] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0BD7F5]"
                        >
                          <ChevronRight className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Slide Caption & Thumbnails */}
                  <div className="mt-3 flex w-full flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between lg:px-0">
                    <div>
                      <p className="text-sm font-bold text-[var(--text-primary)]">
                        {activeSlide.title}{" "}
                        <span className="ml-2 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-cyan)]">
                          ({slideIndex + 1}/{totalSlides})
                        </span>
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{activeSlide.caption}</p>
                    </div>

                    {totalSlides > 1 && (
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {activeItem.slides.map((slide, idx) => (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={() => setSlideIndex(idx)}
                            aria-label={`Afficher slide ${idx + 1}: ${slide.title}`}
                            className={`relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 bg-[#080E23] transition cursor-pointer ${
                              idx === slideIndex
                                ? "border-[#0BD7F5] opacity-100"
                                : "border-[var(--border-subtle)] opacity-70 hover:opacity-100"
                            }`}
                          >
                            <MaquetteImage
                              src={slide.image}
                              alt=""
                              className="max-h-full max-w-full object-contain"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Project Details Sidebar */}
              <div className="flex w-full flex-col justify-between gap-5 p-5 sm:p-6 lg:w-[22rem] lg:shrink-0 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)]">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Client
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                      {activeItem.client}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Objectif du projet
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {activeItem.objective}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Résultat clé
                    </p>
                    <p className="mt-1 inline-block rounded-lg bg-[#0BD7F5]/15 px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-bold text-[var(--accent-cyan)]">
                      {activeItem.resultBadge}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Livrables inclus
                    </p>
                    <ul className="mt-2 space-y-2">
                      {activeItem.deliverables.map((del) => (
                        <li
                          key={del}
                          className="flex items-start gap-2 text-xs text-[var(--text-primary)]"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#0BD7F5]"
                            aria-hidden="true"
                          />
                          <span>{del}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleRequestSimilar(activeItem)}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl vectora-gradient-bg px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0075FF]/25 transition hover:opacity-95 cursor-pointer"
                  >
                    <span>Demander un projet similaire</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Bonjour ${AGENCY_CONFIG.brandName}, j'ai beaucoup aimé la réalisation "${activeItem.title}" (${activeItem.sector}) et j'aimerais un projet similaire.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
                  >
                    <MessageCircle
                      className="h-4 w-4 text-[#0BD7F5]"
                      aria-hidden="true"
                    />
                    <span>Discuter sur WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
