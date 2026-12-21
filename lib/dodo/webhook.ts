import "server-only";

import type DodoPayments from "dodopayments";

import {
  claimWebhookEvent,
  findOrderForPayment,
  markOrderRefunded,
  mirrorLicenseGrant,
  revokeGrantsForPayment,
  updateOrderFromPayment,
  type DodoQueryable,
} from "@/lib/dodo/store";
import {
  doesPaymentMatchOrder,
  extractOrderIdCandidate,
  normalizeCurrencyCode,
  normalizeDodoId,
  normalizeEmail,
  normalizeTimestamp,
  toLicenseGrantSnapshot,
  type DodoPaymentEventStatus,
} from "@/lib/dodo/validation";

type DodoWebhookEvent = DodoPayments.UnwrapWebhookEvent;
type DodoPayment = DodoPayments.PaymentSucceededWebhookEvent["data"];

export interface DodoTransactionClient extends DodoQueryable {
  release(): void;
}

export interface DodoTransactionPool {
  connect(): Promise<DodoTransactionClient>;
}

async function applyPaymentEvent(
  client: DodoQueryable,
  payment: DodoPayment,
  paymentStatus: DodoPaymentEventStatus,
): Promise<void> {
  const paymentId = normalizeDodoId(payment.payment_id);
  if (!paymentId) {
    return;
  }

  const order = await findOrderForPayment(
    client,
    paymentId,
    extractOrderIdCandidate(payment.metadata),
  );
  if (!order || !doesPaymentMatchOrder(payment, order)) {
    return;
  }

  if (paymentStatus === "succeeded" && payment.refund_status === "full") {
    const refundedAt =
      normalizeTimestamp(payment.updated_at, payment.created_at) ??
      new Date().toISOString();
    await markOrderRefunded(client, paymentId, refundedAt);
    await revokeGrantsForPayment(client, paymentId, refundedAt);
    return;
  }

  const customer = payment.customer;
  await updateOrderFromPayment(client, {
    orderId: order.id,
    paymentId,
    targetStatus: paymentStatus,
    customerId: normalizeDodoId(customer.customer_id),
    customerEmail: normalizeEmail(customer.email),
    amountMinor:
      Number.isSafeInteger(payment.total_amount) && payment.total_amount >= 0
        ? payment.total_amount
        : null,
    paymentCurrency: normalizeCurrencyCode(payment.currency),
    settlementCurrency: normalizeCurrencyCode(payment.settlement_currency),
  });
}

async function applyWebhookEvent(
  client: DodoQueryable,
  event: DodoWebhookEvent,
): Promise<void> {
  switch (event.type) {
    case "payment.processing":
      await applyPaymentEvent(client, event.data, "processing");
      return;
    case "payment.succeeded":
      await applyPaymentEvent(client, event.data, "succeeded");
      return;
    case "payment.failed":
      await applyPaymentEvent(client, event.data, "failed");
      return;
    case "payment.cancelled":
      await applyPaymentEvent(client, event.data, "cancelled");
      return;
    case "refund.succeeded": {
      if (event.data.is_partial) {
        return;
      }

      const paymentId = normalizeDodoId(event.data.payment_id);
      if (!paymentId) {
        return;
      }

      const refundedAt =
        normalizeTimestamp(event.data.created_at, event.timestamp) ??
        new Date().toISOString();
      await markOrderRefunded(client, paymentId, refundedAt);
      await revokeGrantsForPayment(client, paymentId, refundedAt);
      return;
    }
    case "entitlement_grant.created":
    case "entitlement_grant.delivered":
    case "entitlement_grant.failed":
    case "entitlement_grant.revoked": {
      const statusOverride =
        event.type === "entitlement_grant.revoked"
          ? "Revoked"
          : event.type === "entitlement_grant.failed"
            ? "Failed"
            : undefined;
      const grant = toLicenseGrantSnapshot(event.data, {
        statusOverride,
        fallbackUpdatedAt: event.timestamp,
      });
      if (grant) {
        await mirrorLicenseGrant(client, grant);
      }
      return;
    }
    default:
      return;
  }
}

export async function processDodoWebhookEvent(
  pool: DodoTransactionPool,
  webhookId: string,
  event: DodoWebhookEvent,
): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const isNewEvent = await claimWebhookEvent(client, webhookId, event.type);
    if (isNewEvent) {
      await applyWebhookEvent(client, event);
    }
    await client.query("COMMIT");
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Dodo webhook transaction rollback failed.", {
        eventType: event.type,
        rollbackError,
      });
    }
    throw error;
  } finally {
    client.release();
  }
}
