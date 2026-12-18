"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AdminErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin console error boundary reached.", {
      digest: error.digest ?? null,
    });
  }, [error.digest]);

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-xl items-center px-4">
      <div
        role="alert"
        className="grid w-full gap-4 rounded-3xl border border-destructive/30 bg-card p-6 sm:p-8"
      >
        <span className="flex size-11 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <TriangleAlert className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Admin console unavailable
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The owner console could not complete that request. This may be a
            temporary database or session issue. Public QR creation and
            already-downloaded codes are unaffected.
          </p>
        </div>
        <div>
          <Button type="button" onClick={reset}>
            Try again
          </Button>
        </div>
      </div>
    </div>
  );
}
