import { getFrameKindLabel } from "@/lib/frame-kinds";
import {
  buildUpiPayload,
  buildWifiPayload,
  type PayloadResult,
} from "@/lib/payload";
import {
  DEFAULT_SETTINGS,
  getStylePatch,
  type QRStyleId,
} from "@/lib/presets";
import {
  parseSettingsFromSearch,
  serializeSettingsToSearch,
} from "@/lib/url-state";
import type { Fill, FrameOptions, PayloadType, StyleSettings } from "@/types";

export type UseCaseId =
  | "restaurant-menu"
  | "google-reviews"
  | "upi-payment"
  | "wifi"
  | "company-logo"
  | "wedding"
  | "link-in-bio";

export interface CatalogTip {
  title: string;
  body: string;
}

export interface CatalogUseCase {
  id: UseCaseId;
  path: `/qr-code-for-${UseCaseId}`;
  filterLabel: string;
  name: string;
  templateId: string;
  metaTitle: string;
  metaDescription: string;
  heading: string;
  intro: string;
  tips: CatalogTip[];
}

export interface CatalogTemplate {
  id: string;
  name: string;
  useCase: UseCaseId;
  badge: string;
  priority: boolean;
  description: string;
  note: string;
  styleId: QRStyleId;
  fill: Fill;
  background: Fill;
  payloadType: PayloadType;
  text: string;
  frame: FrameOptions;
  requiresLogo?: boolean;
  previewSize?: number;
}

export interface CatalogCardModel {
  id: string;
  name: string;
  useCase: UseCaseId;
  useCaseLabel: string;
  useCaseHref: CatalogUseCase["path"];
  description: string;
  badge: string;
  priority: boolean;
  layoutLabel: string;
  payloadLabel: string;
  note: string;
  href: string;
  previewSettings: StyleSettings;
  previewBackground: string;
  previewSize: number;
  requiresLogo: boolean;
}

const PAYLOAD_LABELS: Record<PayloadType, string> = {
  url: "URL",
  text: "Text",
  wifi: "Wi-Fi",
  upi: "UPI",
  email: "Email",
  phone: "Phone",
  vcard: "Contact",
  pdf: "PDF",
  file: "File",
  "multi-url": "Multi-URL",
  socials: "Socials",
  app: "App",
};

export { PAYLOAD_LABELS };

function requirePayload(result: PayloadResult): string {
  if (!result.ok) {
    throw new Error(`Invalid catalog demo payload: ${result.error}`);
  }

  return result.value;
}

const DEMO_UPI_PAYLOAD = requirePayload(
  buildUpiPayload({
    pa: "demo@okaxis",
    pn: "Demo Store",
    tn: "Counter payment",
  }),
);

const DEMO_WIFI_PAYLOAD = requirePayload(
  buildWifiPayload({
    ssid: "Studio Guest",
    password: "guest-demo-2026",
    encryption: "WPA",
    hidden: false,
  }),
);

