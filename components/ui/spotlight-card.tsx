"use client";

import { useRef } from "react";

import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

/**
 * Light-mode Aceternity-style spotlight card.
 * Pointer position is written to CSS variables; no React re-render per move.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgb(109 74 255 / 14%)",
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const node = cardRef.current;
    if (!node || event.pointerType === "touch") {
      return;
    }

    const rect = node.getBoundingClientRect();
    node.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    node.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={cn(
        "group relative isolate overflow-hidden rounded-[1.75rem] border border-white/75 bg-white/70 shadow-[0_28px_70px_-46px_rgba(54,34,143,0.42),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(460px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, transparent 46%)`,
        }}
      />
      {children}
    </div>
  );
}
