"use client";

import { ArrowUpRight } from "lucide-react";

import { CheckoutAction } from "@/components/pricing/checkout-action";
import { useLicensePlan } from "@/lib/use-license-plan";

export function LicenseAwareUpgrade({ enabled }: { enabled: boolean }) {
  const licensePlan = useLicensePlan();

  if (licensePlan !== "clean_qr") {
    return null;
  }

  return (
    <aside className="mt-7 flex flex-col gap-5 rounded-[1.75rem] border border-qora/20 bg-[linear-gradient(135deg,rgba(243,239,255,0.95),rgba(235,247,255,0.92))] p-5 shadow-[0_24px_60px_-46px_rgba(56,22,120,0.5)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.12em] text-qora-strong uppercase">
          Clean QR detected on this browser
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </p>
        <h2 className="mt-3 font-display text-2xl leading-none font-semibold tracking-[-0.035em] text-ink">
          Upgrade to Pro for $7.01.
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Add print PDFs, artistic styles, every premium frame, print sheets,
          and the full collection ZIP. You only pay the difference.
        </p>
      </div>
      <div className="w-full shrink-0 sm:max-w-xs">
        <CheckoutAction
          plan="pro_upgrade"
          label="Upgrade to Pro — $7.01"
          enabled={enabled}
        />
      </div>
    </aside>
  );
}
