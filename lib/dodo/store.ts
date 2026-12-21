import "server-only";

import { hashLicenseKey } from "@/lib/dodo/license-key-hash";
import type { Currency, PaidPlanId } from "@/lib/entitlements";
import { getDatabasePool } from "@/lib/db";
import {
  isCurrency,
  isDodoOrderStatus,
  isPaidPlanId,
  isRecord,
  type DodoLicenseGrantSnapshot,
  type DodoOrderStatus,
  type DodoPaymentEventStatus,
} from "@/lib/dodo/validation";

export interface DodoQueryable {
  query(
    text: string,
    values?: unknown[],
  ): Promise<{ rows: unknown[]; rowCount: number | null }>;
}

export interface DodoOrderContext {
  id: string;
  status: DodoOrderStatus;
  plan: PaidPlanId;
  currency: Currency;
  productId: string;
  paymentId: string | null;
  customerId: string | null;
  payment_currency: string | null;
  settlement_currency: string | null;
  upgrade_source_license_hash: string | null;
}

const ORDER_COLUMNS =
  "id, status, plan, currency, product_id, payment_id, customer_id, payment_currency, settlement_currency, upgrade_source_license_hash";

function mapOrderRow(row: unknown): DodoOrderContext | null {
  if (!isRecord(row)) {
    return null;
  }

  const id = typeof row.id === "string" ? row.id : null;
  const productId =
    typeof row.product_id === "string" ? row.product_id : null;
  const paymentId =
    typeof row.payment_id === "string" ? row.payment_id : null;
  const customerId =
    typeof row.customer_id === "string" ? row.customer_id : null;
  const payment_currency =
    typeof row.payment_currency === "string"
      ? row.payment_currency.toLowerCase()
      : null;
  const settlement_currency =
    typeof row.settlement_currency === "string"
      ? row.settlement_currency.toLowerCase()
      : null;
  const upgrade_source_license_hash =
    typeof row.upgrade_source_license_hash === "string"
      ? row.upgrade_source_license_hash
      : null;

  if (
    !id ||
    !productId ||
    !isDodoOrderStatus(row.status) ||
    !isPaidPlanId(row.plan) ||
    !isCurrency(row.currency)
  ) {
    return null;
  }

  return {
    id,
    status: row.status,
    plan: row.plan,
    currency: row.currency,
    productId,
    paymentId,
    customerId,
    payment_currency,
    settlement_currency,
    upgrade_source_license_hash,
  };
}

export async function createPendingOrder(
  input: {
    id: string;
    idempotencyKey: string;
    plan: PaidPlanId;
    currency: Currency;
    productId: string;
    upgradeSourceLicenseHash?: string | null;
  },
  db: DodoQueryable = getDatabasePool(),
): Promise<DodoOrderContext | null> {
  const inserted = await db.query(
    `INSERT INTO dodo_order (
       id, checkout_request_key, plan, currency, product_id, payment_currency, settlement_currency, upgrade_source_license_hash
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (checkout_request_key) DO NOTHING
     RETURNING ${ORDER_COLUMNS}`,
    [
      input.id,
      input.idempotencyKey,
      input.plan,
      input.currency,
      input.productId,
      input.currency,
      input.currency,
      input.upgradeSourceLicenseHash ?? null,
    ],
  );

  if (inserted.rows.length > 0) {
    const order = mapOrderRow(inserted.rows[0]);
    if (!order) {
      throw new Error("Inserted Dodo checkout order could not be read.");
    }
    return order;
  }

  const existingResult = await db.query(
    `SELECT ${ORDER_COLUMNS}
     FROM dodo_order
     WHERE checkout_request_key = $1`,
    [input.idempotencyKey],
  );
  const existingOrder = mapOrderRow(existingResult.rows[0]);
  if (!existingOrder) {
    throw new Error("Existing Dodo checkout order could not be read.");
  }

  if (
    existingOrder.plan !== input.plan ||
    existingOrder.currency !== input.currency ||
    existingOrder.productId !== input.productId ||
    existingOrder.upgrade_source_license_hash !==
      (input.upgradeSourceLicenseHash ?? null)
  ) {
    return null;
  }

  return existingOrder;
}

