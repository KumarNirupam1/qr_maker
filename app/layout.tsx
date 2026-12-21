import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist_Mono, Inter } from "next/font/google";

import "./globals.css";
import { MotionProvider } from "@/components/motion-provider";
import { cn } from "@/lib/utils";
import { getSiteUrl } from "@/lib/site-url";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = getSiteUrl();
const socialImageUrl = siteUrl
  ? new URL("/opengraph-image", siteUrl).toString()
  : undefined;

const TITLE = "Qora · QR codes worth scanning";
const DESCRIPTION =
  "Design a QR code that looks like your brand. Scan-tested four ways in your browser, print-ready when you are — pay once, no subscriptions.";

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: siteUrl } : {}),
  title: {
    default: TITLE,
    template: "%s · Qora",
  },
  description: DESCRIPTION,
  applicationName: "Qora",
  openGraph: {
    type: "website",
    siteName: "Qora",
    title: TITLE,
    description: DESCRIPTION,
    ...(socialImageUrl ? { images: [socialImageUrl] } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    ...(socialImageUrl ? { images: [socialImageUrl] } : {}),
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full font-sans antialiased",
        bricolage.variable,
        inter.variable,
        geistMono.variable,
      )}
    >
      <body className="flex min-h-full flex-col overflow-x-clip">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
