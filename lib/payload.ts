import type { PayloadType } from "@/types";

export interface UrlPayloadInput {
  url: string;
}

export interface TextPayloadInput {
  text: string;
}

export interface WifiPayloadInput {
  ssid: string;
  password: string;
  encryption: "WPA" | "WEP" | "nopass";
  hidden: boolean;
}

export interface UpiPayloadInput {
  pa: string;
  pn: string;
  am?: string;
  tn?: string;
}

export interface EmailPayloadInput {
  address: string;
  subject?: string;
  body?: string;
}

export interface PhonePayloadInput {
  number: string;
}

export interface VCardPayloadInput {
  fullName: string;
  org?: string;
  phone?: string;
  email?: string;
  url?: string;
}

export interface LinkPayloadInput {
  url: string;
}

export interface MultiUrlItem {
  label: string;
  url: string;
}

export interface MultiUrlPayloadInput {
  links: MultiUrlItem[];
}

export const SOCIAL_PLATFORMS = [
  { key: "instagram", label: "Instagram", handleBase: "https://instagram.com/" },
  { key: "facebook", label: "Facebook", handleBase: "https://facebook.com/" },
  { key: "linkedin", label: "LinkedIn", handleBase: "https://linkedin.com/in/" },
  { key: "x", label: "X (Twitter)", handleBase: "https://x.com/" },
  { key: "youtube", label: "YouTube", handleBase: "https://youtube.com/@" },
  { key: "tiktok", label: "TikTok", handleBase: "https://tiktok.com/@" },
] as const;

export type SocialPlatformKey = (typeof SOCIAL_PLATFORMS)[number]["key"];

export type SocialsPayloadInput = Partial<Record<SocialPlatformKey, string>>;

export const APP_PLATFORMS = [
  { value: "ios", label: "iOS / App Store", placeholder: "https://apps.apple.com/app/id0000000000" },
  { value: "android", label: "Android / Google Play", placeholder: "https://play.google.com/store/apps/details?id=com.example.app" },
  { value: "web", label: "Web / universal link", placeholder: "https://app.example.com" },
] as const;

export type AppPlatform = (typeof APP_PLATFORMS)[number]["value"];

export interface AppPayloadInput {
  platform: AppPlatform;
  url: string;
}

export interface PayloadDrafts {
  url: UrlPayloadInput;
  text: TextPayloadInput;
  wifi: WifiPayloadInput;
  upi: UpiPayloadInput;
  email: EmailPayloadInput;
  phone: PhonePayloadInput;
  vcard: VCardPayloadInput;
  pdf: LinkPayloadInput;
  file: LinkPayloadInput;
  "multi-url": MultiUrlPayloadInput;
  socials: SocialsPayloadInput;
  app: AppPayloadInput;
}

export type PayloadResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

export const DEFAULT_PAYLOAD_DRAFTS: PayloadDrafts = {
  url: { url: "https://example.com" },
  text: { text: "" },
  wifi: { ssid: "", password: "", encryption: "WPA", hidden: false },
  upi: { pa: "", pn: "", am: "", tn: "" },
  email: { address: "", subject: "", body: "" },
  phone: { number: "" },
  vcard: { fullName: "", org: "", phone: "", email: "", url: "" },
  pdf: { url: "" },
  file: { url: "" },
  "multi-url": {
    links: [
      { label: "", url: "" },
      { label: "", url: "" },
    ],
  },
  socials: {
    instagram: "",
    facebook: "",
    linkedin: "",
    x: "",
    youtube: "",
    tiktok: "",
  },
  app: { platform: "web", url: "" },
};

const SCHEME_REGEX = /^[a-zA-Z][a-zA-Z\d+.-]*:/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPI_ID_REGEX = /^[\w.-]+@[\w.-]+$/;
const POSITIVE_AMOUNT_REGEX = /^\d+(\.\d{1,2})?$/;

/**
 * Escapes special Wi-Fi QR characters (\, ;, ,, :, ") with a backslash.
 */
export function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

/**
 * Escapes vCard 3.0 property characters (\, ,, ;, newlines).
 */
export function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/([,;])/g, "\\$1");
}

export function normalizeUrl(rawUrl: string): PayloadResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: "Enter a website URL." };
  }

  const candidate = SCHEME_REGEX.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: "Enter a valid website URL." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "URL must use http:// or https://." };
  }

  if (
    !parsed.hostname ||
    (!parsed.hostname.includes(".") && parsed.hostname !== "localhost")
  ) {
    return { ok: false, error: "Enter a complete domain (e.g. example.com)." };
  }

  return { ok: true, value: parsed.toString() };
}

