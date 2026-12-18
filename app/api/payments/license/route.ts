import { getDodoRuntime } from "@/lib/dodo/client";
import { checkJsonPostRequest, NO_STORE_HEADERS, readJsonObject } from "@/lib/dodo/http";
import { hashLicenseKey } from "@/lib/dodo/license-key-hash";
import { findDeliveredPlanForKeyHash } from "@/lib/dodo/store";
import { normalizeLicenseKey } from "@/lib/dodo/validation";

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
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

  const plan = await findDeliveredPlanForKeyHash(hashLicenseKey(licenseKey));
  if (!plan) {
    return jsonResponse({ valid: false }, 200);
  }

  const runtime = getDodoRuntime();
  if (!runtime) {
    return jsonResponse({ error: "license_validation_unavailable" }, 503);
  }

  try {
    const result = await runtime.client.licenses.validate({
      license_key: licenseKey,
    });

    return jsonResponse({
      valid: result.valid,
      ...(result.valid ? { plan } : {}),
    });
  } catch (error) {
    console.error("Dodo license validation failed.", {
      code:
        typeof error === "object" && error !== null && "status" in error
          ? `http_${String(error.status)}`
          : "unknown",
    });
    return jsonResponse({ error: "license_validation_unavailable" }, 503);
  }
}
