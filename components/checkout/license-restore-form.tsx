"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isRecord } from "@/lib/dodo/validation";
import {
  clearStoredLicense,
  saveStoredLicense,
} from "@/lib/license";
import type { PaidPlanId } from "@/lib/entitlements";

type ValidationState =
  | { kind: "idle"; message: string }
  | { kind: "checking"; message: string }
  | { kind: "pending"; message: string }
  | { kind: "valid"; message: string }
  | { kind: "invalid"; message: string }
  | { kind: "error"; message: string };

type ValidationResult =
  | { kind: "valid"; plan: PaidPlanId }
  | { kind: "invalid" }
  | { kind: "pending" }
  | { kind: "unavailable" }
  | { kind: "connection-error" };

const MAX_CONFIRMATION_ATTEMPTS = 4;
const CONFIRMATION_RETRY_MS = 2_000;

function isPaidPlan(value: unknown): value is PaidPlanId {
  return value === "pro" || value === "kit";
}

async function validateLicense(
  key: string,
  paymentId: string,
): Promise<ValidationResult> {
  try {
    const response = await fetch("/api/payments/license", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        licenseKey: key,
        ...(paymentId ? { paymentId } : {}),
      }),
    });
    const result: unknown = await response.json();

    if (!response.ok) {
      return { kind: "unavailable" };
    }

    if (isRecord(result) && result.valid === false && result.retryable === true) {
      return { kind: "pending" };
    }

    if (
      !isRecord(result) ||
      result.valid !== true ||
      !isPaidPlan(result.plan)
    ) {
      return { kind: "invalid" };
    }

    return { kind: "valid", plan: result.plan };
  } catch {
    return { kind: "connection-error" };
  }
}

interface LicenseRestoreFormProps {
  initialLicenseKey: string;
  initialPaymentId: string;
  hasMultipleReturnedKeys: boolean;
}

export function LicenseRestoreForm({
  initialLicenseKey,
  initialPaymentId,
  hasMultipleReturnedKeys,
}: LicenseRestoreFormProps) {
  const [licenseKey, setLicenseKey] = useState(initialLicenseKey);
  const [state, setState] = useState<ValidationState>(() => {
    if (initialLicenseKey) {
      return {
        kind: "checking",
        message: "Checking your license with Dodo Payments…",
      };
    }

    return {
      kind: "idle",
      message: hasMultipleReturnedKeys
        ? "More than one license key was returned. Enter the key for the plan you want to restore."
        : "",
    };
  });

  const applyValidationResult = useCallback(
    (key: string, result: ValidationResult) => {
      if (result.kind === "valid") {
        saveStoredLicense({ plan: result.plan, licenseKey: key });
        setLicenseKey(key);
        setState({
          kind: "valid",
          message: `${result.plan === "kit" ? "Business Print Kit" : "Pro Pack"} restored on this browser.`,
        });
        return;
      }

      if (result.kind === "pending") {
        setState({
          kind: "pending",
          message:
            "Your payment is still being confirmed. Wait a few seconds and validate again.",
        });
        return;
      }

      if (result.kind === "invalid") {
        setState({
          kind: "invalid",
          message:
            "This key is not active yet. Check the key or retry after your payment confirmation email arrives.",
        });
        return;
      }

      setState({
        kind: "error",
        message:
          result.kind === "unavailable"
            ? "License validation is temporarily unavailable. Please try again."
            : "Connection failed. Please try again.",
      });
    },
    [],
  );

  useEffect(() => {
    const url = new URL(window.location.href);

    if (url.search) {
      window.history.replaceState(null, "", url.pathname);
    }

    if (!initialLicenseKey) {
      return;
    }

    let isCurrent = true;
    let attempts = 0;
    let retryTimer: number | undefined;

    async function checkLicense() {
      const result = await validateLicense(initialLicenseKey, initialPaymentId);
      if (!isCurrent) {
        return;
      }

      if (result.kind === "pending" && attempts < MAX_CONFIRMATION_ATTEMPTS) {
        attempts += 1;
        setState({
          kind: "checking",
          message: "Confirming your payment with Dodo Payments…",
        });
        retryTimer = window.setTimeout(() => {
          void checkLicense();
        }, CONFIRMATION_RETRY_MS);
        return;
      }

      applyValidationResult(initialLicenseKey, result);
    }

    void checkLicense();

    return () => {
      isCurrent = false;
      if (retryTimer !== undefined) {
        window.clearTimeout(retryTimer);
      }
    };
  }, [applyValidationResult, initialLicenseKey, initialPaymentId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = licenseKey.trim();
    if (!key) {
      setState({ kind: "invalid", message: "Enter your license key." });
      return;
    }

    setState({
      kind: "checking",
      message: "Checking your license with Dodo Payments…",
    });
    const paymentId = key === initialLicenseKey ? initialPaymentId : "";
    applyValidationResult(key, await validateLicense(key, paymentId));
  }

  function handleClear() {
    clearStoredLicense();
    setLicenseKey("");
    setState({ kind: "idle", message: "Saved license removed from this browser." });
  }

  return (
    <div className="grid gap-4">
      <form className="grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={handleSubmit}>
        <label className="grid gap-2 text-sm font-medium" htmlFor="license-key">
          License key
          <Input
            id="license-key"
            autoComplete="off"
            maxLength={512}
            placeholder="Paste the key from your Dodo receipt"
            value={licenseKey}
            onChange={(event) => setLicenseKey(event.currentTarget.value)}
          />
        </label>
        <Button
          type="submit"
          disabled={state.kind === "checking"}
          className="self-end rounded-full"
        >
          {state.kind === "checking" ? "Checking…" : "Validate and restore"}
        </Button>
      </form>

      {state.message ? (
        <p
          role="status"
          aria-live="polite"
          className={
            state.kind === "valid"
              ? "text-sm text-emerald-700 dark:text-emerald-400"
              : state.kind === "invalid" || state.kind === "error"
                ? "text-sm text-destructive"
                : "text-sm text-muted-foreground"
          }
        >
          {state.message}
        </p>
      ) : null}

      <Button type="button" variant="ghost" className="w-fit" onClick={handleClear}>
        Remove saved license from this browser
      </Button>
    </div>
  );
}
