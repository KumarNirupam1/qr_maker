import { cn } from "@/lib/utils";

type CatVariant = "neutral" | "happy" | "sad";

interface CatMascotProps {
  variant?: CatVariant;
  className?: string;
}

export function CatMascot({ variant = "neutral", className }: CatMascotProps) {
  const happy = variant === "happy";
  const sad = variant === "sad";

  return (
    <svg
      viewBox="0 0 96 96"
      aria-hidden="true"
      className={cn("size-12 shrink-0", className)}
      fill="none"
    >
      <path
        d="M22 36 18 14l18 11a34 34 0 0 1 24 0l18-11-4 22c6 6 10 14 10 24 0 17-14 27-32 27S20 77 20 60c0-10 4-18 10-24Z"
        fill="#f4f4f5"
        stroke="#27272a"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="m23 19 5 14-9 1 4-15Zm50 0-4 15 9 1-5-16Z"
        fill="#fce4ec"
      />
      <path
        d="M38 16v5M48 14v6M58 16v5"
        stroke="#a1a1aa"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {happy ? (
        <>
          <path
            d="M32 50c3-5 8-5 11 0M53 50c3-5 8-5 11 0"
            stroke="#27272a"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M43 62c2 2 4 2 5 0 2-2 4-2 6 0 0 6-4 9-6 9s-5-3-5-9Z"
            fill="#f9a8d4"
            stroke="#27272a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </>
      ) : sad ? (
        <>
          <circle cx="38" cy="52" r="3" fill="#27272a" />
          <circle cx="58" cy="52" r="3" fill="#27272a" />
          <path
            d="M43 68c2-3 8-3 10 0"
            stroke="#27272a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M39 43c2-2 5-2 7 0M50 43c2-2 5-2 7 0"
            stroke="#71717a"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="38" cy="52" r="3" fill="#27272a" />
          <circle cx="58" cy="52" r="3" fill="#27272a" />
          <path
            d="M43 64c2 2 4 2 5 0 2-2 4-2 6 0"
            stroke="#27272a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}

      <path
        d="M10 58h10M12 66l9-2M86 58H76M84 66l-9-2"
        stroke="#a1a1aa"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
