import { APIError } from "dodopayments";

import { getDodoRuntime } from "@/lib/dodo/client";
import { checkJsonPostRequest, NO_STORE_HEADERS, readJsonObject } from "@/lib/dodo/http";
import { hashLicenseKey } from "@/lib/dodo/license-key-hash";
import { reconcileDodoPayment, type DodoReconcileResult } from "@/lib/dodo/reconcile";
import { findDeliveredPlanForKeyHash } from "@/lib/dodo/store";
import { normalizeDodoId, normalizeLicenseKey } from "@/lib/dodo/validation";

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

function isInvalidLicenseError(error: unknown): boolean {
  return (
    error instanceof APIError &&
    (error.status === 400 || error.status === 404 || error.status === 422)
  );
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
  const licenseKey = normalizeLicenseKey(body?.licenseKey);
  if (!licenseKey) {
    return jsonResponse({ error: "invalid_license_key" }, 400);
  }

  const licenseKeyHash = hashLicenseKey(licenseKey);
  const paymentId = normalizeDodoId(body?.paymentId);
  let plan = await findDeliveredPlanForKeyHash(licenseKeyHash);
  let reconciliation: DodoReconcileResult | null = null;

  if (!plan && paymentId) {
    try {
      reconciliation = await reconcileDodoPayment(paymentId);
    } catch {
      console.error("Dodo payment reconciliation failed.", {
        code: "database_or_network",
      });
      return jsonResponse({ error: "license_validation_unavailable" }, 503);
    }

    if (reconciliation === "refunded") {
      return jsonResponse({ valid: false }, 200);
    }

    plan = await findDeliveredPlanForKeyHash(licenseKeyHash);
  }

  const runtime = getDodoRuntime();
  if (!runtime) {
    return jsonResponse({ error: "license_validation_unavailable" }, 503);
  }

  try {
    const result = await runtime.client.licenses.validate({
      license_key: licenseKey,
    });

    if (!result.valid) {
      return jsonResponse({ valid: false }, 200);
    }

    if (plan) {
      return jsonResponse({ valid: true, plan }, 200);
    }

    if (reconciliation === "pending") {
      return jsonResponse({ valid: false, retryable: true }, 200);
    }

    if (reconciliation === "not_found" || reconciliation === "mismatch") {
      return jsonResponse({ valid: false }, 200);
    }

    return jsonResponse({ valid: false, retryable: true }, 200);
  } catch (error) {
    if (isInvalidLicenseError(error)) {
      return jsonResponse({ valid: false }, 200);
    }

    console.error("Dodo license validation failed.", {
      code:
        error instanceof APIError && typeof error.status === "number"
          ? `http_${error.status}`
          : "unknown",
    });
    return jsonResponse({ error: "license_validation_unavailable" }, 503);
  }
}