export async function markOrderCheckoutFailed(
  orderId: string,
  db: DodoQueryable = getDatabasePool(),
): Promise<void> {
  await db.query(
    `UPDATE dodo_order
     SET status = 'failed', updated_at = now()
     WHERE id = $1 AND status = 'pending'`,
    [orderId],
  );
}

export async function claimWebhookEvent(
  client: DodoQueryable,
  webhookId: string,
  eventType: string,
): Promise<boolean> {
  const result = await client.query(
    `INSERT INTO dodo_webhook_event (webhook_id, event_type)
     VALUES ($1, $2)
     ON CONFLICT (webhook_id) DO NOTHING
     RETURNING webhook_id`,
    [webhookId, eventType],
  );

  return result.rows.length > 0;
}

export async function findOrderForPayment(
  client: DodoQueryable,
  paymentId: string,
  candidateOrderId: string | null,
): Promise<DodoOrderContext | null> {
  const byPayment = await client.query(
    `SELECT ${ORDER_COLUMNS}
     FROM dodo_order
     WHERE payment_id = $1
     FOR UPDATE`,
    [paymentId],
  );

  if (byPayment.rows.length > 0) {
    return mapOrderRow(byPayment.rows[0]);
  }

  if (!candidateOrderId) {
    return null;
  }

  const byOrderId = await client.query(
    `SELECT ${ORDER_COLUMNS}
     FROM dodo_order
     WHERE id = $1
     FOR UPDATE`,
    [candidateOrderId],
  );

  if (byOrderId.rows.length === 0) {
    return null;
  }

  const order = mapOrderRow(byOrderId.rows[0]);
  if (!order) {
    return null;
  }

  if (order.paymentId !== null && order.paymentId !== paymentId) {
    return null;
  }

  return order;
}

export async function updateOrderFromPayment(
  client: DodoQueryable,
  input: {
    orderId: string;
    paymentId: string;
    targetStatus: DodoPaymentEventStatus;
    customerId: string | null;
    customerEmail: string | null;
    amountMinor: number | null;
    paymentCurrency: string | null;
    settlementCurrency: string | null;
  },
): Promise<void> {
  await client.query(
    `UPDATE dodo_order
     SET status = CASE
           WHEN status = 'refunded'
             OR EXISTS (
               SELECT 1
               FROM dodo_payment_refund
               WHERE payment_id = $2
             )
             THEN 'refunded'
           WHEN $3 = 'succeeded' THEN 'succeeded'
           WHEN $3 = 'processing' AND status = 'pending' THEN 'processing'
           WHEN $3 = 'failed' AND status IN ('pending', 'processing') THEN 'failed'
           WHEN $3 = 'cancelled' AND status IN ('pending', 'processing') THEN 'cancelled'
           ELSE status
         END,
         payment_id = $2,
         customer_id = COALESCE($4, customer_id),
         customer_email = COALESCE($5, customer_email),
         amount_minor = COALESCE($6, amount_minor),
         payment_currency = COALESCE($7, payment_currency),
         settlement_currency = COALESCE($8, settlement_currency),
         paid_at = CASE
           WHEN $3 = 'succeeded' THEN COALESCE(paid_at, now())
           ELSE paid_at
         END,
         updated_at = now()
     WHERE id = $1 AND status <> 'refunded'`,
    [
      input.orderId,
      input.paymentId,
      input.targetStatus,
      input.customerId,
      input.customerEmail,
      input.amountMinor,
      input.paymentCurrency,
      input.settlementCurrency,
    ],
  );
}

