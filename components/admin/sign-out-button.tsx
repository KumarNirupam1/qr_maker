"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [isNavigating, startTransition] = useTransition();
  const [error, setError] = useState(false);
  const busy = signingOut || isNavigating;

  async function handleSignOut() {
    if (busy) return;
    setSigningOut(true);
    setError(false);
    try {
      const response = await fetch("/api/auth/sign-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: "{}",
      });
      if (!response.ok) {
        throw new Error("Sign out failed");
      }
      startTransition(() => {
        router.replace("/admin/login");
      });
    } catch {
      setError(true);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {error ? (
        <span role="alert" className="text-xs text-destructive">
          Could not sign out. Try again.
        </span>
      ) : null}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleSignOut}
        disabled={busy}
      >
        <LogOut aria-hidden="true" />
        {busy ? "Signing out…" : "Sign out"}
      </Button>
    </div>
  );
}
