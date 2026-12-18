import {
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";

const CLAIM_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function createOrderId(): string {
  return randomUUID();
}

export function createClaimToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashClaimToken(claimToken: string): string {
  return createHash("sha256").update(claimToken, "utf8").digest("hex");
}

export function isClaimToken(value: unknown): value is string {
  return typeof value === "string" && CLAIM_TOKEN_PATTERN.test(value);
}
