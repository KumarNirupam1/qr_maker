"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import type { StyleSettings } from "@/types";

const CatalogQrPreview = dynamic(
  () =>
    import("@/components/catalog/catalog-qr-preview").then(
      (module) => module.CatalogQrPreview,
    ),
  {
    ssr: false,
    loading: () => <PreviewPlaceholder />,
  },
);

interface LazyCatalogPreviewProps {
  settings: StyleSettings;
  ariaLabel: string;
  className?: string;
}

export function LazyCatalogPreview({
  settings,
  ariaLabel,
  className,
}: LazyCatalogPreviewProps) {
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
      { rootMargin: "240px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn("flex items-center justify-center", className)}
      aria-busy={!shouldLoad ? true : undefined}
    >
      {shouldLoad ? (
        <CatalogQrPreview
          settings={settings}
          ariaLabel={ariaLabel}
          className="flex h-full w-full items-center justify-center"
        />
      ) : (
        <PreviewPlaceholder />
      )}
    </div>
  );
}

export function PreviewPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
    >
      <div className="aspect-[4/5] h-[82%] max-w-[70%] rounded-[18px] bg-[#141414]/10 motion-safe:animate-pulse" />
    </div>
  );
}
