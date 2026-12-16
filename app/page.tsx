import type { Metadata } from "next";

import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MiniGenerator } from "@/components/landing/mini-generator";
import { PricingTeaser } from "@/components/landing/pricing-teaser";
import { StyleGallery } from "@/components/landing/style-gallery";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: { absolute: "QR Studio · QR codes worth scanning" },
  description:
    "Create textured, brand-ready static QR codes with four-pass browser ScanCheck. No account, no subscriptions, and no expiring codes.",
};

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="flex-1">
        <Hero />
        <MiniGenerator />
        <StyleGallery />
        <HowItWorks />
        <PricingTeaser />
      </main>

      <SiteFooter withArt />
    </div>
  );
}
