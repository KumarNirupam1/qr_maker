import type { CheckoutPlanId } from "@/lib/entitlements";
import { isRecord } from "@/lib/dodo/validation";
import { readStoredLicense } from "@/lib/license";

export type CheckoutStartResult =
  | { ok: true }
  | { ok: false; message: string };

function checkoutErrorMessage(errorCode: unknown): string | null {
  switch (errorCode) {
    case "clean_qr_license_required":
      return "Upgrade needs an active Clean QR licence restored on this browser.";
    case "upgrade_already_completed":
      return "This Clean QR licence has already been upgraded to Pro.";
    case "checkout_not_configured":
    case "license_validation_unavailable":
      return "Upgrade checkout is not available yet. Please try again later.";
    default:
      return null;
  }
}

export async function startCheckout(
  plan: CheckoutPlanId,
): Promise<CheckoutStartResult> {
  let licenseKey: string | undefined;
  if (plan === "pro_upgrade") {
    const storedLicense = readStoredLicense();
    if (!storedLicense) {
      return {
        ok: false,
        message: "Restore your Clean QR licence on this browser before upgrading.",
      };
    }
    licenseKey = storedLicense.licenseKey;
  }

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
    let result: unknown = null;
    try {
      result = await response.json();
    } catch {
      result = null;
    }

    if (!response.ok) {
      const specificMessage =
        isRecord(result) && typeof result.error === "string"
          ? checkoutErrorMessage(result.error)
          : null;
      if (specificMessage) {
        return { ok: false, message: specificMessage };
      }
    }

    if (response.status === 409) {
      return {
        ok: false,
        message:
          "This checkout is no longer available. Restore an existing purchase or refresh the page.",
      };
    }

    if (
      !response.ok ||
      !isRecord(result) ||
      typeof result.checkoutUrl !== "string"
    ) {
      return {
        ok: false,
        message: "Checkout could not start. Please try again in a moment.",
      };
    }

    window.location.assign(result.checkoutUrl);
    return { ok: true };
  } catch {
    return { ok: false, message: "Connection failed. Please try again." };
  }
}
