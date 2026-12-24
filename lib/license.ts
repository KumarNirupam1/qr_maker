import type { LicensePlan, PaidPlanId } from "@/lib/entitlements";

export const LICENSE_STORAGE_KEY = "qr-studio-license-v1";
export const LICENSE_EVENT = "qr-studio-license-change";

export interface StoredLicense {
  plan: PaidPlanId;
  licenseKey: string;
}

export type LicenseStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

function getBrowserStorage(): LicenseStorage | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function notifyLicenseChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(LICENSE_EVENT));
  }
}

export function parseStoredLicense(raw: string | null): StoredLicense | null {
  if (!raw) {
    return null;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!isRecord(parsed)) {
    return null;
  }

  const rawPlan = parsed.plan;
  const licenseKey = parsed.licenseKey;
  const plan =
    rawPlan === "kit"
      ? "pro"
      : rawPlan === "clean_qr" || rawPlan === "pro"
        ? rawPlan
        : null;

  if (!plan) {
    return null;
  }

  if (typeof licenseKey !== "string" || licenseKey.trim().length < 6) {
    return null;
  }

  return { plan, licenseKey: licenseKey.trim() };
}

export function readStoredLicense(
  storage: LicenseStorage | null = getBrowserStorage(),
): StoredLicense | null {
  if (!storage) {
    return null;
  }

  try {
    return parseStoredLicense(storage.getItem(LICENSE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function readPlanFromStorage(
  storage: LicenseStorage | null = getBrowserStorage(),
): LicensePlan {
  return readStoredLicense(storage)?.plan ?? "free";
}

export function serializeStoredLicense(license: StoredLicense): string {
  return JSON.stringify({
    plan: license.plan,
    licenseKey: license.licenseKey.trim(),
  });
}

export function saveStoredLicense(
  license: StoredLicense,
  storage: LicenseStorage | null = getBrowserStorage(),
): void {
  if (!storage) {
    return;
  }

  try {
    storage.setItem(LICENSE_STORAGE_KEY, serializeStoredLicense(license));
    notifyLicenseChange();
  } catch {
    return;
  }
}

export function clearStoredLicense(
  storage: LicenseStorage | null = getBrowserStorage(),
): void {
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(LICENSE_STORAGE_KEY);
    notifyLicenseChange();
  } catch {
    return;
  }
}
