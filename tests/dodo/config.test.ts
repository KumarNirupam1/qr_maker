import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getDodoServerConfig } from "@/lib/dodo/config";

const PRODUCTION_SITE_URL = "https://qr-studio.example";

function createEnv(overrides: Record<string, string | undefined> = {}) {
  return {
    NODE_ENV: "production",
    NEXT_PUBLIC_SITE_URL: PRODUCTION_SITE_URL,
    DODO_PAYMENTS_API_KEY: "dodo_test_123456",
    DODO_PAYMENTS_WEBHOOK_KEY: "whsec_test_123456",
    DODO_PAYMENTS_ENVIRONMENT: "test_mode",
    ...overrides,
  };
}

describe("Dodo server configuration", () => {
  it("accepts a matching test-mode key and returns the configured values", () => {
    const config = getDodoServerConfig(createEnv());

    expect(config).toMatchObject({
      apiKey: "dodo_test_123456",
      webhookKey: "whsec_test_123456",
      environment: "test_mode",
    });
    expect(config?.siteUrl.toString()).toBe(`${PRODUCTION_SITE_URL}/`);
  });

  it("accepts a matching live-mode key in production", () => {
    expect(
      getDodoServerConfig(
        createEnv({
          DODO_PAYMENTS_API_KEY: "dodo_live_123456",
          DODO_PAYMENTS_ENVIRONMENT: "live_mode",
        }),
      ),
    ).toMatchObject({ environment: "live_mode" });
  });

  it("refuses a live-mode key while configured for test mode", () => {
    expect(
      getDodoServerConfig(
        createEnv({
          DODO_PAYMENTS_API_KEY: "dodo_live_123456",
          DODO_PAYMENTS_ENVIRONMENT: "test_mode",
        }),
      ),
    ).toBeNull();
  });

  it("refuses a test-mode key while configured for live mode", () => {
    expect(
      getDodoServerConfig(
        createEnv({
          DODO_PAYMENTS_API_KEY: "dodo_test_123456",
          DODO_PAYMENTS_ENVIRONMENT: "live_mode",
        }),
      ),
    ).toBeNull();
  });

  it("defaults an unset environment to test mode and rejects live keys there", () => {
    expect(
      getDodoServerConfig(
        createEnv({
          DODO_PAYMENTS_ENVIRONMENT: undefined,
        }),
      ),
    ).toMatchObject({ environment: "test_mode" });

    expect(
      getDodoServerConfig(
        createEnv({
          DODO_PAYMENTS_API_KEY: "dodo_live_123456",
          DODO_PAYMENTS_ENVIRONMENT: undefined,
        }),
      ),
    ).toBeNull();
  });

  it("allows keys without a recognized test/live prefix", () => {
    expect(
      getDodoServerConfig(
        createEnv({
          DODO_PAYMENTS_API_KEY: "custom_api_key",
          DODO_PAYMENTS_ENVIRONMENT: "test_mode",
        }),
      ),
    ).toMatchObject({ environment: "test_mode" });
  });

  it("requires HTTPS for the production site URL", () => {
    expect(
      getDodoServerConfig(
        createEnv({ NEXT_PUBLIC_SITE_URL: "http://qr-studio.example" }),
      ),
    ).toBeNull();
  });
});
