import { describe, expect, it } from "vitest";

import { hashLicenseKey } from "@/lib/dodo/license-key-hash";
import {
  doesPaymentMatchOrder,
  extractOrderIdCandidate,
  isCheckoutPlanId,
  normalizeCurrencyCode,
  normalizeCheckoutIdempotencyKey,
  toLicenseGrantSnapshot,
} from "@/lib/dodo/validation";

describe("Dodo payment validation", () => {
  const order = { currency: "usd" as const, productId: "pdt_pro_usd" };
  const payment = {
    currency: "USD",
    product_cart: [
      { product_id: "pdt_pro_usd", quantity: 1, addons: [] },
    ],
  };

  it("matches Adaptive Currency payments by single expected product and quantity", () => {
    expect(doesPaymentMatchOrder(payment, order)).toBe(true);
    expect(
      doesPaymentMatchOrder(
        { ...payment, currency: "INR" },
        order,
      ),
    ).toBe(true);
    expect(
      doesPaymentMatchOrder(
        {
          ...payment,
          product_cart: [
            { product_id: "pdt_kit_usd", quantity: 1, addons: [] },
          ],
        },
        order,
      ),
    ).toBe(false);
    expect(
      doesPaymentMatchOrder(
        {
          ...payment,
          product_cart: [
            { product_id: "pdt_pro_usd", quantity: 2, addons: [] },
          ],
        },
        order,
      ),
    ).toBe(false);
  });

  it("rejects addon or multi-item carts from granting the mapped plan", () => {
    expect(
      doesPaymentMatchOrder(
        {
          ...payment,
          product_cart: [
            {
              product_id: "pdt_pro_usd",
              quantity: 1,
              addons: [{ addon_id: "adn_extra", quantity: 1 }],
            },
          ],
        },
        order,
      ),
    ).toBe(false);
    expect(
      doesPaymentMatchOrder(
        {
          ...payment,
          product_cart: [
            { product_id: "pdt_pro_usd", quantity: 1 },
            { product_id: "pdt_kit_usd", quantity: 1 },
          ],
        },
        order,
      ),
    ).toBe(false);
  });

  it("normalizes three-letter provider currency codes", () => {
    expect(normalizeCurrencyCode("USD")).toBe("usd");
    expect(normalizeCurrencyCode(" inr ")).toBe("inr");
    expect(normalizeCurrencyCode("eur")).toBe("eur");
    expect(normalizeCurrencyCode(840)).toBeNull();
    expect(normalizeCurrencyCode("us dollar")).toBeNull();
  });

  it("allows paid plans and the gated Pro upgrade as checkout intents", () => {
    expect(isCheckoutPlanId("clean_qr")).toBe(true);
    expect(isCheckoutPlanId("pro")).toBe(true);
    expect(isCheckoutPlanId("pro_upgrade")).toBe(true);
    expect(isCheckoutPlanId("kit")).toBe(false);
    expect(isCheckoutPlanId("kit_upgrade")).toBe(false);
    expect(isCheckoutPlanId("free")).toBe(false);
  });

  it("accepts only a well-formed server order id from payment metadata", () => {
    expect(extractOrderIdCandidate({ order_id: "ord_0123456789" })).toBe(
      "ord_0123456789",
    );
    expect(extractOrderIdCandidate({ order_id: "bad/route" })).toBeNull();
    expect(extractOrderIdCandidate(null)).toBeNull();
  });

  it("accepts canonical UUID checkout idempotency keys only", () => {
    expect(
      normalizeCheckoutIdempotencyKey(
        "550e8400-e29b-41d4-a716-446655440000",
      ),
    ).toBe("550e8400-e29b-41d4-a716-446655440000");
    expect(normalizeCheckoutIdempotencyKey("not-a-uuid")).toBeNull();
    expect(normalizeCheckoutIdempotencyKey(null)).toBeNull();
  });
});

describe("Dodo license grant snapshots", () => {
  it("normalizes issued keys before the server-side hash step", () => {
    const snapshot = toLicenseGrantSnapshot({
      id: "entg_123456",
      payment_id: "pay_123456",
      customer_id: "cus_123456",
      entitlement_id: "ent_123456",
      status: "Delivered",
      updated_at: "2026-01-01T00:00:00.000Z",
      license_key: {
        id: "lk_123456",
        key: " license_123456 ",
        status: "active",
      },
    });

    expect(snapshot).toMatchObject({
      grantId: "entg_123456",
      paymentId: "pay_123456",
      licenseKeyId: "lk_123456",
      licenseKey: "license_123456",
      status: "Delivered",
    });
    expect(hashLicenseKey(snapshot?.licenseKey ?? "")).toBe(
      "90bc95b2c919182c17ecbc776d0eb3a83f3df3193dfe23ee4ea5ff4b0b769d19",
    );
  });

  it("hashes license values deterministically without returning the value", () => {
    const hash = hashLicenseKey("license_123456");

    expect(hash).toHaveLength(64);
    expect(hash).not.toContain("license_123456");
    expect(hashLicenseKey("license_123456")).toBe(hash);
  });
});