export const CATALOG_USE_CASES: CatalogUseCase[] = [
  {
    id: "restaurant-menu",
    path: "/qr-code-for-restaurant-menu",
    filterLabel: "Restaurant menu",
    name: "Restaurant menu",
    templateId: "restaurant-menu-tent",
    metaTitle: "QR Code for a Restaurant Menu",
    metaDescription:
      "Create a print-ready QR code for your restaurant menu. Art-directed table-tent layout, a clear 4-module quiet zone, and automatic browser scan check.",
    heading: "QR code for your restaurant menu",
    intro:
      "Put your menu one scan away. Start with a warm table-tent layout, swap in your menu URL, and check the code before sending it to print.",
    tips: [
      {
        title: "Link to a mobile-friendly menu",
        body: "Point the code at a menu page or PDF that loads quickly at the table. Shorter URLs also produce a lighter, easier-to-scan pattern.",
      },
      {
        title: "Keep the quiet zone clear",
        body: "The table-tent frame places its accent mark, border, and label outside the 4-module quiet zone so scanners can isolate the code.",
      },
      {
        title: "Scan a printed proof first",
        body: "Print one card at final size and scan it with two phones before ordering a full batch for the tables.",
      },
    ],
  },
  {
    id: "google-reviews",
    path: "/qr-code-for-google-reviews",
    filterLabel: "Google reviews",
    name: "Google review counter card",
    templateId: "google-review-counter-card",
    metaTitle: "QR Code for Google Reviews",
    metaDescription:
      "Turn happy customers into Google reviews with a scan-checked counter card QR code. Add your review link, customize the card, and test before printing.",
    heading: "QR code for Google reviews",
    intro:
      "Make leaving a review a one-scan action. Start with a high-contrast counter card, paste your Google review link, and place it by the till or on the table.",
    tips: [
      {
        title: "Use your Google review link",
        body: "Copy the review link from your Google Business Profile, paste it into the studio, and test it on your phone before printing.",
      },
      {
        title: "Keep the call to action short",
        body: "The counter-card layout puts “Loved it? Leave a review” below the quiet zone where it stays readable without competing with the code.",
      },
      {
        title: "Refresh the card if the link changes",
        body: "Print a fresh counter card whenever your review destination changes, and keep the old one out of circulation.",
      },
    ],
  },
  {
    id: "upi-payment",
    path: "/qr-code-for-upi-payment",
    filterLabel: "UPI payment",
    name: "UPI payment standee",
    templateId: "upi-payment-standee",
    metaTitle: "QR Code for UPI Payments",
    metaDescription:
      "Make a print-ready UPI payment standee with a scan-checked QR code. Enter your UPI ID and payee name, then verify the payee before printing.",
    heading: "UPI payment QR code standee",
    intro:
      "Let customers pay by scanning a counter standee. Enter your UPI ID and payee name, choose the counter-card layout, and confirm every detail before printing.",
    tips: [
      {
        title: "Verify the payee name and UPI ID",
        body: "A UPI QR embeds the payee ID and name. Check both in the studio and make a small test payment before a full print run.",
      },
      {
        title: "Leave the amount blank for open payments",
        body: "Skip a fixed amount when customers should enter their own total. Add an amount only for a fixed-price counter item.",
      },
      {
        title: "Keep the standee clear and crisp",
        body: "This counter-card style uses dark rounded modules on a light background. Avoid laminating with glossy film, which can add glare over the code.",
      },
    ],
  },
  {
    id: "wifi",
    path: "/qr-code-for-wifi",
    filterLabel: "Wi-Fi sign",
    name: "Guest Wi-Fi sign",
    templateId: "guest-wifi-tent",
    metaTitle: "QR Code for Guest Wi-Fi",
    metaDescription:
      "Create a guest Wi-Fi QR code sign that joins the network in one scan. Prefilled Wi-Fi table tent, printable layout, and browser scan check.",
    heading: "Guest Wi-Fi QR code sign",
    intro:
      "Skip reading out the password. Start with a table-tent layout, enter your guest network details, and print a sign that joins Wi-Fi in one scan.",
    tips: [
      {
        title: "Share a guest network, not your main one",
        body: "Use a separate guest SSID and password so you can change access later without disrupting your other devices.",
      },
      {
        title: "Match your router settings",
        body: "Choose WPA, WEP, or No password to match your network, and mark the network as hidden only if it actually is.",
      },
      {
        title: "Test with iPhone and Android",
        body: "Phone cameras handle Wi-Fi QR codes differently. Scan the printed sign with both before placing it in the room.",
      },
    ],
  },
  {
    id: "company-logo",
    path: "/qr-code-for-company-logo",
    filterLabel: "Company logo",
    name: "Company logo QR code",
    templateId: "company-logo-card",
    metaTitle: "QR Code with Your Company Logo",
    metaDescription:
      "Create a branded QR code with your company logo centered inside a scan-safe card frame. Logo upload stays in your browser, never on a server.",
    heading: "QR code with your company logo",
    intro:
      "Put your brand at the center of the scan. Open the prefilled card layout, upload your logo, and let error correction H protect the code around it.",
    tips: [
      {
        title: "Your logo stays on your device",
        body: "The studio resizes the image in your browser. Logos are never uploaded and are deliberately excluded from share links.",
      },
      {
        title: "Keep the logo at 25% or smaller",
        body: "The center logo is capped at 25% of the QR width. Start around 18–20% with a simple mark, then check ScanCheck.",
      },
      {
        title: "Use a compact, high-contrast mark",
        body: "A clean symbol or short wordmark with breathing room around it scans more reliably than a busy image with tiny lettering.",
      },
    ],
  },
  {
    id: "wedding",
    path: "/qr-code-for-wedding",
    filterLabel: "Wedding",
    name: "Wedding RSVP ticket",
    templateId: "wedding-rsvp-ticket",
    metaTitle: "QR Code for Wedding RSVP & Photos",
    metaDescription:
      "Create a warm ticket-frame QR code for your wedding RSVP, schedule, or photo gallery. Print-ready layout with automatic browser scan check.",
    heading: "Wedding RSVP QR code",
    intro:
      "Give guests one scan for your RSVP, schedule, or shared photo album. Start with a warm ticket layout, paste your link, and edit the label to fit your invitation.",
    tips: [
      {
        title: "Use a short, permanent link",
        body: "Link to a simple RSVP form or photo page that will still work after the wedding day, and avoid long tracking URLs.",
      },
      {
        title: "Match your stationery",
        body: "The ticket frame and warm Thar Sunset palette pair well with printed invites, place cards, and welcome signs.",
      },
      {
        title: "Print a proof at final size",
        body: "Small invitation inserts need extra care. Scan a printed proof at the actual insert size before ordering the full run.",
      },
    ],
  },
  {
    id: "link-in-bio",
    path: "/qr-code-for-link-in-bio",
    filterLabel: "Link-in-bio",
    name: "Creator link-in-bio sticker",
    templateId: "link-in-bio-sticker",
    metaTitle: "QR Code for Your Link-in-Bio",
    metaDescription:
      "Make a sticker-ready QR code for your link-in-bio page. Pixel-cloud style, print-safe sticker frame, and scan check before download.",
    heading: "Link-in-bio QR code sticker",
    intro:
      "Turn a profile link into something you can stick on packaging, a laptop, or a market stall. Start with the sticker layout, swap in your link-in-bio URL, and tune the colors to match your brand.",
    tips: [
      {
        title: "Use one memorable URL",
        body: "A short link-in-bio address makes a lighter QR pattern that is easier to scan on small stickers and packaging.",
      },
      {
        title: "Keep the sticker border outside the code",
        body: "The sticker layout adds a rounded border and label while leaving the full 4-module quiet zone untouched.",
      },
      {
        title: "Test on the final surface",
        body: "Glossy stickers reflect light. Print a sample on the material you plan to use and scan it at arm’s length before making a batch.",
      },
    ],
  },
];

