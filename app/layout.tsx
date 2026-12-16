import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { getSiteUrl } from "@/lib/site-url";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();
const socialImageUrl = siteUrl
  ? new URL("/opengraph-image", siteUrl).toString()
  : undefined;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: siteUrl } : {}),
  title: {
    default: "QR Studio · QR codes worth scanning",
    template: "%s · QR Studio",
  },
  description:
    "Create textured, brand-ready static QR codes with automated scan verification. Pay once, works forever.",
  openGraph: {
    type: "website",
    siteName: "QR Studio",
    title: "QR Studio · QR codes worth scanning",
    description:
      "Create textured, brand-ready static QR codes with automated scan verification. Pay once, works forever.",
    ...(socialImageUrl ? { images: [socialImageUrl] } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Studio · QR codes worth scanning",
    description:
      "Create textured, brand-ready static QR codes with automated scan verification. Pay once, works forever.",
    ...(socialImageUrl ? { images: [socialImageUrl] } : {}),
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full font-sans antialiased",
        inter.variable,
        geistMono.variable,
      )}
    >
      <body className="bg-grid-paper min-h-full flex flex-col">{children}</body>
    </html>
  );
}
