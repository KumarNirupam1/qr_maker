import "server-only";

import DodoPayments from "dodopayments";

import {
  getDodoServerConfig,
  type DodoServerConfig,
} from "@/lib/dodo/config";

export interface DodoRuntime {
  config: DodoServerConfig;
  client: DodoPayments;
}

export function getDodoRuntime(): DodoRuntime | null {
  const config = getDodoServerConfig();
  if (!config) {
    return null;
  }

  return {
    config,
    client: new DodoPayments({
      bearerToken: config.apiKey,
      webhookKey: config.webhookKey,
      environment: config.environment,
    }),
  };
}
