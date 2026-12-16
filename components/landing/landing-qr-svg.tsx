import { DEFAULT_SETTINGS, getPresetStyle, STYLE_PRESETS } from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { buildRenderPlan } from "@/lib/render/plan";
import { buildSvgMarkup } from "@/lib/render/svg";
import { cn } from "@/lib/utils";
import type { FrameOptions } from "@/types";

interface LandingQrSvgProps {
  presetId: string;
  text?: string;
  size?: number;
  frame?: FrameOptions;
  className?: string;
  ariaLabel?: string;
}

export function LandingQrSvg({
  presetId,
  text = "https://example.com",
  size = 480,
  frame,
  className,
  ariaLabel = "Example QR code preview",
}: LandingQrSvgProps) {
  const preset =
    STYLE_PRESETS.find((candidate) => candidate.id === presetId) ??
    STYLE_PRESETS[0];

  let markup: string | null = null;

  try {
    const qr = createQrCode(text);
    const plan = buildRenderPlan(qr, {
      ...DEFAULT_SETTINGS,
      ...getPresetStyle(preset),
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
