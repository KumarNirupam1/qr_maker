import { describe, expect, it } from "vitest";

import {
  FREE_PROOF_SIZE,
  canExportFormat,
  getDefaultPngSize,
  getPlan,
  getPngExportSizes,
  getPrice,
  isPaidPlan,
  isPlanId,
  normalizePlan,
} from "@/lib/entitlements";
import {
  LICENSE_STORAGE_KEY,
  clearStoredLicense,
  parseStoredLicense,
  readPlanFromStorage,
  readStoredLicense,
  saveStoredLicense,
  serializeStoredLicense,
  type LicenseStorage,
} from "@/lib/license";

function createMemoryStorage(): LicenseStorage {
  const values = new Map<string, string>();

  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => {
      values.delete(key);
    },
  };
}

describe("plan entitlements", () => {
  it("locks USD-only launch prices", () => {
    expect(getPrice("free", "usd")).toBe(0);
    expect(getPrice("free", "inr")).toBe(0);
    expect(getPrice("pro", "usd")).toBe(12);
    expect(getPrice("pro", "inr")).toBe(12);
    expect(getPrice("kit", "usd")).toBe(29);
    expect(getPrice("kit", "inr")).toBe(29);
  });

  it("gives free users only a watermarked 800px PNG proof", () => {
    const free = getPlan("free");

    expect(free.watermark).toBe(true);
    expect(free.svg).toBe(false);
    expect(free.pdf).toBe(false);
    expect(getPngExportSizes("free")).toEqual([FREE_PROOF_SIZE]);
    expect(getDefaultPngSize("free")).toBe(FREE_PROOF_SIZE);
    expect(canExportFormat("free", "png")).toBe(true);
    expect(canExportFormat("free", "jpg")).toBe(false);
    expect(canExportFormat("free", "svg")).toBe(false);
    expect(canExportFormat("free", "pdf")).toBe(false);
  });

  it("gives paid plans clean PNG, JPG, SVG, and PDF exports", () => {
    for (const plan of ["pro", "kit"] as const) {
      const entitlements = getPlan(plan);

      expect(isPaidPlan(plan)).toBe(true);
      expect(entitlements.watermark).toBe(false);
      expect(entitlements.svg).toBe(true);
      expect(entitlements.pdf).toBe(true);
      expect(entitlements.aiPrompts).toBe(0);
      expect(getPngExportSizes(plan)).toEqual([1024, 2048]);
      expect(getDefaultPngSize(plan)).toBe(2048);
      expect(canExportFormat(plan, "png")).toBe(true);
      expect(canExportFormat(plan, "jpg")).toBe(true);
      expect(canExportFormat(plan, "svg")).toBe(true);
      expect(canExportFormat(plan, "pdf")).toBe(true);
    }

    expect(getPlan("kit").printKits).toBe(true);
    expect(getPlan("pro").printKits).toBe(false);
    expect(getPlan("kit").fullCatalog).toBe(true);
    expect(getPlan("pro").fullCatalog).toBe(false);
    expect(getPlan("free").fullCatalog).toBe(false);
  });

  it("falls back to free for invalid or missing plan values", () => {
    expect(isPlanId("pro")).toBe(true);
    expect(isPlanId("business")).toBe(false);
    expect(isPlanId(null)).toBe(false);
    expect(normalizePlan("kit")).toBe("kit");
    expect(normalizePlan("unknown")).toBe("free");
    expect(normalizePlan(undefined)).toBe("free");
  });
});

describe("stored licence", () => {
  it("parses only paid plans with a non-trivial licence key", () => {
    expect(
      parseStoredLicense(
        JSON.stringify({ plan: "pro", licenseKey: "license_123456" }),
      ),
    ).toEqual({ plan: "pro", licenseKey: "license_123456" });
    expect(
      parseStoredLicense(
        JSON.stringify({ plan: "free", licenseKey: "license_123456" }),
      ),
    ).toBeNull();
    expect(
      parseStoredLicense(JSON.stringify({ plan: "pro", licenseKey: "abc" })),
    ).toBeNull();
    expect(parseStoredLicense("not-json")).toBeNull();
    expect(parseStoredLicense(null)).toBeNull();
  });

  it("saves, reads, clears, and falls back to free", () => {
    const storage = createMemoryStorage();

    expect(readPlanFromStorage(storage)).toBe("free");
    expect(readStoredLicense(storage)).toBeNull();

    const license = { plan: "kit" as const, licenseKey: " license_abcdef " };
    const serialized = serializeStoredLicense(license);

    expect(JSON.parse(serialized)).toEqual({
      plan: "kit",
      licenseKey: "license_abcdef",
    });

    saveStoredLicense(license, storage);
    expect(storage.getItem(LICENSE_STORAGE_KEY)).toBe(serialized);
    expect(readStoredLicense(storage)).toEqual({
      plan: "kit",
      licenseKey: "license_abcdef",
    });
    expect(readPlanFromStorage(storage)).toBe("kit");

    clearStoredLicense(storage);
    expect(readStoredLicense(storage)).toBeNull();
    expect(readPlanFromStorage(storage)).toBe("free");
  });

  it("returns free when storage access throws", () => {
    const storage: LicenseStorage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };

    expect(readPlanFromStorage(storage)).toBe("free");
    expect(() =>
      saveStoredLicense({ plan: "pro", licenseKey: "license_123456" }, storage),
    ).not.toThrow();
    expect(() => clearStoredLicense(storage)).not.toThrow();
  });
});
