"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import type { StylePreset } from "@/lib/presets";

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
  presetId: string;
  preset?: StylePreset;
  text?: string;
  size?: number;
  className?: string;
  ariaLabel?: string;
}

export function LazyQrPreview({
  presetId,
  preset,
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
          presetId={presetId}
          preset={preset}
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
