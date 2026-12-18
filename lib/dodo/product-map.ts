import type { Currency, PaidPlanId } from "@/lib/entitlements";

type ProductEnvironment = Readonly<Record<string, string | undefined>>;

export const DODO_PRODUCT_ENV_NAMES = {
  pro: {
    inr: "DODO_PRODUCT_PRO_INR",
    usd: "DODO_PRODUCT_PRO_USD",
  },
  kit: {
    inr: "DODO_PRODUCT_KIT_INR",
    usd: "DODO_PRODUCT_KIT_USD",
  },
} as const satisfies Record<PaidPlanId, Record<Currency, string>>;

const PAID_PLANS: readonly PaidPlanId[] = ["pro", "kit"];
const CURRENCIES: readonly Currency[] = ["inr", "usd"];
const PRODUCT_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{1,199}$/;

function readProductId(
  env: ProductEnvironment,
  envName: string,
): string | null {
  const value = env[envName]?.trim();
  if (!value || !PRODUCT_ID_PATTERN.test(value)) {
    return null;
  }
  return value;
}

export function getDodoProductId(
  plan: PaidPlanId,
  currency: Currency,
  env: ProductEnvironment = process.env,
): string | null {
  const productId = readProductId(env, DODO_PRODUCT_ENV_NAMES[plan][currency]);
  if (!productId) {
    return null;
  }

  let matches = 0;
  for (const candidatePlan of PAID_PLANS) {
    for (const candidateCurrency of CURRENCIES) {
      const candidateId = readProductId(
        env,
        DODO_PRODUCT_ENV_NAMES[candidatePlan][candidateCurrency],
      );
      if (candidateId === productId) {
        matches += 1;
      }
    }
  }

  return matches === 1 ? productId : null;
}

export function isDodoProductMapConfigured(
  env: ProductEnvironment = process.env,
): boolean {
  const productIds: string[] = [];

  for (const plan of PAID_PLANS) {
    for (const currency of CURRENCIES) {
      const productId = readProductId(
        env,
        DODO_PRODUCT_ENV_NAMES[plan][currency],
      );
      if (!productId) {
        return false;
      }
      productIds.push(productId);
    }
  }

  return new Set(productIds).size === productIds.length;
}
