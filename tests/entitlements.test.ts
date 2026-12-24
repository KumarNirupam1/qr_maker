import { describe, expect, it } from "vitest";

import {
  CUSTOM_PNG_MAX_SIZE,
  FREE_MAX_PNG_SIZE,
  FREE_PNG_SIZES,
  PAID_PNG_SIZES,
  canExportFormat,
  canExportPngSize,
  canUseArtisticStyles,
  canUsePremiumFrames,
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
  it("locks USD-only three-tier prices", () => {
    expect(getPrice("free", "usd")).toBe(0);
    expect(getPrice("free", "inr")).toBe(0);
    expect(getPrice("clean_qr", "usd")).toBe(4.99);
    expect(getPrice("clean_qr", "inr")).toBe(4.99);
    expect(getPrice("pro", "usd")).toBe(12);
    expect(getPrice("pro", "inr")).toBe(12);
  });

  it("gives free users a watermarked proof PNG up to 1000px", () => {
    const free = getPlan("free");

    expect(free.watermark).toBe(true);
    expect(free.svg).toBe(false);
    expect(free.jpg).toBe(false);
    expect(free.pdf).toBe(false);
    expect(free.artisticStyles).toBe(false);
    expect(free.premiumFrames).toBe(false);
    expect(getPngExportSizes("free")).toEqual(FREE_PNG_SIZES);
    expect(getDefaultPngSize("free")).toBe(FREE_MAX_PNG_SIZE);
    expect(canExportFormat("free", "png")).toBe(true);
    expect(canExportFormat("free", "jpg")).toBe(false);
    expect(canExportFormat("free", "svg")).toBe(false);
    expect(canExportFormat("free", "pdf")).toBe(false);
    expect(canExportPngSize("free", 1000)).toBe(true);
    expect(canExportPngSize("free", 2000)).toBe(false);
    expect(canExportPngSize("free", 1500)).toBe(false);
  });

  it("gives Clean QR clean PNG, JPG, SVG, and custom sizes up to 4096", () => {
    const clean = getPlan("clean_qr");

    expect(isPaidPlan("clean_qr")).toBe(true);
    expect(clean.watermark).toBe(false);
    expect(clean.svg).toBe(true);
    expect(clean.jpg).toBe(true);
    expect(clean.pdf).toBe(false);
    expect(clean.artisticStyles).toBe(false);
    expect(clean.premiumFrames).toBe(false);
    expect(clean.collectionZip).toBe(false);
    expect(clean.aiPrompts).toBe(0);
    expect(getPngExportSizes("clean_qr")).toEqual(PAID_PNG_SIZES);
    expect(getDefaultPngSize("clean_qr")).toBe(2000);
    expect(canExportFormat("clean_qr", "png")).toBe(true);
    expect(canExportFormat("clean_qr", "jpg")).toBe(true);
    expect(canExportFormat("clean_qr", "svg")).toBe(true);
    expect(canExportFormat("clean_qr", "pdf")).toBe(false);
    expect(canExportPngSize("clean_qr", 2000)).toBe(true);
    expect(canExportPngSize("clean_qr", 3000)).toBe(true);
    expect(canExportPngSize("clean_qr", CUSTOM_PNG_MAX_SIZE)).toBe(true);
    expect(canExportPngSize("clean_qr", CUSTOM_PNG_MAX_SIZE + 1)).toBe(false);
    expect(canUseArtisticStyles("clean_qr")).toBe(false);
    expect(canUsePremiumFrames("clean_qr")).toBe(false);
  });

  it("gives Pro everything in Clean QR plus PDF, artistic styles, and print kits", () => {
    const pro = getPlan("pro");

    expect(isPaidPlan("pro")).toBe(true);
    expect(pro.watermark).toBe(false);
    expect(pro.svg).toBe(true);
    expect(pro.jpg).toBe(true);
    expect(pro.pdf).toBe(true);
    expect(pro.artisticStyles).toBe(true);
    expect(pro.premiumFrames).toBe(true);
    expect(pro.printKits).toBe(true);
    expect(pro.fullCatalog).toBe(true);
    expect(pro.collectionZip).toBe(true);
    expect(pro.aiPrompts).toBe(0);
    expect(getPngExportSizes("pro")).toEqual(PAID_PNG_SIZES);
    expect(getDefaultPngSize("pro")).toBe(2000);
    expect(canExportFormat("pro", "png")).toBe(true);
    expect(canExportFormat("pro", "jpg")).toBe(true);
    expect(canExportFormat("pro", "svg")).toBe(true);
    expect(canExportFormat("pro", "pdf")).toBe(true);
    expect(canExportPngSize("pro", 4096)).toBe(true);
    expect(canUseArtisticStyles("pro")).toBe(true);
    expect(canUsePremiumFrames("pro")).toBe(true);
    expect(getPlan("free").fullCatalog).toBe(false);
    expect(getPlan("clean_qr").fullCatalog).toBe(false);
  });

  it("normalizes legacy kit plans to pro and falls back to free", () => {
    expect(isPlanId("clean_qr")).toBe(true);
    expect(isPlanId("pro")).toBe(true);
    expect(isPlanId("kit")).toBe(false);
    expect(isPlanId("business")).toBe(false);
    expect(isPlanId(null)).toBe(false);
    expect(normalizePlan("kit")).toBe("pro");
    expect(normalizePlan("clean_qr")).toBe("clean_qr");
    expect(normalizePlan("unknown")).toBe("free");
    expect(normalizePlan(undefined)).toBe("free");
  });
});

describe("stored licence", () => {
  it("parses paid plans including legacy kit licences as pro", () => {
    expect(
      parseStoredLicense(
        JSON.stringify({ plan: "pro", licenseKey: "license_123456" }),
      ),
    ).toEqual({ plan: "pro", licenseKey: "license_123456" });
    expect(
      parseStoredLicense(
        JSON.stringify({ plan: "clean_qr", licenseKey: "license_123456" }),
      ),
    ).toEqual({ plan: "clean_qr", licenseKey: "license_123456" });
    expect(
      parseStoredLicense(
        JSON.stringify({ plan: "kit", licenseKey: "license_legacy" }),
      ),
    ).toEqual({ plan: "pro", licenseKey: "license_legacy" });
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

    const license = { plan: "clean_qr" as const, licenseKey: " license_abcdef " };
    const serialized = serializeStoredLicense(license);

    expect(JSON.parse(serialized)).toEqual({
      plan: "clean_qr",
      licenseKey: "license_abcdef",
    });

    saveStoredLicense(license, storage);
    expect(storage.getItem(LICENSE_STORAGE_KEY)).toBe(serialized);
    expect(readStoredLicense(storage)).toEqual({
      plan: "clean_qr",
      licenseKey: "license_abcdef",
    });
    expect(readPlanFromStorage(storage)).toBe("clean_qr");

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
