import { cn } from "@/lib/utils";

type QoraButtonVariant = "primary" | "secondary" | "dark" | "ghost" | "light";
type QoraButtonSize = "sm" | "md" | "lg";

const BASE =
  "group inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-[transform,box-shadow,background-color,border-color,color] duration-200 outline-none focus-visible:ring-3 focus-visible:ring-qora/45 focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55";

const VARIANTS: Record<QoraButtonVariant, string> = {
  primary: "qora-cta text-white hover:-translate-y-0.5",
  secondary:
    "qora-cta-secondary text-ink hover:-translate-y-0.5 hover:text-qora-strong",
  dark: "bg-ink text-white shadow-[0_18px_40px_-24px_rgba(22,20,31,0.75)] hover:-translate-y-0.5 hover:bg-[#211d2c]",
  ghost:
    "bg-transparent text-muted-foreground hover:bg-white/70 hover:text-ink",
  light:
    "bg-white text-ink shadow-[0_16px_38px_-24px_rgba(22,20,31,0.55)] hover:-translate-y-0.5 hover:bg-white/92",
};

const SIZES: Record<QoraButtonSize, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[0.95rem] sm:h-13 sm:px-7",
};

export function qoraButtonClass({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: QoraButtonVariant;
  size?: QoraButtonSize;
  className?: string;
} = {}): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}
