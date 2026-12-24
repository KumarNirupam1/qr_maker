"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  AlignLeft,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderOpen,
  IndianRupee,
  LayoutGrid,
  Link2,
  List,
  Mail,
  Phone,
  Share2,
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
  buildPayload,
  DEFAULT_PAYLOAD_DRAFTS,
  hydrateDraftsFromPayload,
  type PayloadDrafts,
} from "@/lib/payload";
import { useStudioStore } from "@/lib/studio-store";
import type { PayloadType } from "@/types";

const PAYLOAD_TABS: {
  value: PayloadType;
  label: string;
  icon: React.ReactNode;
}[] = [
  { value: "url", label: "URL", icon: <Link2 className="size-4" aria-hidden="true" /> },
  { value: "vcard", label: "Contact", icon: <UserRound className="size-4" aria-hidden="true" /> },
  { value: "text", label: "Plain Text", icon: <AlignLeft className="size-4" aria-hidden="true" /> },
  { value: "wifi", label: "Wi-Fi", icon: <Wifi className="size-4" aria-hidden="true" /> },
  { value: "upi", label: "UPI", icon: <IndianRupee className="size-4" aria-hidden="true" /> },
  { value: "email", label: "Email", icon: <Mail className="size-4" aria-hidden="true" /> },
  { value: "phone", label: "Phone", icon: <Phone className="size-4" aria-hidden="true" /> },
];

const DISABLED_TYPES: { label: string; icon: React.ReactNode }[] = [
  { label: "PDF", icon: <FileText className="size-4" aria-hidden="true" /> },
  { label: "Multi-URL", icon: <List className="size-4" aria-hidden="true" /> },
  { label: "File", icon: <FolderOpen className="size-4" aria-hidden="true" /> },
  { label: "Socials", icon: <Share2 className="size-4" aria-hidden="true" /> },
  { label: "App", icon: <LayoutGrid className="size-4" aria-hidden="true" /> },
];

const TAB_ITEM_CLASS =
  "flex h-auto min-w-[4.4rem] flex-none flex-col items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-medium text-muted-foreground data-[state=active]:bg-white data-[state=active]:text-ink data-[state=active]:shadow-[0_2px_10px_-2px_rgba(56,22,120,0.22)]";

interface PayloadFormProps {
  onPayloadChange?: () => void;
}

