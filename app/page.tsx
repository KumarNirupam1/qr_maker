import type { Metadata } from "next";
import { Suspense } from "react";

import { FeatureBento } from "@/components/landing/feature-bento";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MiniGenerator } from "@/components/landing/mini-generator";
import { PricingTeaser } from "@/components/landing/pricing-teaser";
import { StyleGallery } from "@/components/landing/style-gallery";
import { UseCaseShowcase } from "@/components/landing/use-case-showcase";
import { FaqSplit } from "@/components/pricing/faq-split";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPublicCatalogRows } from "@/lib/admin/catalog-public";
import { buildPublicCatalogCards } from "@/lib/admin/catalog-public-merge";

export const metadata: Metadata = {
  title: { absolute: "Qora · QR codes worth scanning" },
  description:
    "Design a QR code that looks like your brand. Scan-tested four ways in your browser, print-ready when you are — pay once in USD, no subscriptions, no expiring codes.",
};

async function LandingUseCaseShowcase() {
  const rows = await getPublicCatalogRows();
  const templates = buildPublicCatalogCards(rows).slice(0, 6);
  return <UseCaseShowcase templates={templates} />;
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="flex-1">
        <Hero />
        <FeatureBento />
        <StyleGallery />
        <MiniGenerator />
        <Suspense fallback={null}>
          <LandingUseCaseShowcase />
        </Suspense>
        <HowItWorks />
        <PricingTeaser />
        <FaqSplit />
        <FinalCta />
      </main>

      <SiteFooter withArt />
    </div>
  );
}
