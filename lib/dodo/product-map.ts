import type { CheckoutPlanId, Currency, PaidPlanId } from "@/lib/entitlements";

type ProductEnvironment = Readonly<Record<string, string | undefined>>;

export const DODO_PRODUCT_ENV_NAMES = {
  clean_qr: {
    usd: "DODO_PRODUCT_CLEAN_QR_USD",
  },
  pro: {
    usd: "DODO_PRODUCT_PRO_USD",
  },
  pro_upgrade: {
    usd: "DODO_PRODUCT_PRO_UPGRADE_USD",
  },
} as const satisfies Record<
  CheckoutPlanId,
  Partial<Record<Currency, string>> & { readonly usd: string }
>;

const PAID_PLANS: readonly PaidPlanId[] = ["clean_qr", "pro"];
const PRODUCT_ENV_KEYS = ["clean_qr", "pro", "pro_upgrade"] as const;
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
  plan: CheckoutPlanId,
  currency: Currency = "usd",
  env: ProductEnvironment = process.env,
): string | null {
  if (currency !== "usd") {
    return null;
  }

  const productId = readProductId(env, DODO_PRODUCT_ENV_NAMES[plan].usd);
  if (!productId) {
    return null;
  }

  let matches = 0;
  for (const candidateKey of PRODUCT_ENV_KEYS) {
    const candidateId = readProductId(
      env,
      DODO_PRODUCT_ENV_NAMES[candidateKey].usd,
    );
    if (candidateId === productId) {
      matches += 1;
    }
  }

  return matches === 1 ? productId : null;
}

export function isDodoProductMapConfigured(
  env: ProductEnvironment = process.env,
): boolean {
  const productIds: string[] = [];

  for (const plan of PAID_PLANS) {
    const productId = readProductId(env, DODO_PRODUCT_ENV_NAMES[plan].usd);
    if (!productId) {
      return false;
    }
    productIds.push(productId);
  }

  const upgradeId = readProductId(env, DODO_PRODUCT_ENV_NAMES.pro_upgrade.usd);
  if (upgradeId) {
    productIds.push(upgradeId);
  }

  return new Set(productIds).size === productIds.length;
}
