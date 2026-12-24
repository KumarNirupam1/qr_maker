import type { CheckoutPlanId, Currency, PaidPlanId } from "@/lib/entitlements";

export const DODO_ORDER_STATUSES = [
  "pending",
  "processing",
  "succeeded",
  "failed",
  "cancelled",
  "refunded",
] as const;
export type DodoOrderStatus = (typeof DODO_ORDER_STATUSES)[number];

export const DODO_GRANT_STATUSES = [
  "Pending",
  "Delivered",
  "Failed",
  "Revoked",
] as const;
export type DodoGrantStatus = (typeof DODO_GRANT_STATUSES)[number];

export type DodoPaymentEventStatus =
  | "processing"
  | "succeeded"
  | "failed"
  | "cancelled";

export interface DodoLicenseGrantSnapshot {
  grantId: string;
  paymentId: string;
  customerId: string;
  entitlementId: string;
  licenseKeyId: string | null;
  licenseKey: string | null;
  status: DodoGrantStatus;
  providerUpdatedAt: string;
}

const DODO_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const PRINTABLE_KEY_PATTERN = /^[\x21-\x7E]+$/;
const CHECKOUT_IDEMPOTENCY_KEY_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isPaidPlanId(value: unknown): value is PaidPlanId {
  return value === "clean_qr" || value === "pro";
}

export function isCheckoutPlanId(value: unknown): value is CheckoutPlanId {
  return isPaidPlanId(value) || value === "pro_upgrade";
}

export function isCurrency(value: unknown): value is Currency {
  return value === "inr" || value === "usd";
}

export function isDodoOrderStatus(value: unknown): value is DodoOrderStatus {
  return (
    value === "pending" ||
    value === "processing" ||
    value === "succeeded" ||
    value === "failed" ||
    value === "cancelled" ||
    value === "refunded"
  );
}

export function isDodoGrantStatus(value: unknown): value is DodoGrantStatus {
  return (
    value === "Pending" ||
    value === "Delivered" ||
    value === "Failed" ||
    value === "Revoked"
  );
}

export function normalizeDodoId(
  value: unknown,
  maxLength = 200,
): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  if (
    normalized.length < 3 ||
    normalized.length > maxLength ||
    !DODO_ID_PATTERN.test(normalized)
  ) {
    return null;
  }

  return normalized;
}

export function normalizeLicenseKey(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  if (
    normalized.length < 6 ||
    normalized.length > 512 ||
    !PRINTABLE_KEY_PATTERN.test(normalized)
  ) {
    return null;
  }

  return normalized;
}

export function normalizeCheckoutIdempotencyKey(
  value: unknown,
): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  return CHECKOUT_IDEMPOTENCY_KEY_PATTERN.test(normalized)
    ? normalized
    : null;
}

export function normalizeTimestamp(
  value: unknown,
  fallback?: unknown,
): string | null {
  for (const candidate of [value, fallback]) {
    if (typeof candidate === "string" && candidate.trim()) {
      const parsed = Date.parse(candidate);
      if (Number.isFinite(parsed)) {
        return new Date(parsed).toISOString();
      }
    }
  }

  return null;
}

export function normalizeCurrencyCode(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  return /^[a-z]{3}$/.test(normalized) ? normalized : null;
}

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  if (
    normalized.length < 3 ||
    normalized.length > 320 ||
    !normalized.includes("@") ||
    /[\u0000-\u001f\u007f]/.test(normalized)
  ) {
    return null;
  }

  return normalized;
}

export function extractOrderIdCandidate(metadata: unknown): string | null {
  if (!isRecord(metadata)) {
    return null;
  }

  return normalizeDodoId(metadata.order_id, 64);
}

export function doesPaymentMatchOrder(
  payment: unknown,
  order: { currency: Currency; productId: string },
): boolean {
  if (!isRecord(payment) || typeof payment.currency !== "string") {
    return false;
  }

  const cart = payment.product_cart;
  if (!Array.isArray(cart) || cart.length !== 1) {
    return false;
  }

  const item: unknown = cart[0];
  if (!isRecord(item)) {
    return false;
  }

  if (item.product_id !== order.productId || item.quantity !== 1) {
    return false;
  }

  if (item.addons !== undefined && item.addons !== null) {
    if (!Array.isArray(item.addons) || item.addons.length > 0) {
      return false;
    }
  }

  return true;
}

export function toLicenseGrantSnapshot(
  grant: unknown,
  options: {
    statusOverride?: DodoGrantStatus;
    fallbackUpdatedAt?: string;
  } = {},
): DodoLicenseGrantSnapshot | null {
  if (!isRecord(grant)) {
    return null;
  }

  const grantId = normalizeDodoId(grant.id);
  const paymentId = normalizeDodoId(grant.payment_id);
  const customerId = normalizeDodoId(grant.customer_id);
  const entitlementId = normalizeDodoId(grant.entitlement_id);
  if (!grantId || !paymentId || !customerId || !entitlementId) {
    return null;
  }

  const status =
    options.statusOverride ??
    (isDodoGrantStatus(grant.status) ? grant.status : null);
  if (!status) {
    return null;
  }

  const providerUpdatedAt = normalizeTimestamp(
    grant.updated_at,
    options.fallbackUpdatedAt,
  );
  if (!providerUpdatedAt) {
    return null;
  }

  let licenseKeyId: string | null = null;
  let licenseKey: string | null = null;

  if (grant.license_key !== undefined && grant.license_key !== null) {
    if (!isRecord(grant.license_key)) {
      return null;
    }

    const normalizedKey = normalizeLicenseKey(grant.license_key.key);
    const normalizedKeyId = normalizeDodoId(grant.license_key.id);
    if (!normalizedKey || !normalizedKeyId) {
      return null;
    }

    licenseKey = normalizedKey;
    licenseKeyId = normalizedKeyId;
  }

  return {
    grantId,
    paymentId,
    customerId,
    entitlementId,
    licenseKeyId,
    licenseKey,
    status,
    providerUpdatedAt,
  };
}

export function getSafeErrorCode(error: unknown): string {
  if (isRecord(error)) {
    if (typeof error.code === "string") {
      return error.code;
    }
    if (typeof error.status === "number") {
      return `http_${error.status}`;
    }
  }

  return "unknown";
}