export const MAX_MULTI_URL_LINKS = 6;
export const MIN_MULTI_URL_LINKS = 2;

export function buildLinkPayload(input: LinkPayloadInput): PayloadResult {
  return normalizeUrl(input.url);
}

function normalizeSocialProfile(
  platform: (typeof SOCIAL_PLATFORMS)[number],
  raw: string,
): PayloadResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: `Enter a ${platform.label} link or handle.` };
  }

  const looksLikeUrl =
    SCHEME_REGEX.test(trimmed) ||
    trimmed.startsWith("www.") ||
    /^[a-z0-9-]+\.[a-z]{2,}\//i.test(trimmed);
  if (looksLikeUrl) {
    const normalized = normalizeUrl(trimmed);
    if (!normalized.ok) {
      return {
        ok: false,
        error: `Enter a valid ${platform.label} link or handle.`,
      };
    }
    return normalized;
  }

  const handle = trimmed.replace(/^@/, "");
  if (!/^[A-Za-z0-9._-]+$/.test(handle)) {
    return {
      ok: false,
      error: `Enter a valid ${platform.label} link or handle.`,
    };
  }

  return { ok: true, value: `${platform.handleBase}${handle}` };
}

export function buildSocialsPayload(input: SocialsPayloadInput): PayloadResult {
  const lines: string[] = [];

  for (const platform of SOCIAL_PLATFORMS) {
    const raw = input[platform.key]?.trim();
    if (!raw) {
      continue;
    }
    const normalized = normalizeSocialProfile(platform, raw);
    if (!normalized.ok) {
      return normalized;
    }
    lines.push(`${platform.label}: ${normalized.value}`);
  }

  if (lines.length === 0) {
    return { ok: false, error: "Add at least one social profile." };
  }

  return { ok: true, value: lines.join("\n") };
}

export function buildMultiUrlPayload(
  input: MultiUrlPayloadInput,
): PayloadResult {
  const rows = input.links
    .map((item) => ({ label: item.label.trim(), url: item.url.trim() }))
    .filter((item) => item.label || item.url);

  if (rows.length < MIN_MULTI_URL_LINKS) {
    return {
      ok: false,
      error: `Add at least ${MIN_MULTI_URL_LINKS} links for a multi-URL code.`,
    };
  }

  if (rows.length > MAX_MULTI_URL_LINKS) {
    return {
      ok: false,
      error: `Use at most ${MAX_MULTI_URL_LINKS} links to keep the code scannable.`,
    };
  }

  const lines: string[] = [];
  for (const row of rows) {
    if (!row.url) {
      return { ok: false, error: "Enter a URL for each link." };
    }
    const normalized = normalizeUrl(row.url);
    if (!normalized.ok) {
      return { ok: false, error: "Enter a valid URL for each link." };
    }
    if (/[\r\n]/.test(row.label)) {
      return { ok: false, error: "Link labels must stay on one line." };
    }
    lines.push(row.label ? `${row.label}: ${normalized.value}` : normalized.value);
  }

  return { ok: true, value: lines.join("\n") };
}

export function buildAppPayload(input: AppPayloadInput): PayloadResult {
  const normalized = normalizeUrl(input.url);
  if (!normalized.ok) {
    return {
      ok: false,
      error: "Enter a valid App Store, Google Play, or web app link.",
    };
  }
  return normalized;
}

function parseLabeledUrls(
  value: string,
): { label: string; url: string }[] {
  const rows: { label: string; url: string }[] = [];
  for (const rawLine of value.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }
    const match = line.match(/^(?:(.*):\s+)?(https?:\/\/\S+)$/i);
    if (match) {
      rows.push({ label: (match[1] ?? "").trim(), url: match[2] });
    } else {
      rows.push({ label: "", url: line });
    }
  }
  return rows;
}

function inferAppPlatform(url: string): AppPlatform {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith("apps.apple.com") || host.endsWith("itunes.apple.com")) {
      return "ios";
    }
    if (host.endsWith("play.google.com")) {
      return "android";
    }
  } catch {
    // Fall through to the universal web option.
  }
  return "web";
}

export function buildTextPayload(input: TextPayloadInput): PayloadResult {
  if (!input.text.trim()) {
    return { ok: false, error: "Enter some text to encode." };
  }

  return { ok: true, value: input.text };
}

