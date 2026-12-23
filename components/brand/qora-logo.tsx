import Image from "next/image";

import { cn } from "@/lib/utils";

interface QoraMarkProps {
  size?: number;
  className?: string;
  priority?: boolean;
}

export function QoraMark({
  size = 36,
  className,
  priority = false,
}: QoraMarkProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[30%] bg-white shadow-[0_8px_22px_-12px_rgba(86,53,232,0.55)] ring-1 ring-black/[0.04]",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src="/brand/qora-mark.png"
        alt=""
        width={412}
        height={360}
        priority={priority}
        className="h-[118%] w-[118%] max-w-none object-contain"
      />
    </span>
  );
}

interface QoraWordmarkProps {
  className?: string;
  markSize?: number;
  tone?: "ink" | "light";
}

export function QoraWordmark({
  className,
  markSize = 36,
  tone = "ink",
}: QoraWordmarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <QoraMark size={markSize} />
      <span
        className={cn(
          "font-display text-[1.35rem] leading-none font-bold tracking-[-0.045em]",
          tone === "light" ? "text-white" : "text-ink",
        )}
      >
        Qora
      </span>
    </span>
  );
}
