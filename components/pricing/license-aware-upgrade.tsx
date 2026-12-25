"use client";

import { CheckoutAction } from "@/components/pricing/checkout-action";
import { PLAN_CATALOG } from "@/lib/entitlements";
import { useLicensePlan } from "@/lib/use-license-plan";

function formatUsd(value: number): string {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

export function LicenseAwareUpgrade({ enabled }: { enabled: boolean }) {
  const licensePlan = useLicensePlan();

  if (licensePlan !== "clean_qr") {
    return null;
  }

  const upgradePrice = formatUsd(
    PLAN_CATALOG.pro.pricing.usd - PLAN_CATALOG.clean_qr.pricing.usd,
  );

  return (
    <aside className="mt-7 flex flex-col gap-5 rounded-xl border border-border bg-muted/30 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="max-w-2xl">
        <p className="inline-flex items-center rounded-full bg-background px-2.5 py-1 font-mono text-[10px] font-medium text-muted-foreground uppercase">
          Clean QR detected on this browser
        </p>
        <h2 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-foreground">
          Upgrade to Pro for {upgradePrice}.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Add print PDFs, artistic styles, every premium frame, print sheets,
          and the full collection ZIP. You only pay the difference.
        </p>
      </div>
      <div className="w-full shrink-0 sm:max-w-xs">
        <CheckoutAction
          plan="pro_upgrade"
          label={`Upgrade to Pro — ${upgradePrice}`}
          enabled={enabled}
        />
      </div>
    </aside>
  );
}
