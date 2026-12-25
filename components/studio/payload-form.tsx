"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  AlignLeft,
  FileText,
  FolderOpen,
  IndianRupee,
  LayoutGrid,
  Link2,
  List,
  Mail,
  Phone,
  Plus,
  Share2,
  Trash2,
  UserRound,
  Wifi,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  APP_PLATFORMS,
  buildPayload,
  DEFAULT_PAYLOAD_DRAFTS,
  hydrateDraftsFromPayload,
  MAX_MULTI_URL_LINKS,
  MIN_MULTI_URL_LINKS,
  SOCIAL_PLATFORMS,
  type PayloadDrafts,
} from "@/lib/payload";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@/lib/utils";
import type { PayloadType } from "@/types";

const PAYLOAD_TABS: {
  value: PayloadType;
  label: string;
  icon: React.ReactNode;
}[] = [
  { value: "url", label: "URL", icon: <Link2 className="size-4" aria-hidden="true" /> },
  { value: "text", label: "Plain Text", icon: <AlignLeft className="size-4" aria-hidden="true" /> },
  { value: "wifi", label: "Wi-Fi", icon: <Wifi className="size-4" aria-hidden="true" /> },
  { value: "upi", label: "UPI", icon: <IndianRupee className="size-4" aria-hidden="true" /> },
  { value: "email", label: "Email", icon: <Mail className="size-4" aria-hidden="true" /> },
  { value: "phone", label: "Phone", icon: <Phone className="size-4" aria-hidden="true" /> },
  { value: "vcard", label: "Contact", icon: <UserRound className="size-4" aria-hidden="true" /> },
  { value: "pdf", label: "PDF", icon: <FileText className="size-4" aria-hidden="true" /> },
  { value: "file", label: "File", icon: <FolderOpen className="size-4" aria-hidden="true" /> },
  { value: "multi-url", label: "Multi-URL", icon: <List className="size-4" aria-hidden="true" /> },
  { value: "socials", label: "Socials", icon: <Share2 className="size-4" aria-hidden="true" /> },
  { value: "app", label: "App", icon: <LayoutGrid className="size-4" aria-hidden="true" /> },
];

const TAB_ITEM_CLASS =
  "flex h-auto min-w-[4.4rem] flex-none flex-col items-center gap-1 rounded-lg px-3 py-2 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground data-active:bg-background data-active:text-foreground data-active:shadow-none";

const FIELD_CLASS =
  "h-11 rounded-lg border-border bg-background px-3.5 text-sm";

const FORM_SINGLE_CLASS = "grid max-w-xl gap-2.5";

const FORM_GROUP_CLASS = "grid max-w-2xl gap-4";

interface PayloadFormProps {
  onPayloadChange?: () => void;
  payloadType?: PayloadType;
  hideTabs?: boolean;
}

