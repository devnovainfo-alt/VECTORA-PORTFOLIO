"use client";

import {
  Clapperboard,
  Clock,
  ExternalLink,
  Film,
  MessageCircle,
  Play,
  TrendingUp,
  Video,
  X,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import {
  AGENCY_CONFIG,
  REEL_FORMATS,
  type ReelFormat,
  type ReelItem,
} from "@/data/portfolio";
import { useModalDialog } from "@/lib/useModalDialog";
import { useVisibleCount } from "@/lib/useVisibleCount";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { ShowMoreButton } from "./ShowMoreButton";

const REELS_PAGE_SIZE = 4;

function getEmbedUrl(reel: ReelItem): string | null {
  if (reel.videoType === "youtube") {
    const match = reel.videoUrl.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
    );
    if (match?.[1]) {
      return `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0`;
    }
  }
  if (reel.videoType === "drive") {
    // File links embed via /preview; folder links open externally (no reliable iframe).
    const fileMatch = reel.videoUrl.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
    if (fileMatch?.[1]) {
      return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
    }
    return null;
  }
  return null;
}

function isDriveFolderUrl(url: string): boolean {
  return /drive\.google\.com\/drive\/folders\//.test(url);
}

interface ReelsShowcaseProps {
  items: ReelItem[];
  onRequestSimilarVideo?: (summary: string) => void;
}

