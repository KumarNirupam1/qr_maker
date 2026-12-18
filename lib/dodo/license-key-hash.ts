import { createHash } from "node:crypto";

export function hashLicenseKey(licenseKey: string): string {
  return createHash("sha256").update(licenseKey, "utf8").digest("hex");
}
