import {
  DEFAULT_SETTINGS,
  getStylePatch,
  type QRStyleId,
} from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { buildRenderPlan } from "@/lib/render/plan";
import { buildSvgMarkup } from "@/lib/render/svg";
import { cn } from "@/lib/utils";
import type { ArtisticStyle, Fill, FrameOptions } from "@/types";

interface LandingQrSvgProps {
  styleId?: QRStyleId;
  artisticStyle?: ArtisticStyle;
  fill?: Fill;
  background?: Fill;
  text?: string;
  size?: number;
  frame?: FrameOptions;
  className?: string;
  ariaLabel?: string;
}

export function LandingQrSvg({
  styleId = "classic",
  artisticStyle = "none",
  fill,
  background,
  text = "https://example.com",
  size = 480,
  frame,
  className,
  ariaLabel = "Example QR code preview",
}: LandingQrSvgProps) {
  let markup: string | null = null;

  try {
    const qr = createQrCode(text);
    const plan = buildRenderPlan(qr, {
      ...DEFAULT_SETTINGS,
      ...getStylePatch(styleId),
      artisticStyle,
      fill: fill ?? DEFAULT_SETTINGS.fill,
      background: background ?? DEFAULT_SETTINGS.background,
      payloadType: "url",
      text,
      size,
      frame: frame ?? { kind: "none" },
    });
    markup = buildSvgMarkup(plan);
  } catch {
    markup = null;
  }

  if (!markup) {
    return null;
  }

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={cn(
        "[&>svg]:block [&>svg]:h-auto [&>svg]:w-full",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
