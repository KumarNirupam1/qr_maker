import { getDodoRuntime } from "@/lib/dodo/client";
import { NO_STORE_HEADERS, readTextBody } from "@/lib/dodo/http";
import { getDatabasePool } from "@/lib/db";
import type DodoPayments from "dodopayments";
import { normalizeDodoId } from "@/lib/dodo/validation";
import { processDodoWebhookEvent } from "@/lib/dodo/webhook";

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

export async function POST(request: Request): Promise<Response> {
  const runtime = getDodoRuntime();
  if (!runtime || !runtime.config.webhookKey) {
    return jsonResponse({ error: "webhook_not_configured" }, 503);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > 262_144) {
    return jsonResponse({ error: "webhook_payload_too_large" }, 413);
  }

  const webhookIdHeader = request.headers.get("webhook-id") ?? "";
  const webhookId = normalizeDodoId(webhookIdHeader, 200);
  if (!webhookId) {
    return jsonResponse({ error: "invalid_webhook_headers" }, 400);
  }

  const rawBody = await readTextBody(request, 262_144);
  if (rawBody === null) {
    return jsonResponse({ error: "webhook_payload_too_large" }, 413);
  }

  let event: DodoPayments.UnwrapWebhookEvent;
  try {
    event = runtime.client.webhooks.unwrap(rawBody, {
      headers: {
        "webhook-id": webhookIdHeader,
        "webhook-signature":
          request.headers.get("webhook-signature") ?? "",
        "webhook-timestamp":
          request.headers.get("webhook-timestamp") ?? "",
      },
    });
  } catch {
    return jsonResponse({ error: "invalid_webhook_signature" }, 401);
  }

  try {
    await processDodoWebhookEvent(getDatabasePool(), webhookId, event);
    return jsonResponse({ received: true });
  } catch (error) {
    console.error("Dodo webhook processing failed.", {
      eventType: event.type,
      code:
        typeof error === "object" && error !== null && "code" in error
          ? String(error.code)
          : "unknown",
    });
    return jsonResponse({ error: "webhook_processing_failed" }, 500);
  }
}
