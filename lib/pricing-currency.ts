import type { Currency } from "@/lib/entitlements";

export function resolvePricingCurrency(
  requestedCurrency: string | string[] | undefined,
  countryCode: string | null,
): Currency {
  if (requestedCurrency === "inr" || requestedCurrency === "usd") {
    return requestedCurrency;
  }

  return countryCode?.trim().toUpperCase() === "IN" ? "inr" : "usd";
}