export const CATALOG_TEMPLATES: CatalogTemplate[] = [
  {
    id: "restaurant-menu-tent",
    name: "Restaurant Menu Table Tent",
    useCase: "restaurant-menu",
    badge: "Priority kit",
    priority: true,
    description:
      "Warm rounded table tent with a bold “Scan for menu” label and plenty of breathing room around the code.",
    note: "Demo menu link — replace it with your own menu URL before printing.",
    styleId: "rounded",
    fill: { kind: "solid", colors: ["#8f2e10"] },
    background: { kind: "solid", colors: ["#f4e6d0"] },
    payloadType: "url",
    text: "https://example.com/menu",
    frame: { kind: "table-tent", label: "Scan for menu" },
    previewSize: 560,
  },
  {
    id: "google-review-counter-card",
    name: "Google Review Counter Card",
    useCase: "google-reviews",
    badge: "Priority kit",
    priority: true,
    description:
      "High-contrast cobalt counter card with a clear review prompt so customers can leave feedback in one scan.",
    note: "Demo review link — replace it with your Google review URL before printing.",
    styleId: "classic",
    fill: { kind: "solid", colors: ["#1f3fff"] },
    background: { kind: "solid", colors: ["#f2d98a"] },
    payloadType: "url",
    text: "https://example.com/review",
    frame: { kind: "counter-card", label: "Loved it? Leave a review" },
    previewSize: 560,
  },
  {
    id: "upi-payment-standee",
    name: "UPI Payment Standee",
    useCase: "upi-payment",
    badge: "Priority kit",
    priority: true,
    description:
      "Clean blue counter card for UPI payments, with a clear “Scan to pay” label and safe margins around the quiet zone.",
    note: "Demo UPI ID — replace it with your UPI ID and verify the payee name before printing.",
    styleId: "rounded",
    fill: { kind: "gradient", colors: ["#1b3a8c", "#3e6fd0"], angle: 45 },
    background: { kind: "solid", colors: ["#f6f1e4"] },
    payloadType: "upi",
    text: DEMO_UPI_PAYLOAD,
    frame: { kind: "counter-card", label: "Scan to pay" },
    previewSize: 560,
  },
  {
    id: "guest-wifi-tent",
    name: "Guest Wi-Fi Table Tent",
    useCase: "wifi",
    badge: "Priority kit",
    priority: true,
    description:
      "Cool blue table tent for guest Wi-Fi, with a “Scan to join Wi-Fi” label and fields prefilled in the studio.",
    note: "Demo network — replace the SSID and password before printing.",
    styleId: "smooth",
    fill: { kind: "gradient", colors: ["#1b3a8c", "#3e6fd0"], angle: 45 },
    background: { kind: "solid", colors: ["#f6f1e4"] },
    payloadType: "wifi",
    text: DEMO_WIFI_PAYLOAD,
    frame: { kind: "table-tent", label: "Scan to join Wi-Fi" },
    previewSize: 560,
  },
  {
    id: "company-logo-card",
    name: "Company Logo Card",
    useCase: "company-logo",
    badge: "Brand kit",
    priority: false,
    description:
      "Editorial card layout ready for a centered company logo, with a short visit-us label and editable brand colors.",
    note: "Demo link — replace it with your company URL, edit the label to your company name, and upload your logo. The logo stays in your browser.",
    styleId: "classic",
    fill: { kind: "solid", colors: ["#141414"] },
    background: { kind: "solid", colors: ["#f4efe6"] },
    payloadType: "url",
    text: "https://example.com",
    frame: { kind: "card", label: "Visit our site" },
    requiresLogo: true,
    previewSize: 560,
  },
  {
    id: "wedding-rsvp-ticket",
    name: "Wedding RSVP Ticket",
    useCase: "wedding",
    badge: "Event kit",
    priority: false,
    description:
      "Warm sunset ticket frame with notched edges and a dotted divider for RSVP links, schedules, or shared wedding photos.",
    note: "Demo RSVP link — replace it with your own RSVP or gallery URL.",
    styleId: "circles",
    fill: { kind: "gradient", colors: ["#82240a", "#b03e10"], angle: 45 },
    background: { kind: "solid", colors: ["#fff3e0"] },
    payloadType: "url",
    text: "https://example.com/rsvp",
    frame: { kind: "ticket", label: "Scan to RSVP" },
    previewSize: 560,
  },
  {
    id: "link-in-bio-sticker",
    name: "Creator Link-in-Bio Sticker",
    useCase: "link-in-bio",
    badge: "Creator kit",
    priority: false,
    description:
      "Near-square rounded sticker with a double keyline border and a friendly “Scan my links” label.",
    note: "Demo link — replace it with your link-in-bio URL.",
    styleId: "rounded",
    fill: { kind: "gradient", colors: ["#17408f", "#2f6fd6"], angle: 45 },
    background: { kind: "solid", colors: ["#eaf4ff"] },
    payloadType: "url",
    text: "https://example.com/links",
    frame: { kind: "sticker", label: "Scan my links" },
    previewSize: 560,
  },
];