export function PayloadForm({ onPayloadChange }: PayloadFormProps) {
  const payloadType = useStudioStore((state) => state.settings.payloadType);
  const setPayload = useStudioStore((state) => state.setPayload);
  const tabScrollRef = useRef<HTMLDivElement>(null);

  function scrollTabs(direction: -1 | 1) {
    tabScrollRef.current?.scrollBy({
      left: direction * 220,
      behavior: "smooth",
    });
  }

  const [drafts, setDrafts] = useState<PayloadDrafts>(() => {
    const current = useStudioStore.getState();
    if (current.hydrationVersion === 0) {
      return DEFAULT_PAYLOAD_DRAFTS;
    }
    return hydrateDraftsFromPayload(
      current.settings.payloadType,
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
  });

  const activeResult = buildPayload(payloadType, drafts);
  const showValidationError = touched[payloadType] && !activeResult.ok;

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

  return (
    <div className="grid gap-4">
      <Tabs
        value={payloadType}
        onValueChange={(value) => {
          const nextType = value as PayloadType;
          applyDrafts(nextType, drafts, false);
        }}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scrollTabs(-1)}
            aria-label="Scroll QR types left"
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-qora-soft hover:text-ink"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <div
            ref={tabScrollRef}
            className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <TabsList className="inline-flex h-auto w-max justify-start gap-1 rounded-2xl bg-qora-soft/55 p-1">
              {PAYLOAD_TABS.slice(0, 1).map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={TAB_ITEM_CLASS}
                >
                  {tab.icon}
                  {tab.label}
                </TabsTrigger>
              ))}
              {DISABLED_TYPES.slice(0, 3).map((item) => (
                <span
                  key={item.label}
                  aria-disabled="true"
                  title="Coming soon"
                  className="flex min-w-[4.4rem] flex-none flex-col items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-medium text-muted-foreground/45"
                >
                  {item.icon}
                  {item.label}
                </span>
              ))}
              {PAYLOAD_TABS.slice(1, 3).map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={TAB_ITEM_CLASS}
                >
                  {tab.icon}
                  {tab.label}
                </TabsTrigger>
              ))}
              {DISABLED_TYPES.slice(3).map((item) => (
                <span
                  key={item.label}
                  aria-disabled="true"
                  title="Coming soon"
                  className="flex min-w-[4.4rem] flex-none flex-col items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-medium text-muted-foreground/45"
                >
                  {item.icon}
                  {item.label}
                </span>
              ))}
              {PAYLOAD_TABS.slice(3).map((tab) => (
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
          <button
            type="button"
            onClick={() => scrollTabs(1)}
            aria-label="Scroll QR types right"
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-qora-soft hover:text-ink"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>

        <TabsContent value="url" className="pt-2">
          <div className="grid gap-2">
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
              className="h-10 rounded-xl border-hairline bg-white/70 px-3"
            />
            <p className="text-xs text-muted-foreground">
              Links without a scheme automatically use https://.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="text" className="pt-2">
          <div className="grid gap-2">
            <Label htmlFor="payload-text">Plain text</Label>
            <Textarea
              id="payload-text"
              value={drafts.text.text}
              onChange={(event) =>
                updateSection("text", { text: event.target.value })
              }
              placeholder="Enter any message, note, or code"
              rows={3}
            />
          </div>
        </TabsContent>

        <TabsContent value="wifi" className="pt-2">
          <div className="grid gap-3">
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
                className="h-10 rounded-xl border-hairline bg-white/70 px-3"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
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
                  <SelectTrigger id="payload-wifi-security" className="h-10 w-full rounded-xl border-hairline bg-white/70">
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
                  className="h-10 rounded-xl border-hairline bg-white/70 px-3"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-hairline bg-white/60 px-3 py-2.5">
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

        <TabsContent value="upi" className="pt-2">
          <div className="grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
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
                  className="h-10 rounded-xl border-hairline bg-white/70 px-3"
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
                  className="h-10 rounded-xl border-hairline bg-white/70 px-3"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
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
                  className="h-10 rounded-xl border-hairline bg-white/70 px-3"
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
                  className="h-10 rounded-xl border-hairline bg-white/70 px-3"
                />
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-2xl border border-amber-600/20 bg-amber-50/80 px-3 py-2 text-xs leading-relaxed text-amber-900">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>
                Double-check your UPI ID and payee name by scanning with your
                phone before printing.
              </span>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="email" className="pt-2">
          <div className="grid gap-3">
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
                className="h-10 rounded-xl border-hairline bg-white/70 px-3"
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
                className="h-10 rounded-xl border-hairline bg-white/70 px-3"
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
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="phone" className="pt-2">
          <div className="grid gap-2">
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
              className="h-10 rounded-xl border-hairline bg-white/70 px-3"
            />
            <p className="text-xs text-muted-foreground">
              Include country code (e.g. +91 or +1) for international callers.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="vcard" className="pt-2">
          <div className="grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="payload-vcard-name">Full name</Label>
                <Input
                  id="payload-vcard-name"
                  value={drafts.vcard.fullName}
                  onChange={(event) =>
                    updateSection("vcard", { fullName: event.target.value })
                  }
                  placeholder="Asha Verma"
                  className="h-10 rounded-xl border-hairline bg-white/70 px-3"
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
                  className="h-10 rounded-xl border-hairline bg-white/70 px-3"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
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
                  className="h-10 rounded-xl border-hairline bg-white/70 px-3"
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
                  className="h-10 rounded-xl border-hairline bg-white/70 px-3"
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
                className="h-10 rounded-xl border-hairline bg-white/70 px-3"
              />
            </div>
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
