"use client";

import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

import { qoraButtonClass } from "@/components/ui/qora-button";
import type { CheckoutPlanId } from "@/lib/entitlements";
import { isRecord } from "@/lib/dodo/validation";
import { readStoredLicense } from "@/lib/license";
import { cn } from "@/lib/utils";

interface CheckoutActionProps {
  plan: CheckoutPlanId;
  label: string;
  enabled: boolean;
  tone?: "light" | "dark";
}

function checkoutErrorMessage(errorCode: unknown): string | null {
  switch (errorCode) {
    case "pro_license_required":
      return "Upgrade needs an active Pro Pack licence restored on this browser.";
    case "upgrade_already_completed":
      return "This Pro licence has already been upgraded to Print Kit.";
    case "checkout_not_configured":
    case "license_validation_unavailable":
      return "Upgrade checkout is not available yet. Please try again later.";
    default:
      return null;
  }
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

  async function startCheckout() {
    if (inFlightRef.current) {
      return;
    }

    let licenseKey: string | undefined;
    if (plan === "kit_upgrade") {
      const storedLicense = readStoredLicense();
      if (!storedLicense) {
        setMessage(
          "Restore your Pro Pack licence on this browser before upgrading.",
        );
        return;
      }
      licenseKey = storedLicense.licenseKey;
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
          idempotencyKey: window.crypto.randomUUID(),
          ...(licenseKey ? { licenseKey } : {}),
        }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const specificMessage =
          isRecord(result) && typeof result.error === "string"
            ? checkoutErrorMessage(result.error)
            : null;
        if (specificMessage) {
          setMessage(specificMessage);
          return;
        }
      }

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
      <button
        type="button"
        disabled={!enabled || isLoading}
        onClick={startCheckout}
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