export async function mirrorLicenseGrant(
  db: DodoQueryable,
  grant: DodoLicenseGrantSnapshot,
): Promise<void> {
  await db.query(
    `INSERT INTO dodo_license_grant (
       grant_id,
       payment_id,
       customer_id,
       entitlement_id,
       license_key_id,
       license_key_hash,
       status,
       provider_updated_at,
       synced_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::timestamptz, now())
     ON CONFLICT (grant_id) DO UPDATE SET
       payment_id = COALESCE(EXCLUDED.payment_id, dodo_license_grant.payment_id),
       customer_id = EXCLUDED.customer_id,
       entitlement_id = EXCLUDED.entitlement_id,
       license_key_id = COALESCE(
         EXCLUDED.license_key_id,
         dodo_license_grant.license_key_id
       ),
       license_key_hash = COALESCE(
         EXCLUDED.license_key_hash,
         dodo_license_grant.license_key_hash
       ),
       status = CASE
         WHEN EXCLUDED.provider_updated_at > dodo_license_grant.provider_updated_at
           THEN EXCLUDED.status
         WHEN EXCLUDED.provider_updated_at = dodo_license_grant.provider_updated_at
           AND EXCLUDED.status = 'Revoked'
           AND dodo_license_grant.status <> 'Revoked'
           THEN 'Revoked'
         ELSE dodo_license_grant.status
       END,
       provider_updated_at = GREATEST(
         dodo_license_grant.provider_updated_at,
         EXCLUDED.provider_updated_at
       ),
       synced_at = now()`,
    [
      grant.grantId,
      grant.paymentId,
      grant.customerId,
      grant.entitlementId,
      grant.licenseKeyId,
      grant.licenseKey ? hashLicenseKey(grant.licenseKey) : null,
      grant.status,
      grant.providerUpdatedAt,
    ],
  );
}

export async function markOrderRefunded(
  db: DodoQueryable,
  paymentId: string,
  refundedAt: string,
): Promise<void> {
  await db.query(
    `INSERT INTO dodo_payment_refund (payment_id, refunded_at)
     VALUES ($1, $2::timestamptz)
     ON CONFLICT (payment_id) DO UPDATE SET
       refunded_at = GREATEST(dodo_payment_refund.refunded_at, EXCLUDED.refunded_at)`,
    [paymentId, refundedAt],
  );
  await db.query(
    `UPDATE dodo_order
     SET status = 'refunded', updated_at = now()
     WHERE payment_id = $1`,
    [paymentId],
  );
}

export async function revokeGrantsForPayment(
  db: DodoQueryable,
  paymentId: string,
  revokedAt: string,
): Promise<void> {
  await db.query(
    `UPDATE dodo_license_grant
     SET status = 'Revoked',
         provider_updated_at = GREATEST(provider_updated_at, $2::timestamptz),
         synced_at = now()
     WHERE payment_id = $1`,
    [paymentId, revokedAt],
  );
}

export async function hasSucceededUpgradeForSourceLicenseHash(
  sourceLicenseHash: string,
  db: DodoQueryable = getDatabasePool(),
): Promise<boolean> {
  const result = await db.query(
    `SELECT 1
     FROM dodo_order
     WHERE upgrade_source_license_hash = $1
       AND status = 'succeeded'
     LIMIT 1`,
    [sourceLicenseHash],
  );

  return result.rows.length > 0;
}

export async function findDeliveredPlanForKeyHash(
  licenseKeyHash: string,
  db: DodoQueryable = getDatabasePool(),
): Promise<PaidPlanId | null> {
  const result = await db.query(
    `SELECT o.plan
     FROM dodo_license_grant g
     JOIN dodo_order o ON o.payment_id = g.payment_id
     WHERE g.license_key_hash = $1
       AND g.status = 'Delivered'
       AND o.status = 'succeeded'
     ORDER BY g.provider_updated_at DESC, g.grant_id DESC
     LIMIT 1`,
    [licenseKeyHash],
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];
  if (!isRecord(row) || !isPaidPlanId(row.plan)) {
    return null;
  }

  return row.plan;
}
