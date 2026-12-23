import { cn } from "@/lib/utils";

const PATHS = [
  "M-120 220 C 180 130, 330 20, 560 -80",
  "M-80 430 C 260 300, 500 120, 920 -90",
  "M-60 640 C 320 520, 680 320, 1260 -40",
  "M 420 520 C 620 380, 760 230, 940 -70",
  "M 820 520 C 980 390, 1140 270, 1400 140",
  "M 200 520 C 380 420, 470 300, 590 -80",
  "M 1000 520 C 1090 430, 1180 350, 1360 260",
  "M 600 520 C 700 430, 760 350, 820 210",
];

interface BackgroundBeamsProps {
  className?: string;
  id?: string;
  opacity?: number;
}

/**
 * Light-mode adaptation of Aceternity's Background Beams.
 * Pure SVG + CSS so it renders on the server and respects reduced motion.
 */
export function BackgroundBeams({
  className,
  id = "qora",
  opacity = 0.65,
}: BackgroundBeamsProps) {
  const gradientId = `qora-beam-gradient-${id}`;
  const maskId = `qora-beam-mask-${id}`;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
      style={{ opacity }}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1200 520"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6d4aff" stopOpacity="0" />
            <stop offset="35%" stopColor="#6d4aff" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#9bd8ff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#f6b6dd" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={maskId} cx="50%" cy="0%" r="95%">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="72%" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id={`${maskId}-apply`}>
            <rect width="1200" height="520" fill={`url(#${maskId})`} />
          </mask>
        </defs>

        <g mask={`url(#${maskId}-apply)`}>
          {PATHS.map((d, index) => (
            <g key={d}>
              <path
                d={d}
                stroke={`url(#${gradientId})`}
                strokeWidth={index % 2 === 0 ? 1.15 : 0.8}
                strokeOpacity={0.28}
              />
              <path
                className="beam-path"
                d={d}
                pathLength={1}
                stroke={`url(#${gradientId})`}
                strokeWidth={index % 3 === 0 ? 2 : 1.4}
                strokeLinecap="round"
                strokeDasharray="0.12 0.88"
                style={{
                  animationDelay: `${index * -1.35}s`,
                  animationDuration: `${9 + (index % 4)}s`,
                }}
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