export function PayloadForm({
  onPayloadChange,
  payloadType: propPayloadType,
  hideTabs = false,
}: PayloadFormProps) {
  const settings = useStudioStore((state) => state.settings);
  const payloadType = useStudioStore((state) => state.settings.payloadType);
  const setPayload = useStudioStore((state) => state.setPayload);

  const effectivePayloadType = propPayloadType ?? payloadType;

  useEffect(() => {
    if (propPayloadType !== undefined && propPayloadType !== payloadType) {
      setPayload(propPayloadType, settings.text);
    }
  }, [propPayloadType, payloadType, setPayload, settings.text]);

  const [drafts, setDrafts] = useState<PayloadDrafts>(() => {
    const current = useStudioStore.getState();
    if (current.hydrationVersion === 0) {
      return DEFAULT_PAYLOAD_DRAFTS;
    }
    return hydrateDraftsFromPayload(
      effectivePayloadType,
      current.settings.text,
      DEFAULT_PAYLOAD_DRAFTS,
    );
  });
  const [touched, setTouched] = useState<Record<PayloadType, boolean>>({
    url: false,
    text: false,
    wifi: false,
    upi: false,
    email: false,
    phone: false,
    vcard: false,
    pdf: false,
    file: false,
    "multi-url": false,
    socials: false,
    app: false,
  });

  const activeResult = buildPayload(effectivePayloadType, drafts);
  const showValidationError =
    touched[effectivePayloadType] && !activeResult.ok;

  function applyDrafts(
    nextType: PayloadType,
    nextDrafts: PayloadDrafts,
    markTouched: boolean,
  ) {
    setDrafts(nextDrafts);
    if (markTouched) {
      setTouched((prev) => ({ ...prev, [nextType]: true }));
    }

    const result = buildPayload(nextType, nextDrafts);
    setPayload(nextType, result.ok ? result.value : "");
    onPayloadChange?.();
  }

  function updateSection<K extends PayloadType>(
    type: K,
    patch: Partial<PayloadDrafts[K]>,
  ) {
    const nextDrafts: PayloadDrafts = {
      ...drafts,
      [type]: { ...drafts[type], ...patch },
    };
    applyDrafts(type, nextDrafts, true);
  }

  const multiLinks = drafts["multi-url"].links;
  const selectedAppPlatform =
    APP_PLATFORMS.find((platform) => platform.value === drafts.app.platform) ??
    APP_PLATFORMS[2];

  function updateMultiLink(
    index: number,
    patch: Partial<{ label: string; url: string }>,
  ) {
    updateSection("multi-url", {
      links: multiLinks.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    });
  }

  function addMultiLink() {
    if (multiLinks.length >= MAX_MULTI_URL_LINKS) {
      return;
    }
    updateSection("multi-url", {
      links: [...multiLinks, { label: "", url: "" }],
    });
  }

  function removeMultiLink(index: number) {
    if (multiLinks.length <= MIN_MULTI_URL_LINKS) {
      return;
    }
    updateSection("multi-url", {
      links: multiLinks.filter((_, itemIndex) => itemIndex !== index),
    });
  }

  return (
    <div className="grid gap-4">
      <Tabs
        value={effectivePayloadType}
        className="min-w-0"
        onValueChange={(value) => {
          const nextType = value as PayloadType;
          applyDrafts(nextType, drafts, false);
        }}
      >
        <div className="min-w-0 max-w-full rounded-lg border border-border/70 bg-muted/50 p-1.5">
          <div className="w-full min-w-0 max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <TabsList
              className={cn(
                "flex h-auto w-max max-w-none gap-1 rounded-none bg-transparent p-0",
                hideTabs ? "hidden" : undefined,
              )}
            >
              {PAYLOAD_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={TAB_ITEM_CLASS}
                >
                  {tab.icon}
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>

        <TabsContent value="url" className="pt-4">
          <div className={FORM_SINGLE_CLASS}>
            <Label htmlFor="payload-url">Website URL</Label>
            <Input
              id="payload-url"
              value={drafts.url.url}
              onChange={(event) =>
                updateSection("url", { url: event.target.value })
              }
              placeholder="https://qora.studio"
              autoComplete="off"
              spellCheck={false}
              className={FIELD_CLASS}
            />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Links without a scheme automatically use https://.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="text" className="pt-4">
          <div className={FORM_SINGLE_CLASS}>
            <Label htmlFor="payload-text">Plain text</Label>
            <Textarea
              id="payload-text"
              value={drafts.text.text}
              onChange={(event) =>
                updateSection("text", { text: event.target.value })
              }
              placeholder="Enter any message, note, or code"
              rows={3}
              className="min-h-24 rounded-lg border-border bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
        </TabsContent>

        <TabsContent value="wifi" className="pt-4">
          <div className={FORM_GROUP_CLASS}>
            <div className="grid gap-2">
              <Label htmlFor="payload-wifi-ssid">Network name (SSID)</Label>
              <Input
                id="payload-wifi-ssid"
                value={drafts.wifi.ssid}
                onChange={(event) =>
                  updateSection("wifi", { ssid: event.target.value })
                }
                placeholder="Cafe Guest Wi-Fi"
                autoComplete="off"
                className={FIELD_CLASS}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="payload-wifi-security">Security</Label>
                <Select
                  value={drafts.wifi.encryption}
                  onValueChange={(value) => {
                    if (
                      value === "WPA" ||
                      value === "WEP" ||
                      value === "nopass"
                    ) {
                      updateSection("wifi", { encryption: value });
                    }
                  }}
                >
                  <SelectTrigger id="payload-wifi-security" className="h-11 w-full rounded-lg border-border bg-background px-3.5 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="WPA">WPA / WPA2</SelectItem>
                    <SelectItem value="WEP">WEP</SelectItem>
                    <SelectItem value="nopass">No password</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="payload-wifi-password">Password</Label>
                <Input
                  id="payload-wifi-password"
                  type="text"
                  disabled={drafts.wifi.encryption === "nopass"}
                  value={drafts.wifi.password}
                  onChange={(event) =>
                    updateSection("wifi", { password: event.target.value })
                  }
                  placeholder={
                    drafts.wifi.encryption === "nopass"
                      ? "Not required"
                      : "Network password"
                  }
                  autoComplete="off"
                  spellCheck={false}
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5">
              <Label htmlFor="payload-wifi-hidden" className="cursor-pointer text-xs">
                Hidden network
              </Label>
              <Switch
                id="payload-wifi-hidden"
                checked={drafts.wifi.hidden}
                onCheckedChange={(checked) =>
                  updateSection("wifi", { hidden: checked })
                }
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="upi" className="pt-4">
          <div className={FORM_GROUP_CLASS}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="payload-upi-id">UPI ID</Label>
                <Input
                  id="payload-upi-id"
                  value={drafts.upi.pa}
                  onChange={(event) =>
                    updateSection("upi", { pa: event.target.value })
                  }
                  placeholder="shop@okaxis"
                  autoComplete="off"
                  spellCheck={false}
                  className={FIELD_CLASS}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="payload-upi-name">Payee name</Label>
                <Input
                  id="payload-upi-name"
                  value={drafts.upi.pn}
                  onChange={(event) =>
                    updateSection("upi", { pn: event.target.value })
                  }
                  placeholder="Roast & Co"
                  autoComplete="off"
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="payload-upi-amount">Amount in INR (optional)</Label>
                <Input
                  id="payload-upi-amount"
                  inputMode="decimal"
                  value={drafts.upi.am ?? ""}
                  onChange={(event) =>
                    updateSection("upi", { am: event.target.value })
                  }
                  placeholder="250"
                  className={FIELD_CLASS}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="payload-upi-note">Note (optional)</Label>
                <Input
                  id="payload-upi-note"
                  value={drafts.upi.tn ?? ""}
                  onChange={(event) =>
                    updateSection("upi", { tn: event.target.value })
                  }
                  placeholder="Table 4 order"
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-amber-600/20 bg-amber-50/80 px-3 py-2 text-xs leading-relaxed text-amber-900">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>
                Double-check your UPI ID and payee name by scanning with your
                phone before printing.
              </span>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="email" className="pt-4">
          <div className={FORM_GROUP_CLASS}>
            <div className="grid gap-2">
              <Label htmlFor="payload-email-address">Email address</Label>
              <Input
                id="payload-email-address"
                type="email"
                value={drafts.email.address}
                onChange={(event) =>
                  updateSection("email", { address: event.target.value })
                }
                placeholder="hello@qora.studio"
                autoComplete="off"
                className={FIELD_CLASS}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="payload-email-subject">Subject (optional)</Label>
              <Input
                id="payload-email-subject"
                value={drafts.email.subject ?? ""}
                onChange={(event) =>
                  updateSection("email", { subject: event.target.value })
                }
                placeholder="Quick question"
                className={FIELD_CLASS}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="payload-email-body">Message (optional)</Label>
              <Textarea
                id="payload-email-body"
                value={drafts.email.body ?? ""}
                onChange={(event) =>
                  updateSection("email", { body: event.target.value })
                }
                placeholder="Prefilled message"
                rows={2}
                className="min-h-20 rounded-lg border-border bg-background px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="phone" className="pt-4">
          <div className={FORM_SINGLE_CLASS}>
            <Label htmlFor="payload-phone">Phone number</Label>
            <Input
              id="payload-phone"
              type="tel"
              value={drafts.phone.number}
              onChange={(event) =>
                updateSection("phone", { number: event.target.value })
              }
              placeholder="+91 98765 43210"
              autoComplete="off"
              className={FIELD_CLASS}
            />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Include country code (e.g. +91 or +1) for international callers.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="vcard" className="pt-4">
          <div className={FORM_GROUP_CLASS}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="payload-vcard-name">Full name</Label>
                <Input
                  id="payload-vcard-name"
                  value={drafts.vcard.fullName}
                  onChange={(event) =>
                    updateSection("vcard", { fullName: event.target.value })
                  }
                  placeholder="Asha Verma"
                  className={FIELD_CLASS}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="payload-vcard-org">Company (optional)</Label>
                <Input
                  id="payload-vcard-org"
                  value={drafts.vcard.org ?? ""}
                  onChange={(event) =>
                    updateSection("vcard", { org: event.target.value })
                  }
                  placeholder="Studio North"
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="payload-vcard-phone">Phone (optional)</Label>
                <Input
                  id="payload-vcard-phone"
                  type="tel"
                  value={drafts.vcard.phone ?? ""}
                  onChange={(event) =>
                    updateSection("vcard", { phone: event.target.value })
                  }
                  placeholder="+91 98765 43210"
                  className={FIELD_CLASS}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="payload-vcard-email">Email (optional)</Label>
                <Input
                  id="payload-vcard-email"
                  type="email"
                  value={drafts.vcard.email ?? ""}
                  onChange={(event) =>
                    updateSection("vcard", { email: event.target.value })
                  }
                  placeholder="asha@example.com"
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="payload-vcard-url">Website (optional)</Label>
              <Input
                id="payload-vcard-url"
                value={drafts.vcard.url ?? ""}
                onChange={(event) =>
                  updateSection("vcard", { url: event.target.value })
                }
                placeholder="https://example.com"
                autoComplete="off"
                spellCheck={false}
                className={FIELD_CLASS}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="pdf" className="pt-4">
          <div className={FORM_SINGLE_CLASS}>
            <Label htmlFor="payload-pdf-url">PDF link</Label>
            <Input
              id="payload-pdf-url"
              value={drafts.pdf.url}
              onChange={(event) =>
                updateSection("pdf", { url: event.target.value })
              }
              placeholder="https://example.com/menu.pdf"
              autoComplete="off"
              spellCheck={false}
              className={FIELD_CLASS}
            />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Host the PDF at a public link (your site, Drive, or a menu host)
              and paste it here. The code opens the document; it does not embed
              the file.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="file" className="pt-4">
          <div className={FORM_SINGLE_CLASS}>
            <Label htmlFor="payload-file-url">File link</Label>
            <Input
              id="payload-file-url"
              value={drafts.file.url}
              onChange={(event) =>
                updateSection("file", { url: event.target.value })
              }
              placeholder="https://example.com/brochure.pdf"
              autoComplete="off"
              spellCheck={false}
              className={FIELD_CLASS}
            />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Paste a public link to any file (catalog, price list, form).
              Shorter links make a less dense, easier-to-scan code.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="multi-url" className="pt-4">
          <div className={FORM_GROUP_CLASS}>
            <div className="grid gap-3">
              {multiLinks.map((link, index) => (
                <div
                  key={index}
                  className="grid gap-2 sm:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)_auto] sm:items-end"
                >
                  <div className="grid gap-2">
                    <Label htmlFor={`payload-multi-label-${index}`}>
                      Label (optional)
                    </Label>
                    <Input
                      id={`payload-multi-label-${index}`}
                      value={link.label}
                      onChange={(event) =>
                        updateMultiLink(index, { label: event.target.value })
                      }
                      placeholder={index === 0 ? "Menu" : "Order"}
                      maxLength={24}
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`payload-multi-url-${index}`}>Link</Label>
                    <Input
                      id={`payload-multi-url-${index}`}
                      value={link.url}
                      onChange={(event) =>
                        updateMultiLink(index, { url: event.target.value })
                      }
                      placeholder={
                        index === 0
                          ? "https://example.com/menu"
                          : "https://example.com/order"
                      }
                      autoComplete="off"
                      spellCheck={false}
                      className={FIELD_CLASS}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeMultiLink(index)}
                    disabled={multiLinks.length <= MIN_MULTI_URL_LINKS}
                    aria-label={`Remove link ${index + 1}`}
                    className="mb-0.5 grid size-11 shrink-0 place-items-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:border-destructive/30 hover:text-destructive disabled:pointer-events-none disabled:opacity-35 sm:size-10"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={addMultiLink}
                disabled={multiLinks.length >= MAX_MULTI_URL_LINKS}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-45"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add link
              </button>
              <span className="font-mono text-[10px] text-muted-foreground">
                {multiLinks.filter((link) => link.label.trim() || link.url.trim()).length}
                /{MAX_MULTI_URL_LINKS}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Static QR codes cannot rotate links. Scanners show all links as
              text, so keep to 2–4 short links (or use one link-in-bio URL).
            </p>
          </div>
        </TabsContent>

        <TabsContent value="socials" className="pt-4">
          <div className={FORM_GROUP_CLASS}>
            <div className="grid gap-4 sm:grid-cols-2">
              {SOCIAL_PLATFORMS.map((platform) => (
                <div key={platform.key} className="grid gap-2">
                  <Label htmlFor={`payload-social-${platform.key}`}>
                    {platform.label}
                  </Label>
                  <Input
                    id={`payload-social-${platform.key}`}
                    value={drafts.socials[platform.key] ?? ""}
                    onChange={(event) =>
                      updateSection("socials", {
                        ...drafts.socials,
                        [platform.key]: event.target.value,
                      })
                    }
                    placeholder="@yourhandle or full profile link"
                    autoComplete="off"
                    spellCheck={false}
                    className={FIELD_CLASS}
                  />
                </div>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Add only the profiles you need. A static QR lists your links as
              readable text, so fewer profiles keep the code easier to scan.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="app" className="pt-4">
          <div className={FORM_GROUP_CLASS}>
            <div className="grid gap-2">
              <span className="text-sm font-medium text-foreground">Platform</span>
              <div
                role="group"
                aria-label="App platform"
                className="grid gap-1 rounded-lg border border-border bg-background p-1 sm:grid-cols-3"
              >
                {APP_PLATFORMS.map((platform) => {
                  const active = drafts.app.platform === platform.value;
                  return (
                    <button
                      key={platform.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        updateSection("app", { platform: platform.value })
                      }
                      className={cn(
                        "h-9 rounded-lg px-2.5 text-xs font-medium transition-colors",
                        active
                          ? "bg-background text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {platform.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="payload-app-url">
                {selectedAppPlatform.label} link
              </Label>
              <Input
                id="payload-app-url"
                value={drafts.app.url}
                onChange={(event) =>
                  updateSection("app", { url: event.target.value })
                }
                placeholder={selectedAppPlatform.placeholder}
                autoComplete="off"
                spellCheck={false}
                className={FIELD_CLASS}
              />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              A static code opens one store or universal link. If you do not
              have a smart link that detects the phone, create one code for
              iOS and another for Android.
            </p>
          </div>
        </TabsContent>
      </Tabs>

      {showValidationError ? (
        <p role="alert" className="text-xs leading-relaxed text-destructive">
          {activeResult.error}
        </p>
      ) : null}
    </div>
  );
}