export function getUseCaseBySlug(slug: string): CatalogUseCase | undefined {
  return CATALOG_USE_CASES.find((useCase) => useCase.id === slug);
}

export function requireUseCase(id: UseCaseId): CatalogUseCase {
  const useCase = CATALOG_USE_CASES.find((candidate) => candidate.id === id);
  if (!useCase) {
    throw new Error(`Unknown catalog use case: ${id}`);
  }
  return useCase;
}

export function getPrimaryTemplateForUseCase(
  id: UseCaseId,
): CatalogTemplate {
  const useCase = requireUseCase(id);
  const template = CATALOG_TEMPLATES.find(
    (candidate) => candidate.id === useCase.templateId,
  );
  if (!template) {
    throw new Error(`Missing catalog template for use case: ${id}`);
  }
  return template;
}

export function resolveTemplateSettings(
  template: CatalogTemplate,
): StyleSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...getStylePatch(template.styleId),
    fill: { ...template.fill, colors: [...template.fill.colors] },
    background: {
      ...template.background,
      colors: [...template.background.colors],
    },
    payloadType: template.payloadType,
    text: template.text,
    frame: { ...template.frame },
    quietZone: 4,
    size: 1024,
  };
}

export function applyTemplateSettings(
  current: StyleSettings,
  template: CatalogTemplate,
): StyleSettings {
  const templateSettings = resolveTemplateSettings(template);
  return {
    ...current,
    ...templateSettings,
    payloadType: current.payloadType,
    text: current.text,
  };
}

