export const PLAN_IDS = ["free", "pro", "kit"] as const;
export type PlanId = (typeof PLAN_IDS)[number];
export type LicensePlan = PlanId;
export type PaidPlanId = Exclude<PlanId, "free">;
export type CheckoutPlanId = PaidPlanId | "kit_upgrade";
export type Currency = "inr" | "usd";
export type ExportFormat = "png" | "jpg" | "svg" | "pdf";

export const FREE_PROOF_SIZE = 800;
export const PAID_PNG_SIZES = [1024, 2048] as const;
export const FREE_PNG_SIZES = [FREE_PROOF_SIZE] as const;

export interface PlanPricing {
  readonly usd: number;
}

export interface PlanEntitlements {
  readonly id: PlanId;
  readonly name: string;
  readonly pricing: PlanPricing;
  readonly pngSizes: readonly number[];
  readonly watermark: boolean;
  readonly svg: boolean;
  readonly pdf: boolean;
  readonly fullCatalog: boolean;
  readonly printKits: boolean;
  readonly aiPrompts: number;
}

export const PLAN_CATALOG: Record<PlanId, PlanEntitlements> = {
  free: {
    id: "free",
    name: "Free",
    pricing: { usd: 0 },
    pngSizes: FREE_PNG_SIZES,
    watermark: true,
    svg: false,
    pdf: false,
    fullCatalog: false,
    printKits: false,
    aiPrompts: 0,
  },
  pro: {
    id: "pro",
    name: "Pro Pack",
    pricing: { usd: 12 },
    pngSizes: PAID_PNG_SIZES,
    watermark: false,
    svg: true,
    pdf: true,
    fullCatalog: false,
    printKits: false,
    aiPrompts: 0,
  },
  kit: {
    id: "kit",
    name: "Business Print Kit",
    pricing: { usd: 29 },
    pngSizes: PAID_PNG_SIZES,
    watermark: false,
    svg: true,
    pdf: true,
    fullCatalog: true,
    printKits: true,
    aiPrompts: 0,
  },
};

export function isPlanId(value: unknown): value is PlanId {
  return value === "free" || value === "pro" || value === "kit";
}

export function normalizePlan(value: unknown): PlanId {
  return isPlanId(value) ? value : "free";
}

export function getPlan(id: PlanId): PlanEntitlements {
  return PLAN_CATALOG[id];
}

export function isPaidPlan(plan: PlanId): plan is PaidPlanId {
  return plan !== "free";
}

export function getPngExportSizes(plan: PlanId): readonly number[] {
  return PLAN_CATALOG[plan].pngSizes;
}

export function getDefaultPngSize(plan: PlanId): number {
  const sizes = PLAN_CATALOG[plan].pngSizes;
  return sizes[sizes.length - 1] ?? FREE_PROOF_SIZE;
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
    return isPaidPlan(plan);
  }

  if (format === "svg") {
    return entitlements.svg;
  }

  return entitlements.pdf;
}
