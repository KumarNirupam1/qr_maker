import { describe, expect, it } from "vitest";

import {
  DODO_PRODUCT_ENV_NAMES,
  getDodoProductId,
  isDodoProductMapConfigured,
} from "@/lib/dodo/product-map";

const completeEnv = {
  DODO_PRODUCT_PRO_INR: "pdt_pro_inr",
  DODO_PRODUCT_PRO_USD: "pdt_pro_usd",
  DODO_PRODUCT_KIT_INR: "pdt_kit_inr",
  DODO_PRODUCT_KIT_USD: "pdt_kit_usd",
};

describe("Dodo product map", () => {
  it("reads each plan/currency pair from its own server environment variable", () => {
    expect(DODO_PRODUCT_ENV_NAMES.pro.inr).toBe("DODO_PRODUCT_PRO_INR");
    expect(DODO_PRODUCT_ENV_NAMES.kit.usd).toBe("DODO_PRODUCT_KIT_USD");
    expect(getDodoProductId("pro", "inr", completeEnv)).toBe("pdt_pro_inr");
    expect(getDodoProductId("kit", "usd", completeEnv)).toBe("pdt_kit_usd");
  });

  it("requires all four distinct product ids before enabling checkout", () => {
    expect(isDodoProductMapConfigured(completeEnv)).toBe(true);
    expect(
      isDodoProductMapConfigured({ ...completeEnv, DODO_PRODUCT_KIT_USD: "" }),
    ).toBe(false);
    expect(
      isDodoProductMapConfigured({
        ...completeEnv,
        DODO_PRODUCT_KIT_USD: "pdt_pro_inr",
      }),
    ).toBe(false);
    expect(
      getDodoProductId("pro", "inr", {
        ...completeEnv,
        DODO_PRODUCT_KIT_USD: "pdt_pro_inr",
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
