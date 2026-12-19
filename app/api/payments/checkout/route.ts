import { randomUUID } from "node:crypto";

import { checkJsonPostRequest, NO_STORE_HEADERS, readJsonObject } from "@/lib/dodo/http";
import { getDodoRuntime } from "@/lib/dodo/client";
import { createPendingOrder, markOrderCheckoutFailed } from "@/lib/dodo/store";
import { getDodoProductId, isDodoProductMapConfigured } from "@/lib/dodo/product-map";
import {
  normalizeCheckoutIdempotencyKey,
  isCurrency,
  isPaidPlanId,
} from "@/lib/dodo/validation";
import type { Currency } from "@/lib/entitlements";

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

function isDodoCheckoutUrl(value: unknown, environment: string): value is string {
  if (typeof value !== "string") {
    return false;
  }

  try {
    const url = new URL(value);
    const allowedHost =
      environment === "live_mode"
        ? "checkout.dodopayments.com"
        : "test.checkout.dodopayments.com";
    return url.protocol === "https:" && url.hostname === allowedHost;
  } catch {
    return false;
  }
}

export async function POST(request: Request): Promise<Response> {
  const requestCheck = checkJsonPostRequest(request);
  if (requestCheck === "forbidden") {
    return jsonResponse({ error: "forbidden_origin" }, 403);
  }
  if (requestCheck === "unsupported_media_type") {
    return jsonResponse({ error: "expected_json" }, 415);
  }

  const body = await readJsonObject(request);
  const idempotencyKey = normalizeCheckoutIdempotencyKey(body?.idempotencyKey);
  if (
    !body ||
    !isPaidPlanId(body.plan) ||
    !isCurrency(body.currency) ||
    !idempotencyKey
  ) {
    return jsonResponse({ error: "invalid_checkout_request" }, 400);
  }

  const plan = body.plan;
  const currency: Currency = body.currency;
  const productId = getDodoProductId(plan, currency);
  const runtime = getDodoRuntime();
  if (
    !runtime ||
    !runtime.config.webhookKey ||
    !isDodoProductMapConfigured() ||
    !productId
  ) {
    return jsonResponse({ error: "checkout_not_configured" }, 503);
  }

  const orderId = `ord_${randomUUID().replace(/-/g, "")}`;
  const order = await createPendingOrder({
    id: orderId,
    idempotencyKey,
    plan,
    currency,
    productId,
  });
  if (!order) {
    return jsonResponse({ error: "idempotency_key_reused" }, 409);
  }

  if (order.status !== "pending") {
    return jsonResponse(
      {
        error:
          order.status === "succeeded"
            ? "already_purchased"
            : "checkout_not_retryable",
      },
      409,
    );
  }

  try {
    const returnUrl = new URL("/checkout/return", runtime.config.siteUrl);
    const cancelUrl = new URL("/pricing", runtime.config.siteUrl);
    cancelUrl.searchParams.set("checkout", "cancelled");
    cancelUrl.searchParams.set("currency", currency);
    const session = await runtime.client.checkoutSessions.create(
      {
        product_cart: [{ product_id: productId, quantity: 1 }],
        metadata: { order_id: order.id },
        return_url: returnUrl.toString(),
        cancel_url: cancelUrl.toString(),
        feature_flags: {
          allow_currency_selection: false,
          allow_discount_code: false,
        },
      },
      { idempotencyKey },
    );

    if (!isDodoCheckoutUrl(session.checkout_url, runtime.config.environment)) {
      await markOrderCheckoutFailed(order.id);
      console.error("Dodo checkout returned an unexpected hosted URL.");
      return jsonResponse({ error: "checkout_unavailable" }, 502);
    }

    return jsonResponse({ checkoutUrl: session.checkout_url });
  } catch (error) {
    await markOrderCheckoutFailed(order.id);
    console.error("Dodo checkout session creation failed.", {
      code:
        typeof error === "object" && error !== null && "status" in error
          ? `http_${String(error.status)}`
          : "unknown",
    });
    return jsonResponse({ error: "checkout_unavailable" }, 502);
  }
}
