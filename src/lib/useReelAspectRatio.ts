"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { ReelItem } from "@/data/portfolio";

const ratios = new Map<string, number>();
const pending = new Map<string, Promise<number | null>>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getYouTubeId(url: string): string | null {
  return (
    url.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
    )?.[1] ?? null
  );
}

export function getDriveThumbnail(reel: ReelItem): string | null {
  if (reel.videoType !== "drive") return null;
  const id = reel.videoUrl.match(/\/file\/d\/([A-Za-z0-9_-]+)/)?.[1];
  // Drive generates thumbnails that preserve the video's aspect ratio.
  return id
    ? `https://drive.google.com/thumbnail?id=${id}&sz=w1000`
    : null;
}

function ratioKey(reel: ReelItem): string {
  return JSON.stringify([reel.videoType, reel.videoUrl, reel.poster]);
}

function validRatio(width: number, height: number): number | null {
  return width > 0 && height > 0 && Number.isFinite(width / height)
    ? width / height
    : null;
}

export function saveReelRatio(
  reel: ReelItem,
  width: number,
  height: number
): void {
  const ratio = validRatio(width, height);
  if (!ratio) return;
  const key = ratioKey(reel);
  if (ratios.get(key) === ratio) return;
  ratios.set(key, ratio);
  listeners.forEach((listener) => listener());
}

function imageRatio(src: string): Promise<number | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new window.Image();
    const finish = (ratio: number | null) => {
      window.clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(ratio);
    };
    const timer = window.setTimeout(() => finish(null), 10000);
    img.onload = () => finish(validRatio(img.naturalWidth, img.naturalHeight));
    img.onerror = () => finish(null);
    img.src = src;
  });
}

function videoRatio(src: string): Promise<number | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const finish = (ratio: number | null) => {
      window.clearTimeout(timer);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute("src");
      video.load();
      resolve(ratio);
    };
    const timer = window.setTimeout(() => finish(null), 15000);
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.onloadedmetadata = () =>
      finish(validRatio(video.videoWidth, video.videoHeight));
    video.onerror = () => finish(null);
    video.src = src;
  });
}

async function detectRatio(reel: ReelItem): Promise<number | null> {
  let ratio: number | null = null;

  if (reel.videoType === "local") {
    ratio = await videoRatio(reel.videoUrl);
  } else if (reel.videoType === "drive") {
    const thumbnail = getDriveThumbnail(reel);
    if (thumbnail) ratio = await imageRatio(thumbnail);
  } else if (reel.videoType === "youtube") {
    const id = getYouTubeId(reel.videoUrl);
    // Original-aspect-ratio thumbnail; standard YouTube thumbnails are letterboxed.
    if (id) ratio = await imageRatio(`https://i.ytimg.com/vi/${id}/oar2.jpg`);
  }

  if (ratio) return ratio;

  // Embedded players do not expose their video metadata to the parent page.
  const poster = reel.poster || "";
  if (
    poster &&
    !poster.startsWith("/reels/posters/") &&
    poster !== "/placeholder.svg"
  ) {
    return imageRatio(poster);
  }
  return null;
}

export function useReelAspectRatio(
  reel: ReelItem | null,
  enabled = true
): number {
  const key = reel ? ratioKey(reel) : "";
  const detected = useSyncExternalStore(
    subscribe,
    () => ratios.get(key) ?? null,
    () => null
  );

  const videoType = reel?.videoType;
  const videoUrl = reel?.videoUrl;
  const poster = reel?.poster;

  useEffect(() => {
    if (!enabled || !reel || ratios.has(key)) return;
    let request = pending.get(key);
    if (!request) {
      request = detectRatio(reel)
        .then((ratio) => {
          // The playing video may already have reported its dimensions.
          if (ratio && !ratios.has(key)) {
            ratios.set(key, ratio);
            listeners.forEach((listener) => listener());
          }
          return ratio;
        })
        .finally(() => {
          pending.delete(key);
        });
      pending.set(key, request);
    }
    // Content refreshes recreate reel objects; only media changes require a new probe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, key, videoType, videoUrl, poster]);

  if (detected) return detected;
  if (!reel) return 16 / 9;
  if (reel.videoType === "youtube" && reel.videoUrl.includes("/shorts/")) {
    return 9 / 16;
  }
  return reel.format === "Reels 9:16" ? 9 / 16 : 16 / 9;
}
