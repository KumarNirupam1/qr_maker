import { describe, expect, it } from "vitest";

import {
  DODO_PRODUCT_ENV_NAMES,
  getDodoProductId,
  isDodoProductMapConfigured,
} from "@/lib/dodo/product-map";

const completeEnv = {
  DODO_PRODUCT_CLEAN_QR_USD: "pdt_clean_qr_usd",
  DODO_PRODUCT_PRO_USD: "pdt_pro_usd",
  DODO_PRODUCT_PRO_UPGRADE_USD: "pdt_pro_upgrade_usd",
};

describe("Dodo product map", () => {
  it("reads each USD product from its own server environment variable", () => {
    expect(DODO_PRODUCT_ENV_NAMES.clean_qr.usd).toBe(
      "DODO_PRODUCT_CLEAN_QR_USD",
    );
    expect(DODO_PRODUCT_ENV_NAMES.pro.usd).toBe("DODO_PRODUCT_PRO_USD");
    expect(DODO_PRODUCT_ENV_NAMES.pro_upgrade.usd).toBe(
      "DODO_PRODUCT_PRO_UPGRADE_USD",
    );
    expect(getDodoProductId("clean_qr", "usd", completeEnv)).toBe(
      "pdt_clean_qr_usd",
    );
    expect(getDodoProductId("pro", "usd", completeEnv)).toBe("pdt_pro_usd");
    expect(getDodoProductId("pro_upgrade", "usd", completeEnv)).toBe(
      "pdt_pro_upgrade_usd",
    );
    expect(getDodoProductId("pro", "inr", completeEnv)).toBeNull();
  });

  it("requires distinct USD product ids before enabling checkout", () => {
    expect(isDodoProductMapConfigured(completeEnv)).toBe(true);
    expect(
      isDodoProductMapConfigured({ ...completeEnv, DODO_PRODUCT_PRO_USD: "" }),
    ).toBe(false);
    expect(
      isDodoProductMapConfigured({
        ...completeEnv,
        DODO_PRODUCT_PRO_USD: "pdt_clean_qr_usd",
      }),
    ).toBe(false);
    expect(
      getDodoProductId("pro", "usd", {
        ...completeEnv,
        DODO_PRODUCT_PRO_USD: "pdt_clean_qr_usd",
      }),
    ).toBeNull();
    expect(
      getDodoProductId("pro", "usd", {
        ...completeEnv,
        DODO_PRODUCT_PRO_UPGRADE_USD: "pdt_pro_usd",
      }),
    ).toBeNull();
  });

  it("treats the upgrade product as optional", () => {
    const withoutUpgrade = {
      DODO_PRODUCT_CLEAN_QR_USD: "pdt_clean_qr_usd",
      DODO_PRODUCT_PRO_USD: "pdt_pro_usd",
    };

    expect(isDodoProductMapConfigured(withoutUpgrade)).toBe(true);
    expect(getDodoProductId("pro_upgrade", "usd", withoutUpgrade)).toBeNull();
  });

  it("rejects malformed product ids without throwing", () => {
    expect(
      getDodoProductId("pro", "usd", {
        ...completeEnv,
        DODO_PRODUCT_PRO_USD: "pdt with spaces",
      }),
    ).toBeNull();
    expect(
      getDodoProductId("pro", "usd", {
        ...completeEnv,
        DODO_PRODUCT_PRO_USD: "x",
      }),
    ).toBeNull();
  });
});
