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
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-28 pb-16 sm:px-6 lg:pt-32 lg:pb-20">
        <span className="inline-flex items-center rounded-full border border-border bg-muted/40 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Purchase confirmation
        </span>
        <h1 className="mt-4 text-4xl leading-[0.98] font-semibold tracking-[-0.05em] text-foreground sm:text-5xl">
          Restore your Qora plan
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          We verify each license with Dodo Payments before enabling paid
          exports. A checkout redirect by itself does not unlock a plan. If
          your key is not ready yet, check the receipt email and try again.
        </p>

        <Card className="mt-8 rounded-xl border-border bg-card">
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
          <Link className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground" href="/create">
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
