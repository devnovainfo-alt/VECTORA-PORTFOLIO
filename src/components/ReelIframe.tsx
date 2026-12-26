"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

// Google Drive's embedded player has a minimum internal size of 320 × 300.
// Render smaller embeds at that minimum and scale them down uniformly.
export function ReelIframe({
  src,
  title,
  drive,
}: {
  src: string;
  title: string;
  drive: boolean;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [style, setStyle] = useState<CSSProperties>();

  useLayoutEffect(() => {
    const frame = ref.current?.parentElement;
    if (!frame || !drive) return;

    const update = () => {
      const { width, height } = frame.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.min(1, width / 320, height / 300);
      if (scale >= 1) {
        setStyle(undefined);
        return;
      }
      setStyle({
        position: "absolute",
        top: 0,
        left: 0,
        width: width / scale,
        height: height / scale,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [drive, src]);

  return (
    <iframe
      ref={ref}
      src={src}
      title={title}
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
      className="block h-full w-full border-0"
      style={drive ? style : undefined}
    />
  );
}
