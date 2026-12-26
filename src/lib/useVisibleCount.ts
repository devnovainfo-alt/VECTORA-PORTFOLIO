"use client";

import { useState } from "react";

export function useVisibleCount(pageSize: number, resetKey: string) {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [seenResetKey, setSeenResetKey] = useState(resetKey);

  if (resetKey !== seenResetKey) {
    setSeenResetKey(resetKey);
    setVisibleCount(pageSize);
  }

  const showMore = () => {
    setVisibleCount((current) => current + pageSize);
  };

  const showLess = () => {
    setVisibleCount(pageSize);
  };

  return { visibleCount, showMore, showLess };
}
