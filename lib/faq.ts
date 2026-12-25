import { PLAN_CATALOG } from "@/lib/entitlements";

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

function formatUsd(value: number): string {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

export function getQrStudioFaq(): readonly FaqItem[] {
  const cleanPrice = formatUsd(PLAN_CATALOG.clean_qr.pricing.usd);
  const proPrice = formatUsd(PLAN_CATALOG.pro.pricing.usd);
  const upgradePrice = formatUsd(
    PLAN_CATALOG.pro.pricing.usd - PLAN_CATALOG.clean_qr.pricing.usd,
  );

  return [
    {
      id: "no-subscription",
      question: "Is this a subscription? Will my QR codes ever expire?",
      answer:
        "Never. Qora generates static QR codes directly in your browser. Your destination URL, Wi-Fi login, UPI link, or vCard is encoded inside the pattern itself — no forwarding server, no recurring fee, and no expiration.",
    },
    {
      id: "adaptive-currency",
      question: "Why are prices shown in USD? Can I pay in my local currency?",
      answer: `Website prices stay simple in USD (${formatUsd(PLAN_CATALOG.free.pricing.usd)} Free, ${cleanPrice} Clean QR for one code, ${proPrice} Pro). At checkout, Dodo Payments automatically presents your local currency at live conversion rates and handles applicable taxes.`,
    },
    {
      id: "free-vs-paid",
      question: "What can I do for free before paying?",
      answer: `You can use every shape style, logo tool, frame preview, and the four-pass ScanCheck completely free. Download a watermarked PNG up to 1000px to test first. Clean QR (${cleanPrice} one-time) removes the watermark and unlocks PNG/JPG up to 2000px plus custom sizes and clean SVG for one code. Pro (${proPrice} one-time) adds 300 DPI PDF, artistic styles, all 17 premium frames, print sheets, the complete collection ZIP, and developer docs.`,
    },
    {
      id: "upgrade-path",
      question: `Can I start with Clean QR (${cleanPrice}) and upgrade to Pro (${proPrice}) later?`,
      answer: `Yes. Once you hold a valid Clean QR license, you can upgrade to Pro for the ${upgradePrice} difference when upgrade checkout is available. Your original Clean QR license stays valid even if an upgrade is refunded.`,
    },
    {
      id: "privacy",
      question: "Are my links, Wi-Fi passwords, or logos uploaded to a server?",
      answer:
        "No. QR matrix generation, logo resizing, texture rendering, and ScanCheck decoding all run 100% inside your browser. Only optional share links place encoded settings in the URL query string.",
    },
    {
      id: "scan-safety",
      question: "How does ScanCheck verify that my design will scan?",
      answer:
        "ScanCheck runs automatically on every download, testing the actual exported file with four jsQR decode passes (full size, 50% scale, 25% scale, and 1px blur) plus a contrast ratio check. Downloads stop if a decode check fails or contrast is below 4:1 — and we still advise testing a printed copy with your phone.",
    },
  ];
}

export const QR_STUDIO_FAQ: readonly FaqItem[] = getQrStudioFaq();
