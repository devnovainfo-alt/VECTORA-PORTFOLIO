"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

interface ShowMoreButtonProps {
  visibleCount: number;
  totalCount: number;
  pageSize: number;
  itemLabel: string;
  controlsId: string;
  onShowMore: () => void;
  onShowLess: () => void;
}

export function ShowMoreButton({
  visibleCount,
  totalCount,
  pageSize,
  itemLabel,
  controlsId,
  onShowMore,
  onShowLess,
}: ShowMoreButtonProps) {
  const remaining = totalCount - visibleCount;
  const canShowMore = visibleCount < totalCount;
  const canShowLess = visibleCount > pageSize;

  if (!canShowMore && !canShowLess) return null;

  const handleShowLess = () => {
    onShowLess();
    const grid = document.getElementById(controlsId);
    grid?.closest("section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="mt-10 flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <p className="text-xs font-medium text-[var(--text-muted)]">
          {visibleCount} {itemLabel}
          {visibleCount > 1 ? "s" : ""} affichée{visibleCount > 1 ? "s" : ""} sur{" "}
          {totalCount}
        </p>
        {canShowLess && (
          <button
            type="button"
            onClick={handleShowLess}
            aria-controls={controlsId}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3]"
          >
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
            <span>Voir moins</span>
          </button>
        )}
      </div>
      {canShowMore && (
        <button
          type="button"
          onClick={onShowMore}
          aria-controls={controlsId}
          aria-expanded={canShowLess}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl vectora-gradient-bg px-7 py-3 text-sm font-semibold text-white shadow-xl shadow-[#0340F3]/25 transition hover:opacity-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3]"
        >
          <span>Voir plus</span>
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">
            Afficher {remaining} {itemLabel}
            {remaining > 1 ? "s" : ""} de plus
          </span>
        </button>
      )}
    </div>
  );
}
