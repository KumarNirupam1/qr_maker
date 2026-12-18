import { describe, expect, it } from "vitest";

import { resolvePricingCurrency } from "@/lib/pricing-currency";

describe("pricing currency selection", () => {
  it("uses a valid manual selection over the inferred country", () => {
    expect(resolvePricingCurrency("usd", "IN")).toBe("usd");
    expect(resolvePricingCurrency("inr", "US")).toBe("inr");
  });

  it("selects INR for India and USD for other or unknown countries", () => {
    expect(resolvePricingCurrency(undefined, "in")).toBe("inr");
    expect(resolvePricingCurrency(undefined, "GB")).toBe("usd");
    expect(resolvePricingCurrency(undefined, null)).toBe("usd");
  });

  it("ignores invalid and repeated currency query values", () => {
    expect(resolvePricingCurrency("gbp", "IN")).toBe("inr");
    expect(resolvePricingCurrency(["inr", "usd"], "US")).toBe("usd");
  });
});