export function ReelsShowcase({ items, onRequestSimilarVideo }: ReelsShowcaseProps) {
  const [selectedFormat, setSelectedFormat] = useState<ReelFormat>("Tous");
  const [activeReel, setActiveReel] = useState<ReelItem | null>(null);
  const [videoMissing, setVideoMissing] = useState(false);
  const { visibleCount, showMore, showLess } = useVisibleCount(
    REELS_PAGE_SIZE,
    selectedFormat
  );

  const filteredReels = useMemo(() => {
    if (selectedFormat === "Tous") return items;
    return items.filter((item) => item.format === selectedFormat);
  }, [items, selectedFormat]);

  const visibleReels = filteredReels.slice(0, visibleCount);

  const closePlayer = useCallback(() => {
    setActiveReel(null);
    setVideoMissing(false);
  }, []);

  const dialogRef = useModalDialog(Boolean(activeReel), closePlayer);

  const openReel = (reel: ReelItem) => {
    setVideoMissing(false);
    setActiveReel(reel);
  };

  const handleRequestVideo = (reel: ReelItem) => {
    const summary = `Production vidéo inspirée de : ${reel.title} (${reel.format} — ${reel.sector})`;
    closePlayer();
    onRequestSimilarVideo?.(summary);
  };

  const embedUrl = activeReel ? getEmbedUrl(activeReel) : null;

  return (
    <section
      id="reels"
      className="relative py-16 sm:py-24 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-cyan)]">
              <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Studio Vidéo &amp; Productions Cinéma</span>
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Reels 9:16,{" "}
              <span className="vectora-gradient-text">
                Vidéos Pro &amp; Drone 4K
              </span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-[var(--text-secondary)]">
              Des vidéos pensées pour capter l&apos;attention dès les 3
              premières secondes sur Instagram, TikTok, YouTube et vos écrans
              d&apos;entreprise.
            </p>
          </div>

          {/* Format Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {REEL_FORMATS.map((format) => {
              const active = selectedFormat === format;
              return (
                <button
                  key={format}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedFormat(format)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3] ${
                    active
                      ? "vectora-gradient-bg text-white shadow-lg shadow-[#0340F3]/25"
                      : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {format}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reels & Videos Grid */}
        <div
          id="reels-grid"
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visibleReels.map((reel) => {
            const isVertical = reel.format === "Reels 9:16";
            return (
              <article
                key={reel.id}
                className={`glass-card group flex flex-col overflow-hidden rounded-3xl transition duration-200 hover:-translate-y-1 hover:border-[var(--border-strong)] ${
                  !isVertical ? "sm:col-span-2" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => openReel(reel)}
                  aria-label={`Lire la vidéo ${reel.title}`}
                  className="relative w-full overflow-hidden bg-[#050811] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0BD7F5]"
                >
                  <div
                    className={`relative w-full ${
                      isVertical ? "aspect-[9/16]" : "aspect-video"
                    }`}
                  >
                    {reel.poster.startsWith("data:") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={reel.poster}
                        alt={reel.title}
                        className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <Image
                        src={reel.poster || "/placeholder.svg"}
                        alt={reel.title}
                        fill
                        unoptimized
                        sizes={
                          isVertical
                            ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            : "(max-width: 640px) 100vw, 50vw"
                        }
                        className="object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>

                  {/* Top Metadata Pills */}
                  <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#080B11]/85 px-2.5 py-1 text-[11px] font-semibold text-[#0BD7F5] backdrop-blur-md border border-white/10">
                      {reel.sector}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#080B11]/85 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] font-semibold text-white backdrop-blur-md border border-white/10">
                      <Clock className="h-3 w-3 text-[#0BD7F5]" aria-hidden="true" />
                      {reel.duration}
                    </span>
                  </div>

                  {/* Center Play Button */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/40">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-full vectora-gradient-bg text-white shadow-xl shadow-[#0340F3]/40 transition duration-200 group-hover:scale-110">
                      <Play
                        className="ml-0.5 h-6 w-6 fill-current"
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  {/* Bottom Views & Result Badge */}
                  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full vectora-gradient-bg px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] font-bold text-white shadow-md">
                      <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      {reel.viewsBadge}
                    </span>
                    <span className="rounded-full bg-[#080B11]/85 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-md border border-white/10">
                      {reel.resultMetric}
                    </span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <span>{reel.format}</span>
                    <span>{reel.client}</span>
                  </div>
                  <h3 className="mt-1.5 font-[family-name:var(--font-heading)] text-base font-bold leading-snug text-[var(--text-primary)]">
                    {reel.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {reel.objective}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
        <ShowMoreButton
          visibleCount={visibleReels.length}
          totalCount={filteredReels.length}
          pageSize={REELS_PAGE_SIZE}
          itemLabel="vidéo"
          controlsId="reels-grid"
          onShowMore={showMore}
          onShowLess={showLess}
        />
      </div>

      {/* Native Video Modal Player (<dialog>) */}
      <dialog
        ref={dialogRef}
        {...({ closedby: "any" } as Record<string, string>)}
        aria-labelledby="reel-modal-title"
        className="w-full max-w-4xl rounded-3xl"
      >
        {activeReel && (
          <div className="glass-card flex max-h-[90dvh] flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-secondary)]">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-[#0BD7F5]/15 px-2.5 py-0.5 font-semibold text-[var(--accent-cyan)]">
                    {activeReel.format}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[var(--text-secondary)]">
                    {activeReel.viewsBadge} • {activeReel.duration}
                  </span>
                </div>
                <h1
                  id="reel-modal-title"
                  className="mt-1 font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--text-primary)]"
                >
                  {activeReel.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={closePlayer}
                aria-label="Fermer le lecteur vidéo"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0BD7F5]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid flex-1 overflow-y-auto md:grid-cols-12">
              {/* Player Stage */}
              <div className="flex items-center justify-center bg-[#04060D] p-4 sm:p-6 md:col-span-7">
                {activeReel.videoType === "local" && !videoMissing ? (
                  <div
                    className={`w-full overflow-hidden rounded-2xl border border-white/15 bg-black ${
                      activeReel.format === "Reels 9:16"
                        ? "max-w-[320px] aspect-[9/16]"
                        : "aspect-video"
                    }`}
                  >
                    <video
                      key={activeReel.id}
                      src={activeReel.videoUrl}
                      poster={activeReel.poster}
                      controls
                      playsInline
                      preload="metadata"
                      onError={() => setVideoMissing(true)}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : embedUrl ? (
                  <div className="flex w-full flex-col items-center gap-3">
                    <div
                      className={`w-full overflow-hidden rounded-2xl border border-white/15 bg-black ${
                        activeReel.format === "Reels 9:16"
                          ? "max-w-[340px] aspect-[9/16]"
                          : "aspect-video"
                      }`}
                    >
                      <iframe
                        src={embedUrl}
                        title={activeReel.title}
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                    {(activeReel.videoType === "drive" ||
                      activeReel.videoType === "youtube") && (
                      <a
                        href={activeReel.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#0BD7F5] transition hover:text-white"
                      >
                        <span>
                          {activeReel.videoType === "youtube"
                            ? "Ouvrir sur YouTube"
                            : "Ouvrir sur Google Drive"}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ) : (
                  <div
                    className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#080E23] p-6 text-center ${
                      activeReel.format === "Reels 9:16"
                        ? "max-w-[320px] aspect-[9/16]"
                        : "aspect-video"
                    }`}
                  >
                    {activeReel.poster.startsWith("data:") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activeReel.poster}
                        alt={activeReel.title}
                        className="absolute inset-0 h-full w-full object-cover opacity-35"
                      />
                    ) : (
                      <Image
                        src={activeReel.poster || "/placeholder.svg"}
                        alt={activeReel.title}
                        fill
                        unoptimized
                        sizes="340px"
                        className="object-cover opacity-35"
                      />
                    )}
                    <div className="relative z-10 flex flex-col items-center">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl vectora-gradient-bg text-white shadow-lg">
                        <Film className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <p className="mt-3 text-sm font-bold text-white">
                        {activeReel.videoType === "drive"
                          ? "Vidéo disponible sur Google Drive"
                          : "Aperçu prêt pour votre fichier vidéo"}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        {activeReel.videoType === "instagram" ? (
                          "Ouvrez ce Reel directement sur Instagram ou remplacez-le par un .mp4 local."
                        ) : activeReel.videoType === "drive" ? (
                          isDriveFolderUrl(activeReel.videoUrl)
                            ? "Ce projet est partagé via un dossier Drive — ouvrez-le pour visionner les fichiers."
                            : "Ouvrez le fichier sur Google Drive pour le visionner."
                        ) : (
                          <>
                            Déposez{" "}
                            <code className="rounded bg-black/50 px-1.5 py-0.5 text-[#0BD7F5]">
                              public{activeReel.videoUrl}
                            </code>{" "}
                            pour lancer la lecture MP4 instantanée ici.
                          </>
                        )}
                      </p>
                      {(activeReel.videoType === "instagram" ||
                        activeReel.videoType === "drive") && (
                        <a
                          href={activeReel.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-2 rounded-xl vectora-gradient-bg px-4 py-2 text-xs font-semibold text-white"
                        >
                          <span>
                            {activeReel.videoType === "instagram"
                              ? "Voir sur Instagram"
                              : "Ouvrir sur Google Drive"}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Production Details */}
              <div className="flex flex-col justify-between gap-5 p-5 sm:p-6 md:col-span-5 border-t md:border-t-0 md:border-l border-[var(--border-subtle)]">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Client &amp; Secteur
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                      {activeReel.client} • {activeReel.sector}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Objectif &amp; Direction Créative
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {activeReel.objective}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-3">
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Portée obtenue
                      </p>
                      <p className="mt-0.5 font-[family-name:var(--font-mono)] text-sm font-bold text-[var(--accent-cyan)]">
                        {activeReel.viewsBadge}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-3">
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Impact business
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
                        {activeReel.resultMetric}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Matériel &amp; Setup
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <Video
                        className="h-4 w-4 shrink-0 text-[#0BD7F5]"
                        aria-hidden="true"
                      />
                      <span>{activeReel.equipment}</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleRequestVideo(activeReel)}
                    className="flex min-h-[46px] w-full items-center justify-center rounded-xl vectora-gradient-bg px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0075FF]/25 transition hover:opacity-95 cursor-pointer"
                  >
                    Commander une vidéo similaire
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Bonjour ${AGENCY_CONFIG.brandName}, je souhaite produire un format "${activeReel.format}" similaire à "${activeReel.title}".`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
                  >
                    <MessageCircle
                      className="h-4 w-4 text-[#0BD7F5]"
                      aria-hidden="true"
                    />
                    <span>Planifier un tournage sur WhatsApp</span>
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
