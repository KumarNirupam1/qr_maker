"use client";

import { useRef, useState } from "react";

import type { Currency, PaidPlanId } from "@/lib/entitlements";
import { Button } from "@/components/ui/button";
import { isRecord } from "@/lib/dodo/validation";

interface CheckoutActionProps {
  plan: PaidPlanId;
  currency: Currency;
  enabled: boolean;
  featured?: boolean;
}

export function CheckoutAction({
  plan,
  currency,
  enabled,
  featured = false,
}: CheckoutActionProps) {
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const inFlightRef = useRef(false);

  async function startCheckout() {
    if (inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;
    setIsLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          currency,
          idempotencyKey: window.crypto.randomUUID(),
        }),
      });
      const result: unknown = await response.json();

      if (response.status === 409) {
        setMessage(
          "This checkout is no longer available. Restore an existing purchase or refresh the page.",
        );
        return;
      }

      if (
        !response.ok ||
        !isRecord(result) ||
        typeof result.checkoutUrl !== "string"
      ) {
        setMessage("Checkout could not start. Please try again in a moment.");
        return;
      }

      window.location.assign(result.checkoutUrl);
    } catch {
      setMessage("Connection failed. Please try again.");
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full">
      <Button
        type="button"
        variant={featured ? "default" : "outline"}
        className="h-10 w-full rounded-full"
        disabled={!enabled || isLoading}
        onClick={startCheckout}
      >
        {!enabled
          ? "Checkout setup pending"
          : isLoading
            ? "Opening secure checkout…"
            : "Buy securely"}
      </Button>
      {message ? (
        <p role="status" className="mt-2 text-center text-xs text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
}
