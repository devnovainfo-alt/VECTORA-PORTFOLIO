"use client";

import {
  ChevronDown,
  ChevronUp,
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
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  AGENCY_CONFIG,
  REEL_FORMATS,
  type ReelFormat,
  type ReelItem,
} from "@/data/portfolio";
import { useModalDialog } from "@/lib/useModalDialog";
import {
  getDriveThumbnail,
  getYouTubeId,
  saveReelRatio,
  useReelAspectRatio,
} from "@/lib/useReelAspectRatio";
import { useVisibleCount } from "@/lib/useVisibleCount";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { ReelIframe } from "./ReelIframe";
import { ShowMoreButton } from "./ShowMoreButton";

const REELS_PAGE_SIZE = 4;

function getEmbedUrl(reel: ReelItem): string | null {
  if (reel.videoType === "youtube") {
    const id = getYouTubeId(reel.videoUrl);
    if (id) {
      return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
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

function ReelCard({
  reel,
  onOpen,
}: {
  reel: ReelItem;
  onOpen: (reel: ReelItem) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [failedPosters, setFailedPosters] = useState<string[]>([]);
  const posterRef = useRef<HTMLImageElement>(null);
  const ratio = useReelAspectRatio(reel, visible);
  const isLandscape = ratio > 1.1;

  useEffect(() => {
    const element = cardRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const posterSrc =
    [reel.poster, getDriveThumbnail(reel)].find(
      (src): src is string => Boolean(src) && !failedPosters.includes(src as string)
    ) ?? "";

  useEffect(() => {
    const img = posterRef.current;
    // Handle covers that failed before hydration.
    if (img && img.complete && img.naturalWidth === 0 && posterSrc) {
      setFailedPosters((prev) =>
        prev.includes(posterSrc) ? prev : [...prev, posterSrc]
      );
    }
  }, [posterSrc]);

  const markPosterFailed = (src: string) => {
    setFailedPosters((prev) => (prev.includes(src) ? prev : [...prev, src]));
  };

  return (
    <article
      ref={cardRef}
      className={`glass-card group flex flex-col overflow-hidden rounded-3xl transition duration-200 hover:-translate-y-1 hover:border-[var(--border-strong)] ${
        isLandscape ? "sm:col-span-2" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(reel)}
        aria-label={`Lire la vidéo ${reel.title}`}
        className="relative w-full overflow-hidden bg-[#050811] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0BD7F5]"
      >
        <div className="relative w-full" style={{ aspectRatio: ratio }}>
          {posterSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={posterSrc}
              ref={posterRef}
              src={posterSrc}
              alt={reel.title}
              loading="lazy"
              onError={() => markPosterFailed(posterSrc)}
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : reel.videoType === "local" && reel.videoUrl && visible ? (
            <video
              src={reel.videoUrl}
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : null}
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
}

interface ReelsShowcaseProps {
  items: ReelItem[];
  onRequestSimilarVideo?: (summary: string) => void;
}

export function ReelsShowcase({ items, onRequestSimilarVideo }: ReelsShowcaseProps) {
  const [selectedFormat, setSelectedFormat] = useState<ReelFormat>("Tous");
  const [activeReel, setActiveReel] = useState<ReelItem | null>(null);
  const [videoMissing, setVideoMissing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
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
    setShowDetails(false);
  }, []);

  const dialogRef = useModalDialog(Boolean(activeReel), closePlayer);

  const openReel = (reel: ReelItem) => {
    setVideoMissing(false);
    setShowDetails(false);
    setActiveReel(reel);
  };

  const handleRequestVideo = (reel: ReelItem) => {
    const summary = `Production vidéo inspirée de : ${reel.title} (${reel.format} — ${reel.sector})`;
    closePlayer();
    onRequestSimilarVideo?.(summary);
  };

  const embedUrl = activeReel ? getEmbedUrl(activeReel) : null;
  const activeRatio = useReelAspectRatio(activeReel, Boolean(activeReel));
  const [headerHeight, setHeaderHeight] = useState(0);
  const measureHeader = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const update = () => setHeaderHeight(node.getBoundingClientRect().height);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const playerOpen = Boolean(activeReel);
  useLayoutEffect(() => {
    if (!playerOpen) return;
    const update = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [playerOpen]);

  // Show details directly below videos when there is enough room.
  // Otherwise, keep the video intact and let the viewer switch to details.
  const availableHeight = viewport.height * 0.96 - (headerHeight || 112) - 2;
  const availableWidth = Math.min(viewport.width * 0.94, 1080) - 2;
  const fittedHeight = Math.min(760, availableHeight, availableWidth / activeRatio);
  const shortLandscape = viewport.height <= 500 && viewport.width > viewport.height;
  const collapseDetails =
    viewport.width > 0 &&
    viewport.width < 768 &&
    !shortLandscape &&
    availableHeight - fittedHeight < 160;
  const detailsExpanded = collapseDetails && showDetails;

  const dialogStyle = {
    "--reel-ratio": activeRatio,
    ...(headerHeight ? { "--reel-header-height": `${headerHeight}px` } : {}),
  } as CSSProperties;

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
          {visibleReels.map((reel) => (
            <ReelCard key={reel.id} reel={reel} onOpen={openReel} />
          ))}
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
        className="reel-dialog rounded-3xl"
        data-orientation={activeRatio > 1.1 ? "landscape" : "portrait"}
        data-collapse-details={collapseDetails}
        data-show-details={detailsExpanded}
        style={dialogStyle}
      >
        {activeReel && (
          <div className="reel-dialog-content glass-card flex max-h-[90dvh] flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-secondary)]">
            <div
              ref={measureHeader}
              className="reel-dialog-header flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4"
            >
              <div className="reel-dialog-heading">
                <div className="reel-dialog-meta flex flex-wrap items-center gap-2 text-xs">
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
                className="reel-dialog-close inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0BD7F5]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="reel-player-layout flex-1 overflow-y-auto">
              {/* Player Stage */}
              <div className="reel-player-stage" inert={detailsExpanded}>
                {activeReel.videoType === "local" && !videoMissing ? (
                  <div className="reel-player-frame">
                    <video
                      key={`${activeReel.id}:${activeReel.videoUrl}`}
                      src={activeReel.videoUrl}
                      poster={activeReel.poster}
                      controls
                      playsInline
                      preload="metadata"
                      onLoadedMetadata={(event) =>
                        saveReelRatio(
                          activeReel,
                          event.currentTarget.videoWidth,
                          event.currentTarget.videoHeight
                        )
                      }
                      onResize={(event) =>
                        saveReelRatio(
                          activeReel,
                          event.currentTarget.videoWidth,
                          event.currentTarget.videoHeight
                        )
                      }
                      onError={() => setVideoMissing(true)}
                      className="block h-full w-full object-contain"
                    />
                  </div>
                ) : embedUrl ? (
                  <div className="reel-player-frame">
                    <ReelIframe
                      key={embedUrl}
                      src={embedUrl}
                      title={activeReel.title}
                      drive={activeReel.videoType === "drive"}
                    />
                  </div>
                ) : (
                  <div className="reel-player-frame reel-player-fallback relative flex flex-col items-center justify-center overflow-hidden bg-[#080E23] p-6 text-center">
                    {activeReel.poster.startsWith("data:") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activeReel.poster}
                        alt={activeReel.title}
                        className="absolute inset-0 h-full w-full object-contain opacity-35"
                      />
                    ) : (
                      <Image
                        src={activeReel.poster || "/placeholder.svg"}
                        alt={activeReel.title}
                        fill
                        unoptimized
                        sizes="340px"
                        className="object-contain opacity-35"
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
              <div id="reel-player-details" className="reel-player-details flex flex-col justify-between gap-5 p-5 sm:p-6">
                <div className="space-y-4">
                  {embedUrl && (
                    <a
                      href={activeReel.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-blue)] transition hover:underline"
                    >
                      <span>
                        {activeReel.videoType === "youtube"
                          ? "Ouvrir sur YouTube"
                          : "Ouvrir sur Google Drive"}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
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
              {collapseDetails && (
                <button
                  type="button"
                  className="reel-details-toggle"
                  aria-expanded={detailsExpanded}
                  aria-controls="reel-player-details"
                  onClick={() => setShowDetails((value) => !value)}
                >
                  {detailsExpanded ? "Revenir à la vidéo" : "Afficher les détails"}
                  {detailsExpanded ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
