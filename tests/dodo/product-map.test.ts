import { describe, expect, it } from "vitest";

import {
  DODO_PRODUCT_ENV_NAMES,
  getDodoProductId,
  isDodoProductMapConfigured,
} from "@/lib/dodo/product-map";

const completeEnv = {
  DODO_PRODUCT_PRO_USD: "pdt_pro_usd",
  DODO_PRODUCT_KIT_USD: "pdt_kit_usd",
  DODO_PRODUCT_KIT_UPGRADE_USD: "pdt_kit_upgrade_usd",
};

describe("Dodo product map", () => {
  it("reads each USD product from its own server environment variable", () => {
    expect(DODO_PRODUCT_ENV_NAMES.pro.usd).toBe("DODO_PRODUCT_PRO_USD");
    expect(DODO_PRODUCT_ENV_NAMES.kit.usd).toBe("DODO_PRODUCT_KIT_USD");
    expect(DODO_PRODUCT_ENV_NAMES.kit_upgrade.usd).toBe(
      "DODO_PRODUCT_KIT_UPGRADE_USD",
    );
    expect(getDodoProductId("pro", "usd", completeEnv)).toBe("pdt_pro_usd");
    expect(getDodoProductId("kit", "usd", completeEnv)).toBe("pdt_kit_usd");
    expect(getDodoProductId("kit_upgrade", "usd", completeEnv)).toBe(
      "pdt_kit_upgrade_usd",
    );
    expect(getDodoProductId("pro", "inr", completeEnv)).toBeNull();
  });

  it("requires distinct USD product ids before enabling checkout", () => {
    expect(isDodoProductMapConfigured(completeEnv)).toBe(true);
    expect(
      isDodoProductMapConfigured({ ...completeEnv, DODO_PRODUCT_KIT_USD: "" }),
    ).toBe(false);
    expect(
      isDodoProductMapConfigured({
        ...completeEnv,
        DODO_PRODUCT_KIT_USD: "pdt_pro_usd",
      }),
    ).toBe(false);
    expect(
      getDodoProductId("pro", "usd", {
        ...completeEnv,
        DODO_PRODUCT_KIT_USD: "pdt_pro_usd",
      }),
    ).toBeNull();
    expect(
      getDodoProductId("pro", "usd", {
        ...completeEnv,
        DODO_PRODUCT_KIT_UPGRADE_USD: "pdt_pro_usd",
      }),
    ).toBeNull();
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