export function buildWifiPayload(input: WifiPayloadInput): PayloadResult {
  const ssid = input.ssid.trim();
  if (!ssid) {
    return { ok: false, error: "Enter the Wi-Fi network name (SSID)." };
  }

  if (input.encryption !== "nopass" && !input.password) {
    return {
      ok: false,
      error: "Enter the Wi-Fi password, or choose No password.",
    };
  }

  const passwordPart =
    input.encryption === "nopass" ? "" : escapeWifiValue(input.password);

  return {
    ok: true,
    value: `WIFI:T:${input.encryption};S:${escapeWifiValue(ssid)};P:${passwordPart};H:${input.hidden ? "true" : "false"};;`,
  };
}

export function buildUpiPayload(input: UpiPayloadInput): PayloadResult {
  const pa = input.pa.trim();
  const pn = input.pn.trim();
  const am = input.am?.trim() ?? "";
  const tn = input.tn?.trim() ?? "";

  if (!pa || !UPI_ID_REGEX.test(pa)) {
    return { ok: false, error: "Enter a valid UPI ID (e.g. name@bank)." };
  }

  if (!pn) {
    return { ok: false, error: "Enter the payee or business name." };
  }

  if (am) {
    if (!POSITIVE_AMOUNT_REGEX.test(am) || Number(am) <= 0) {
      return { ok: false, error: "Amount must be a positive number." };
    }
  }

  const params = [
    `pa=${encodeURIComponent(pa)}`,
    `pn=${encodeURIComponent(pn)}`,
  ];

  if (am) {
    params.push(`am=${encodeURIComponent(am)}`);
  }

  params.push("cu=INR");

  if (tn) {
    params.push(`tn=${encodeURIComponent(tn)}`);
  }

  return { ok: true, value: `upi://pay?${params.join("&")}` };
}

export function buildEmailPayload(input: EmailPayloadInput): PayloadResult {
  const address = input.address.trim();
  if (!address || !EMAIL_REGEX.test(address)) {
    return { ok: false, error: "Enter a valid email address." };
  }

  const params: string[] = [];
  const subject = input.subject?.trim();
  const body = input.body?.trim();

  if (subject) {
    params.push(`subject=${encodeURIComponent(subject)}`);
  }
  if (body) {
    params.push(`body=${encodeURIComponent(body)}`);
  }

  const query = params.length > 0 ? `?${params.join("&")}` : "";
  return { ok: true, value: `mailto:${address}${query}` };
}

export function buildPhonePayload(input: PhonePayloadInput): PayloadResult {
  const trimmed = input.number.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");

  if (digits.length < 5 || digits.length > 15) {
    return { ok: false, error: "Enter a valid phone number." };
  }

  return { ok: true, value: `tel:${hasPlus ? `+${digits}` : digits}` };
}

