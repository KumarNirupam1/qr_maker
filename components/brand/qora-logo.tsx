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
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[30%] bg-white ring-1 ring-border",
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
}

export function QoraWordmark({
  className,
  markSize = 36,
}: QoraWordmarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <QoraMark size={markSize} />
      <span className="text-[1.2rem] leading-none font-semibold tracking-[-0.03em] text-foreground">
        Qora
      </span>
    </span>
  );
}
