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
      "Website prices stay simple in USD ($0 Free, $12 Pro Pack, $29 Business Print Kit). At checkout, Dodo Payments automatically presents your local currency at live conversion rates and handles applicable taxes.",
  },
  {
    id: "free-vs-paid",
    question: "What can I do for free before paying?",
    answer:
      "You can use every style preset, template, logo tool, frame, share link, and the four-pass ScanCheck completely free. Download a watermarked 800px proof PNG to test first, then upgrade once for clean high-res PNG, JPG, editable SVG, and 300 DPI print PDF. Kit adds the complete 17-frame collection ZIP with print sheets, examples, and documentation.",
  },
  {
    id: "upgrade-path",
    question: "Can I start with Pro ($12) and upgrade to Print Kit ($29) later?",
    answer:
      "Yes. Once you hold a valid Pro Pack license, you can upgrade to Business Print Kit for the $17 difference when upgrade checkout is available. Your original Pro license stays valid even if an upgrade is refunded.",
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
      "Every design runs through four jsQR decode passes (full size, 50% scale, 25% scale, and 1px blur) plus a contrast ratio check. Presets ship only when contrast is at least 4:1 — and we still advise testing a printed copy with your phone.",
  },
];
