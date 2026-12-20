import "server-only";

import { getSiteUrl } from "@/lib/site-url";

export type DodoEnvironment = "test_mode" | "live_mode";

export interface DodoServerConfig {
  apiKey: string;
  webhookKey: string | null;
  environment: DodoEnvironment;
  siteUrl: URL;
}

interface DodoConfigEnv {
  DODO_PAYMENTS_API_KEY?: string;
  DODO_PAYMENTS_WEBHOOK_KEY?: string;
  DODO_PAYMENTS_ENVIRONMENT?: string;
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  NODE_ENV?: string;
}

export function getDodoServerConfig(
  env: DodoConfigEnv = process.env,
): DodoServerConfig | null {
  const apiKey = env.DODO_PAYMENTS_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  let siteUrl: URL | undefined;
  try {
    siteUrl = getSiteUrl(env);
  } catch {
    return null;
  }

  if (!siteUrl) {
    return null;
  }

  if (env.NODE_ENV === "production" && siteUrl.protocol !== "https:") {
    return null;
  }

  const environment: DodoEnvironment =
    env.DODO_PAYMENTS_ENVIRONMENT?.trim() === "live_mode"
      ? "live_mode"
      : "test_mode";

  const keyEnvironment = apiKey.startsWith("dodo_test_")
    ? "test_mode"
    : apiKey.startsWith("dodo_live_")
      ? "live_mode"
      : null;
  if (keyEnvironment && keyEnvironment !== environment) {
    return null;
  }

  const webhookKey = env.DODO_PAYMENTS_WEBHOOK_KEY?.trim() || null;

  return { apiKey, webhookKey, environment, siteUrl };
}
