import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LicenseRestoreForm } from "@/components/checkout/license-restore-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Confirm your purchase",
  description: "Validate or restore a Qora license on this browser.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type CheckoutSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

export default function CheckoutReturnPage({
  searchParams,
}: {
  searchParams: CheckoutSearchParams;
}) {
  return (
    <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
      <SiteHeader />
      <main className="relative mx-auto w-full max-w-3xl flex-1 px-4 pt-28 pb-16 sm:px-6 lg:pt-32 lg:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_20%_0%,rgba(109,74,255,0.13),transparent_52%),radial-gradient(ellipse_at_82%_8%,rgba(155,216,255,0.28),transparent_50%)]"
        />
        <span className="inline-flex items-center rounded-full border border-white/85 bg-white/65 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-qora-strong uppercase shadow-[0_8px_20px_-14px_rgba(56,22,120,0.5)] backdrop-blur">
          Purchase confirmation
        </span>
        <h1 className="mt-4 font-display text-4xl leading-[0.98] font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
          Restore your Qora plan
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          We verify each license with Dodo Payments before enabling paid
          exports. A checkout redirect by itself does not unlock a plan. If
          your key is not ready yet, check the receipt email and try again.
        </p>

        <Card className="mt-8 rounded-[1.75rem] border-white/80 bg-white/65 shadow-[0_28px_70px_-50px_rgba(48,22,120,0.5)] backdrop-blur-xl">
          <CardHeader>
            <CardTitle>Validate your license</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense
              fallback={
                <p className="text-sm text-muted-foreground" role="status">
                  Preparing purchase validation…
                </p>
              }
            >
              <LicenseRestoreContent searchParams={searchParams} />
            </Suspense>
          </CardContent>
        </Card>

        <p className="mt-6 text-sm text-muted-foreground">
          Need a free design instead?{" "}
          <Link className="font-medium text-qora-strong underline decoration-qora/30 underline-offset-4 hover:decoration-qora" href="/create">
            Open the studio
          </Link>
          .
        </p>
      </main>
      <SiteFooter withArt />
    </div>
  );
}

async function LicenseRestoreContent({
  searchParams,
}: {
  searchParams: CheckoutSearchParams;
}) {
  const params = await searchParams;
  const returnedKeyValues = Array.isArray(params.license_key)
    ? params.license_key
    : params.license_key
      ? [params.license_key]
      : [];
  const returnedKeys = returnedKeyValues
    .flatMap((value) => value.split(","))
    .map((key) => key.trim())
    .filter(Boolean);
  const initialLicenseKey =
    returnedKeys.length === 1 ? returnedKeys[0] ?? "" : "";
  const initialPaymentId = Array.isArray(params.payment_id)
    ? params.payment_id[0] ?? ""
    : params.payment_id ?? "";

  return (
    <LicenseRestoreForm
      key={`${initialLicenseKey}:${initialPaymentId}`}
      initialLicenseKey={initialLicenseKey}
      initialPaymentId={initialPaymentId}
      hasMultipleReturnedKeys={returnedKeys.length > 1}
    />
  );
}
