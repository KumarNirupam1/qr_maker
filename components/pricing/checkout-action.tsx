"use client";

import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

import { qoraButtonClass } from "@/components/ui/qora-button";
import { startCheckout } from "@/lib/checkout-client";
import type { CheckoutPlanId } from "@/lib/entitlements";
import { cn } from "@/lib/utils";

interface CheckoutActionProps {
  plan: CheckoutPlanId;
  label: string;
  enabled: boolean;
  tone?: "light" | "dark";
}

export function CheckoutAction({
  plan,
  label,
  enabled,
  tone = "light",
}: CheckoutActionProps) {
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const inFlightRef = useRef(false);

  async function beginCheckout() {
    if (inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;
    setIsLoading(true);
    setMessage("");

    try {
      const result = await startCheckout(plan);
      if (!result.ok) {
        setMessage(result.message);
      }
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full">
      <button
        type="button"
        disabled={!enabled || isLoading}
        onClick={beginCheckout}
        className={qoraButtonClass({
          variant: tone === "dark" ? "light" : "primary",
          size: "md",
          className: "w-full",
        })}
      >
        {!enabled
          ? "Checkout setup pending"
          : isLoading
            ? "Opening secure checkout…"
            : label}
        {enabled && !isLoading ? (
          <ArrowRight className="size-4" aria-hidden="true" />
        ) : null}
      </button>
      {message ? (
        <p
          role="status"
          className={cn(
            "mt-2 text-center text-xs",
            tone === "dark" ? "text-red-200" : "text-destructive",
          )}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
