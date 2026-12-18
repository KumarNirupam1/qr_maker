export const REDACTED_AUDIT_VALUE = "[redacted]";

const SENSITIVE_KEY_PATTERN =
  /(pass(word|wd|phrase)?|secret|token|cookie|authorization|api[-_]?key|credential|payload|logo|image|data[-_]?url|session|email|ssn|card)/i;

const MAX_DEPTH = 2;
const MAX_KEYS = 20;
const MAX_STRING_LENGTH = 240;

export type SanitizedAuditValue =
  | string
  | number
  | boolean
  | null
  | SanitizedAuditValue[]
  | { [key: string]: SanitizedAuditValue };

export function sanitizeAuditMetadata(
  input: Record<string, unknown> | null | undefined,
): Record<string, SanitizedAuditValue> {
  const result: Record<string, SanitizedAuditValue> = {};
  if (!input) {
    return result;
  }

  let keyCount = 0;
  for (const [rawKey, value] of Object.entries(input)) {
    if (keyCount >= MAX_KEYS) {
      break;
    }
    keyCount += 1;
    const key = rawKey.slice(0, 80);
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      result[key] = REDACTED_AUDIT_VALUE;
      continue;
    }
    result[key] = sanitizeValue(value, 1);
  }
  return result;
}

function sanitizeValue(value: unknown, depth: number): SanitizedAuditValue {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    return value.length > MAX_STRING_LENGTH
      ? `${value.slice(0, MAX_STRING_LENGTH)}…`
      : value;
  }
  if (depth >= MAX_DEPTH) {
    return REDACTED_AUDIT_VALUE;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 10).map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const nested: Record<string, SanitizedAuditValue> = {};
    let count = 0;
    for (const [key, nestedValue] of Object.entries(
      value as Record<string, unknown>,
    )) {
      if (count >= MAX_KEYS) {
        break;
      }
      count += 1;
      const safeKey = key.slice(0, 80);
      nested[safeKey] = SENSITIVE_KEY_PATTERN.test(safeKey)
        ? REDACTED_AUDIT_VALUE
        : sanitizeValue(nestedValue, depth + 1);
    }
    return nested;
  }
  return REDACTED_AUDIT_VALUE;
}
