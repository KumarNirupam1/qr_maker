"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Link2 } from "lucide-react";

import { normalizeUrl } from "@/lib/payload";
import { DEFAULT_SETTINGS } from "@/lib/presets";
import { serializeSettingsToSearch } from "@/lib/url-state";

export function HeroUrlForm() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = input.trim();

    if (!trimmed) {
      router.push("/create");
      return;
    }

    const normalized = normalizeUrl(trimmed);
    if (!normalized.ok) {
      setError(normalized.error);
      return;
    }

    setError(null);
    const query = serializeSettingsToSearch({
      ...DEFAULT_SETTINGS,
      payloadType: "url",
      text: normalized.value,
      size: 1024,
    });
    router.push(`/create?${query}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg" noValidate>
      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-[0_12px_36px_-24px_rgba(17,17,17,0.28)] sm:flex-row sm:items-center sm:rounded-full">
        <div className="relative flex flex-1 items-center">
          <Link2
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
          />
          <input
            type="text"
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              if (error) setError(null);
            }}
            placeholder="Paste your link (e.g. yoursite.com)"
            aria-label="Destination URL for your QR code"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "hero-url-error" : undefined}
            className="h-11 w-full rounded-full bg-transparent pr-3 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-chrome px-5 text-sm font-medium text-chrome-text transition-colors duration-150 outline-none hover:bg-chrome/86 focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          Preview QR
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      {error ? (
        <p
          id="hero-url-error"
          role="alert"
          className="mt-2 pl-3 text-xs text-destructive"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}
