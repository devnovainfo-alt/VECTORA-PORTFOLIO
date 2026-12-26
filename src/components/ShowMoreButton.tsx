"use client";

import { ChevronDown } from "lucide-react";

interface ShowMoreButtonProps {
  visibleCount: number;
  totalCount: number;
  itemLabel: string;
  controlsId: string;
  onShowMore: () => void;
}

export function ShowMoreButton({
  visibleCount,
  totalCount,
  itemLabel,
  controlsId,
  onShowMore,
}: ShowMoreButtonProps) {
  if (visibleCount >= totalCount) return null;

  const remaining = totalCount - visibleCount;

  return (
    <div className="mt-10 flex flex-col items-center gap-3">
      <p className="text-xs font-medium text-[var(--text-muted)]">
        {visibleCount} {itemLabel}
        {visibleCount > 1 ? "s" : ""} affichée{visibleCount > 1 ? "s" : ""} sur{" "}
        {totalCount}
      </p>
      <button
        type="button"
        onClick={onShowMore}
        aria-controls={controlsId}
        aria-expanded={false}
        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl vectora-gradient-bg px-7 py-3 text-sm font-semibold text-white shadow-xl shadow-[#0340F3]/25 transition hover:opacity-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3]"
      >
        <span>Voir plus</span>
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">
          Afficher {remaining} {itemLabel}
          {remaining > 1 ? "s" : ""} de plus
        </span>
      </button>
    </div>
  );
}
