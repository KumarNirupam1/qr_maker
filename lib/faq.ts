export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export const QR_STUDIO_FAQ: readonly FaqItem[] = [
  {
    id: "no-subscription",
    question: "Is this a subscription? Will my QR codes ever expire?",
    answer:
      "Never. Qora generates static QR codes directly in your browser. Your destination URL, Wi-Fi login, UPI link, or vCard is encoded inside the pattern itself — no forwarding server, no recurring fee, and no expiration.",
  },
  {
    id: "adaptive-currency",
    question: "Why are prices shown in USD? Can I pay in my local currency?",
    answer:
      "Website prices stay simple in USD ($0 Free, $4.99 Clean QR for one code, $12 Pro). At checkout, Dodo Payments automatically presents your local currency at live conversion rates and handles applicable taxes.",
  },
  {
    id: "free-vs-paid",
    question: "What can I do for free before paying?",
    answer:
      "You can use every shape style, logo tool, frame preview, and the four-pass ScanCheck completely free. Download a watermarked PNG up to 1000px to test first. Clean QR ($4.99 one-time) removes the watermark and unlocks PNG/JPG up to 2000px plus custom sizes and clean SVG for one code. Pro ($12 one-time) adds 300 DPI PDF, artistic styles, all 17 premium frames, print sheets, the complete collection ZIP, and developer docs.",
  },
  {
    id: "upgrade-path",
    question: "Can I start with Clean QR ($4.99) and upgrade to Pro ($12) later?",
    answer:
      "Yes. Once you hold a valid Clean QR license, you can upgrade to Pro for the $7.01 difference when upgrade checkout is available. Your original Clean QR license stays valid even if an upgrade is refunded.",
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
      "Click Check QR to run four jsQR decode passes (full size, 50% scale, 25% scale, and 1px blur) plus a contrast ratio check. Shape styles ship only when contrast is at least 4:1 — and we still advise testing a printed copy with your phone.",
  },
];
