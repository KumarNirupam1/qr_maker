import "server-only";

import { APIError } from "dodopayments";
import type DodoPayments from "dodopayments";

import { getDodoRuntime } from "@/lib/dodo/client";
import { mirrorLicenseGrant, markOrderRefunded, revokeGrantsForPayment, findOrderForPayment, updateOrderFromPayment } from "@/lib/dodo/store";
import {
  doesPaymentMatchOrder,
  extractOrderIdCandidate,
  normalizeCurrencyCode,
  normalizeDodoId,
  normalizeEmail,
  normalizeTimestamp,
  toLicenseGrantSnapshot,
} from "@/lib/dodo/validation";
import { getDatabasePool } from "@/lib/db";

export type DodoReconcileResult =
  | "synced"
  | "pending"
  | "not_found"
  | "mismatch"
  | "refunded"
  | "unavailable";

function isNotFoundError(error: unknown): boolean {
  return error instanceof APIError && error.status === 404;
}

function getRefundTimestamp(payment: DodoPayments.Payment): string {
  return (
    normalizeTimestamp(payment.updated_at, payment.created_at) ??
    new Date().toISOString()
  );
}

async function mirrorPaymentGrants(
  customerId: string,
  paymentId: string,
): Promise<void> {
  const runtime = getDodoRuntime();
  if (!runtime) {
    return;
  }

  const grants = runtime.client.customers.listEntitlementGrants(customerId, {
    integration_type: "license_key",
  });

  for await (const grant of grants) {
    if (grant.payment_id !== paymentId) {
      continue;
    }

    const snapshot = toLicenseGrantSnapshot(grant);
    if (snapshot) {
      await mirrorLicenseGrant(getDatabasePool(), snapshot);
    }
  }
}

export async function reconcileDodoPayment(
  paymentIdValue: unknown,
): Promise<DodoReconcileResult> {
  const paymentId = normalizeDodoId(paymentIdValue);
  if (!paymentId) {
    return "not_found";
  }

  const runtime = getDodoRuntime();
  if (!runtime) {
    return "unavailable";
  }

  let payment: DodoPayments.Payment;
  try {
    payment = await runtime.client.payments.retrieve(paymentId);
  } catch (error) {
    return isNotFoundError(error) ? "not_found" : "unavailable";
  }

  if (payment.payment_id !== paymentId) {
    return "mismatch";
  }

  if (payment.status === "failed" || payment.status === "cancelled") {
    return "not_found";
  }

  if (payment.status !== "succeeded") {
    return "pending";
  }

  const customerId = normalizeDodoId(payment.customer.customer_id);
  if (!customerId) {
    return "mismatch";
  }

  const pool = getDatabasePool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const order = await findOrderForPayment(
      client,
      paymentId,
      extractOrderIdCandidate(payment.metadata),
    );

    if (!order) {
      await client.query("COMMIT");
      return "not_found";
    }

    if (!doesPaymentMatchOrder(payment, order)) {
      await client.query("COMMIT");
      return "mismatch";
    }

    if (order.status === "refunded" || payment.refund_status === "full") {
      const refundedAt = getRefundTimestamp(payment);
      await markOrderRefunded(client, paymentId, refundedAt);
      await revokeGrantsForPayment(client, paymentId, refundedAt);
      await client.query("COMMIT");
      return "refunded";
    }

    await updateOrderFromPayment(client, {
      orderId: order.id,
      paymentId,
      targetStatus: "succeeded",
      customerId,
      customerEmail: normalizeEmail(payment.customer.email),
      amountMinor:
        Number.isSafeInteger(payment.total_amount) &&
        payment.total_amount >= 0
          ? payment.total_amount
          : null,
      paymentCurrency: normalizeCurrencyCode(payment.currency),
      settlementCurrency: normalizeCurrencyCode(payment.settlement_currency),
    });

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }

  try {
    await mirrorPaymentGrants(customerId, paymentId);
  } catch (error) {
    console.error("Dodo entitlement grant reconciliation failed.", {
      code:
        error instanceof APIError && typeof error.status === "number"
          ? `http_${error.status}`
          : "unknown",
    });
  }

  return "synced";
}
