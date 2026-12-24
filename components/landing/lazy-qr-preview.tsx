"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import type { QRStyleId } from "@/lib/presets";
import type { ArtisticStyle, Fill } from "@/types";

const LandingQrPreview = dynamic(
  () =>
    import("@/components/landing/landing-qr-preview").then(
      (module) => module.LandingQrPreview,
    ),
  {
    ssr: false,
    loading: () => <PreviewPlaceholder />,
  },
);

interface LazyQrPreviewProps {
  styleId?: QRStyleId;
  artisticStyle?: ArtisticStyle;
  fill?: Fill;
  background?: Fill;
  text?: string;
  size?: number;
  className?: string;
  ariaLabel?: string;
}

export function LazyQrPreview({
  styleId,
  artisticStyle,
  fill,
  background,
  text,
  size,
  className,
  ariaLabel,
}: LazyQrPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setShouldLoad(true), 0);
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn("aspect-square w-full", className)}
      aria-busy={!shouldLoad ? true : undefined}
    >
      {shouldLoad ? (
        <LandingQrPreview
          styleId={styleId}
          artisticStyle={artisticStyle}
          fill={fill}
          background={background}
          text={text}
          size={size}
          ariaLabel={ariaLabel}
          className="h-full w-full object-contain"
        />
      ) : (
        <PreviewPlaceholder />
      )}
    </div>
  );
}

function PreviewPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="h-full min-h-full w-full rounded-2xl bg-foreground/5"
    />
  );
}