function searchParams(search: string): URLSearchParams {
  return new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
}

export function getTemplateIdFromSearch(search: string): string | null {
  const templateId = searchParams(search).get("template");
  return CATALOG_TEMPLATES.some((template) => template.id === templateId)
    ? templateId
    : null;
}

export function resolveTemplateSettingsFromSearch(
  search: string,
): StyleSettings | null {
  const templateId = getTemplateIdFromSearch(search);
  if (!templateId) {
    return null;
  }

  const template = CATALOG_TEMPLATES.find(
    (candidate) => candidate.id === templateId,
  );
  if (!template) {
    return null;
  }

  return parseSettingsFromSearch(search, resolveTemplateSettings(template))
    .settings;
}

export function buildTemplateHref(template: CatalogTemplate): string {
  const params = new URLSearchParams(
    serializeSettingsToSearch(resolveTemplateSettings(template)),
  );
  params.set("template", template.id);
  return `/create?${params.toString()}`;
}

export function getCatalogCardModels(): CatalogCardModel[] {
  return CATALOG_TEMPLATES.map((template) => {
    const useCase = requireUseCase(template.useCase);
    const settings = resolveTemplateSettings(template);
    const previewSize = template.previewSize ?? 560;

    return {
      id: template.id,
      name: template.name,
      useCase: template.useCase,
      useCaseLabel: useCase.filterLabel,
      useCaseHref: useCase.path,
      description: template.description,
      badge: template.badge,
      priority: template.priority,
      layoutLabel: getFrameKindLabel(template.frame.kind),
      payloadLabel: PAYLOAD_LABELS[template.payloadType],
      note: template.note,
      href: buildTemplateHref(template),
      previewSettings: { ...settings, size: previewSize },
      previewBackground: settings.background.colors[0] ?? "#f4efe6",
      previewSize,
      requiresLogo: template.requiresLogo ?? false,
    };
  });
}
