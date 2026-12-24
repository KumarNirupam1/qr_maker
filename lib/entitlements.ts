export const PLAN_IDS = ["free", "clean_qr", "pro"] as const;
export type PlanId = (typeof PLAN_IDS)[number];
export type LicensePlan = PlanId;
export type PaidPlanId = Exclude<PlanId, "free">;
export type CheckoutPlanId = PaidPlanId | "pro_upgrade";
export type Currency = "inr" | "usd";
export type ExportFormat = "png" | "jpg" | "svg" | "pdf";

export const FREE_MAX_PNG_SIZE = 1000;
export const PAID_MAX_PNG_SIZE = 2000;
export const CUSTOM_PNG_MAX_SIZE = 4096;
export const MIN_PNG_SIZE = 100;
export const FREE_PNG_SIZES = [100, 200, 1000] as const;
export const PAID_PNG_SIZES = [100, 200, 1000, 2000] as const;
export const PNG_EXPORT_PRESETS = [100, 200, 1000, 2000] as const;

export interface PlanPricing {
  readonly usd: number;
}

export interface PlanEntitlements {
  readonly id: PlanId;
  readonly name: string;
  readonly pricing: PlanPricing;
  readonly pngSizes: readonly number[];
  readonly maxPngSize: number;
  readonly customPngSizes: boolean;
  readonly watermark: boolean;
  readonly svg: boolean;
  readonly jpg: boolean;
  readonly pdf: boolean;
  readonly artisticStyles: boolean;
  readonly premiumFrames: boolean;
  readonly fullCatalog: boolean;
  readonly printKits: boolean;
  readonly collectionZip: boolean;
  readonly aiPrompts: number;
}

export const PLAN_CATALOG: Record<PlanId, PlanEntitlements> = {
  free: {
    id: "free",
    name: "Free",
    pricing: { usd: 0 },
    pngSizes: FREE_PNG_SIZES,
    maxPngSize: FREE_MAX_PNG_SIZE,
    customPngSizes: false,
    watermark: true,
    svg: false,
    jpg: false,
    pdf: false,
    artisticStyles: false,
    premiumFrames: false,
    fullCatalog: false,
    printKits: false,
    collectionZip: false,
    aiPrompts: 0,
  },
  clean_qr: {
    id: "clean_qr",
    name: "Clean QR",
    pricing: { usd: 4.99 },
    pngSizes: PAID_PNG_SIZES,
    maxPngSize: CUSTOM_PNG_MAX_SIZE,
    customPngSizes: true,
    watermark: false,
    svg: true,
    jpg: true,
    pdf: false,
    artisticStyles: false,
    premiumFrames: false,
    fullCatalog: false,
    printKits: false,
    collectionZip: false,
    aiPrompts: 0,
  },
  pro: {
    id: "pro",
    name: "Pro",
    pricing: { usd: 12 },
    pngSizes: PAID_PNG_SIZES,
    maxPngSize: CUSTOM_PNG_MAX_SIZE,
    customPngSizes: true,
    watermark: false,
    svg: true,
    jpg: true,
    pdf: true,
    artisticStyles: true,
    premiumFrames: true,
    fullCatalog: true,
    printKits: true,
    collectionZip: true,
    aiPrompts: 0,
  },
};

const LEGACY_PLAN_ALIASES: Readonly<Record<string, PlanId>> = {
  kit: "pro",
};

export function isPlanId(value: unknown): value is PlanId {
  return value === "free" || value === "clean_qr" || value === "pro";
}

export function normalizePlan(value: unknown): PlanId {
  if (isPlanId(value)) {
    return value;
  }
  if (typeof value === "string" && value in LEGACY_PLAN_ALIASES) {
    return LEGACY_PLAN_ALIASES[value];
  }
  return "free";
}

export function getPlan(id: PlanId): PlanEntitlements {
  return PLAN_CATALOG[id];
}

export function isPaidPlan(plan: PlanId): plan is PaidPlanId {
  return plan === "clean_qr" || plan === "pro";
}

export function isProPlan(plan: PlanId): boolean {
  return plan === "pro";
}

export function getPngExportSizes(plan: PlanId): readonly number[] {
  return PLAN_CATALOG[plan].pngSizes;
}

export function getDefaultPngSize(plan: PlanId): number {
  const sizes = PLAN_CATALOG[plan].pngSizes;
  return sizes[sizes.length - 1] ?? FREE_MAX_PNG_SIZE;
}

export function getPrice(plan: PlanId, currency: Currency): number {
  void currency;
  return PLAN_CATALOG[plan].pricing.usd;
}

export function canExportFormat(plan: PlanId, format: ExportFormat): boolean {
  const entitlements = PLAN_CATALOG[plan];

  if (format === "png") {
    return true;
  }

  if (format === "jpg") {
    return entitlements.jpg;
  }

  if (format === "svg") {
    return entitlements.svg;
  }

  return entitlements.pdf;
}

export function canExportPngSize(plan: PlanId, size: number): boolean {
  if (!Number.isFinite(size)) {
    return false;
  }
  const rounded = Math.round(size);
  if (rounded < MIN_PNG_SIZE || rounded > CUSTOM_PNG_MAX_SIZE) {
    return false;
  }
  const entitlements = PLAN_CATALOG[plan];
  if (entitlements.pngSizes.includes(rounded)) {
    return true;
  }
  return entitlements.customPngSizes && rounded <= entitlements.maxPngSize;
}

export function canUseArtisticStyles(plan: PlanId): boolean {
  return PLAN_CATALOG[plan].artisticStyles;
}

export function canUsePremiumFrames(plan: PlanId): boolean {
  return PLAN_CATALOG[plan].premiumFrames;
}

export function canBuildKit(plan: PlanId): boolean {
  return PLAN_CATALOG[plan].collectionZip && PLAN_CATALOG[plan].printKits;
}
