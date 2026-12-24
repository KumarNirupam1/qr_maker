"use client";

import { useEffect, useState } from "react";

import type { LicensePlan } from "@/lib/entitlements";
import { isRecord } from "@/lib/dodo/validation";
import {
  clearStoredLicense,
  LICENSE_EVENT,
  readStoredLicense,
} from "@/lib/license";

function isLicensePlan(value: unknown): value is Exclude<LicensePlan, "free"> {
  return value === "clean_qr" || value === "pro";
}

export function useLicensePlan(): LicensePlan {
  const [plan, setPlan] = useState<LicensePlan>("free");

  useEffect(() => {
    let active = true;

    const sync = async () => {
      const license = readStoredLicense();
      if (!license) {
        if (active) {
          setPlan("free");
        }
        return;
      }

      if (active) {
        setPlan("free");
      }

      try {
        const response = await fetch("/api/payments/license", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ licenseKey: license.licenseKey }),
        });
        if (!response.ok) {
          return;
        }

        const result: unknown = await response.json();
        if (!isRecord(result) || typeof result.valid !== "boolean") {
          return;
        }

        if (!result.valid) {
          if (result.retryable !== true) {
            clearStoredLicense();
          }
          return;
        }

        const latestLicense = readStoredLicense();
        if (
          active &&
          latestLicense?.licenseKey === license.licenseKey &&
          isLicensePlan(result.plan)
        ) {
          setPlan(result.plan);
        }
      } catch {
        if (active) {
          setPlan("free");
        }
      }
    };

    const handleLicenseChange = () => {
      void sync();
    };

    void sync();
    window.addEventListener("storage", handleLicenseChange);
    window.addEventListener(LICENSE_EVENT, handleLicenseChange);

    return () => {
      active = false;
      window.removeEventListener("storage", handleLicenseChange);
      window.removeEventListener(LICENSE_EVENT, handleLicenseChange);
    };
  }, []);

  return plan;
}
