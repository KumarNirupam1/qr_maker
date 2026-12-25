import { cn } from "@/lib/utils";

type QoraButtonVariant = "primary" | "secondary" | "dark" | "ghost" | "light";
type QoraButtonSize = "sm" | "md" | "lg";

const BASE =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50";

const VARIANTS: Record<QoraButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary:
    "border border-border bg-background text-foreground hover:border-foreground/25 hover:bg-muted",
  dark: "bg-primary text-primary-foreground hover:bg-primary/90",
  ghost: "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
  light:
    "border border-border bg-background text-foreground hover:bg-muted",
};

const SIZES: Record<QoraButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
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