export function buildVCardPayload(input: VCardPayloadInput): PayloadResult {
  const fullName = input.fullName.trim();
  if (!fullName) {
    return { ok: false, error: "Enter a contact name." };
  }

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCardValue(fullName)}`,
  ];

  const org = input.org?.trim();
  if (org) {
    lines.push(`ORG:${escapeVCardValue(org)}`);
  }

  const phone = input.phone?.trim();
  if (phone) {
    lines.push(`TEL:${escapeVCardValue(phone)}`);
  }

  const email = input.email?.trim();
  if (email) {
    if (!EMAIL_REGEX.test(email)) {
      return { ok: false, error: "Enter a valid contact email address." };
    }
    lines.push(`EMAIL:${escapeVCardValue(email)}`);
  }

  const url = input.url?.trim();
  if (url) {
    const normalized = normalizeUrl(url);
    if (!normalized.ok) {
      return { ok: false, error: "Enter a valid website URL for the contact." };
    }
    lines.push(`URL:${normalized.value}`);
  }

  lines.push("END:VCARD");

  return { ok: true, value: lines.join("\n") };
}

function unescapeWifiValue(value: string): string {
  return value.replace(/\\([\\;,:"])/g, "$1");
}

function unescapeVCardValue(value: string): string {
  return value
    .replace(/\\n/gi, "\n")
    .replace(/\\([\\,;])/g, "$1");
}

function parseWifiFields(raw: string): Record<string, string> {
  const body = raw.startsWith("WIFI:") ? raw.slice("WIFI:".length) : raw;
  const entries: string[] = [];
  let current = "";

  for (let index = 0; index < body.length; index += 1) {
    const character = body[index];
    if (character === "\\" && index + 1 < body.length) {
      current += character + body[index + 1];
      index += 1;
      continue;
    }
    if (character === ";") {
      if (current) {
        entries.push(current);
      }
      current = "";
      continue;
    }
    current += character;
  }

  if (current) {
    entries.push(current);
  }

  const fields: Record<string, string> = {};
  for (const entry of entries) {
    const separator = entry.indexOf(":");
    if (separator <= 0) {
      continue;
    }
    fields[entry.slice(0, separator).toUpperCase()] = unescapeWifiValue(
      entry.slice(separator + 1),
    );
  }

  return fields;
}

export function hydrateDraftsFromPayload(
  type: PayloadType,
  value: string,
  drafts: PayloadDrafts,
): PayloadDrafts {
  switch (type) {
    case "url":
      return { ...drafts, url: { url: value } };
    case "text":
      return { ...drafts, text: { text: value } };
    case "wifi": {
      const fields = parseWifiFields(value);
      const security = fields.T;
      const encryption =
        security === "WEP" || security === "nopass" ? security : "WPA";
      return {
        ...drafts,
        wifi: {
          ssid: fields.S ?? "",
          password: encryption === "nopass" ? "" : (fields.P ?? ""),
          encryption,
          hidden: fields.H === "true",
        },
      };
    }
    case "upi": {
      try {
        const url = new URL(value);
        return {
          ...drafts,
          upi: {
            pa: url.searchParams.get("pa") ?? "",
            pn: url.searchParams.get("pn") ?? "",
            am: url.searchParams.get("am") ?? "",
            tn: url.searchParams.get("tn") ?? "",
          },
        };
      } catch {
        return drafts;
      }
    }
    case "email": {
      const content = value.replace(/^mailto:/i, "");
      const [address, query = ""] = content.split("?", 2);
      const params = new URLSearchParams(query);
      return {
        ...drafts,
        email: {
          address,
          subject: params.get("subject") ?? "",
          body: params.get("body") ?? "",
        },
      };
    }
    case "phone":
      return {
        ...drafts,
        phone: { number: value.replace(/^tel:/i, "") },
      };
    case "pdf":
      return { ...drafts, pdf: { url: value } };
    case "file":
      return { ...drafts, file: { url: value } };
    case "multi-url": {
      const rows = parseLabeledUrls(value);
      return {
        ...drafts,
        "multi-url": {
          links:
            rows.length >= MIN_MULTI_URL_LINKS
              ? rows.slice(0, MAX_MULTI_URL_LINKS).map((row) => ({ label: row.label, url: row.url }))
              : [
                  ...rows.map((row) => ({ label: row.label, url: row.url })),
                  ...Array.from(
                    { length: MIN_MULTI_URL_LINKS - rows.length },
                    () => ({ label: "", url: "" }),
                  ),
                ],
        },
      };
    }
    case "socials": {
      const socials: SocialsPayloadInput = {
        instagram: "",
        facebook: "",
        linkedin: "",
        x: "",
        youtube: "",
        tiktok: "",
      };
      const byLabel = new Map<string, SocialPlatformKey>(
        SOCIAL_PLATFORMS.map((platform) => [
          platform.label.toLowerCase(),
          platform.key,
        ]),
      );
      for (const row of parseLabeledUrls(value)) {
        const key = byLabel.get(row.label.toLowerCase());
        if (key) {
          socials[key] = row.url;
        }
      }
      return { ...drafts, socials };
    }
    case "app":
      return {
        ...drafts,
        app: { platform: inferAppPlatform(value), url: value },
      };
    case "vcard": {
      const fields = new Map<string, string>();
      for (const line of value.split(/\r?\n/)) {
        const separator = line.indexOf(":");
        if (separator <= 0) {
          continue;
        }
        fields.set(
          line.slice(0, separator).toUpperCase(),
          unescapeVCardValue(line.slice(separator + 1)),
        );
      }
      return {
        ...drafts,
        vcard: {
          fullName: fields.get("FN") ?? "",
          org: fields.get("ORG") ?? "",
          phone: fields.get("TEL") ?? "",
          email: fields.get("EMAIL") ?? "",
          url: fields.get("URL") ?? "",
        },
      };
    }
  }
}

export function buildPayload(
  type: PayloadType,
  drafts: PayloadDrafts,
): PayloadResult {
  switch (type) {
    case "url":
      return normalizeUrl(drafts.url.url);
    case "text":
      return buildTextPayload(drafts.text);
    case "wifi":
      return buildWifiPayload(drafts.wifi);
    case "upi":
      return buildUpiPayload(drafts.upi);
    case "email":
      return buildEmailPayload(drafts.email);
    case "phone":
      return buildPhonePayload(drafts.phone);
    case "vcard":
      return buildVCardPayload(drafts.vcard);
    case "pdf":
      return buildLinkPayload(drafts.pdf);
    case "file":
      return buildLinkPayload(drafts.file);
    case "multi-url":
      return buildMultiUrlPayload(drafts["multi-url"]);
    case "socials":
      return buildSocialsPayload(drafts.socials);
    case "app":
      return buildAppPayload(drafts.app);
  }
}
