import { describe, expect, it } from "vitest";

import {
  buildTemplateHref,
  CATALOG_TEMPLATES,
  CATALOG_USE_CASES,
  getCatalogCardModels,
  getPrimaryTemplateForUseCase,
  getUseCaseBySlug,
  resolveTemplateSettings,
  resolveTemplateSettingsFromSearch,
} from "@/lib/catalog";
import {
  buildPayload,
  DEFAULT_PAYLOAD_DRAFTS,
  hydrateDraftsFromPayload,
} from "@/lib/payload";
import { DEFAULT_SETTINGS } from "@/lib/presets";
import type { UseCaseId } from "@/lib/catalog";

describe("design catalog", () => {
  it("ships one scan-ready template and SEO page per use case", () => {
    const useCaseIds = CATALOG_USE_CASES.map((useCase) => useCase.id);
    const templateIds = CATALOG_TEMPLATES.map((template) => template.id);

    expect(CATALOG_USE_CASES).toHaveLength(7);
    expect(new Set(useCaseIds).size).toBe(useCaseIds.length);
    expect(new Set(templateIds).size).toBe(templateIds.length);
    expect(CATALOG_TEMPLATES).toHaveLength(CATALOG_USE_CASES.length);
    expect(new Set(CATALOG_USE_CASES.map((useCase) => useCase.path)).size).toBe(
      7,
    );
    expect(new Set(CATALOG_USE_CASES.map((useCase) => useCase.metaTitle)).size).toBe(
      7,
    );

    for (const useCase of CATALOG_USE_CASES) {
      expect(useCase.path).toBe(`/qr-code-for-${useCase.id}`);
      expect(useCase.filterLabel.length).toBeGreaterThan(0);
      expect(useCase.name.length).toBeGreaterThan(0);
      expect(useCase.metaTitle.length).toBeGreaterThan(10);
      expect(useCase.metaDescription.length).toBeGreaterThan(40);
      expect(useCase.heading.length).toBeGreaterThan(10);
      expect(useCase.intro.length).toBeGreaterThan(40);
      expect(useCase.tips.length).toBeGreaterThanOrEqual(3);
      for (const tip of useCase.tips) {
        expect(tip.title.length).toBeGreaterThan(0);
        expect(tip.body.length).toBeGreaterThan(20);
      }

      const template = getPrimaryTemplateForUseCase(useCase.id);
      expect(template.useCase).toBe(useCase.id);
      expect(template.name.length).toBeGreaterThan(0);
      expect(template.description.length).toBeGreaterThan(20);
      expect(template.note.length).toBeGreaterThan(10);
      expect(getUseCaseBySlug(useCase.id)).toEqual(useCase);
    }

    expect(getUseCaseBySlug("unknown")).toBeUndefined();
  });

  it("includes the priority print kits with the expected layouts", () => {
    const templatesById = new Map(
      CATALOG_TEMPLATES.map((template) => [template.id, template]),
    );
    const getTemplate = (id: string) => {
      const template = templatesById.get(id);
      if (!template) {
        throw new Error(`Missing template: ${id}`);
      }
      return template;
    };

    const priority = CATALOG_TEMPLATES.filter((template) => template.priority);
    expect(priority.map((template) => template.name)).toEqual([
      "Restaurant Menu Table Tent",
      "Google Review Counter Card",
      "UPI Payment Standee",
      "Guest Wi-Fi Table Tent",
    ]);

    expect(getTemplate("restaurant-menu-tent").frame.kind).toBe("table-tent");
    expect(getTemplate("restaurant-menu-tent").frame.label).toBe(
      "Scan for menu",
    );
    expect(getTemplate("google-review-counter-card").frame.kind).toBe(
      "counter-card",
    );
    expect(getTemplate("google-review-counter-card").frame.label).toBe(
      "Loved it? Leave a review",
    );
    expect(getTemplate("upi-payment-standee").frame.kind).toBe(
      "counter-card",
    );
    expect(getTemplate("upi-payment-standee").payloadType).toBe("upi");
    expect(getTemplate("guest-wifi-tent").frame.kind).toBe("table-tent");
    expect(getTemplate("guest-wifi-tent").payloadType).toBe("wifi");
    expect(getTemplate("company-logo-card").requiresLogo).toBe(true);
    expect(getTemplate("wedding-rsvp-ticket").frame.kind).toBe("ticket");
    expect(getTemplate("link-in-bio-sticker").frame.kind).toBe("sticker");

    for (const template of CATALOG_TEMPLATES) {
      expect(template.frame.label?.length).toBeGreaterThan(0);
      expect(template.frame.label?.length).toBeLessThanOrEqual(60);
    }
  });

  it("restores every template preset from its link without URL payload text", () => {
    for (const template of CATALOG_TEMPLATES) {
      const resolved = resolveTemplateSettings(template);
      const href = buildTemplateHref(template);
      const url = new URL(href, "https://qora.test");
      const params = url.searchParams;

      expect(href.startsWith("/create?")).toBe(true);
      expect(params.get("template")).toBe(template.id);
      expect(params.get("type")).toBe(template.payloadType);
      expect(params.has("text")).toBe(false);
      expect(Array.from(params.values())).not.toContain(template.text);
      expect(resolveTemplateSettingsFromSearch(url.search), template.id).toEqual(
        resolved,
      );
      expect(resolved.logo).toBeUndefined();
      expect(resolved.quietZone).toBeGreaterThanOrEqual(4);
      expect(resolved.size).toBe(1024);
    }

    expect(
      resolveTemplateSettingsFromSearch("?template=not-a-template"),
    ).toBeNull();
  });

  it("hydrates studio payload drafts for UPI and Wi-Fi templates", () => {
    const upiTemplate = getPrimaryTemplateForUseCase("upi-payment");
    const upiDrafts = hydrateDraftsFromPayload(
      upiTemplate.payloadType,
      upiTemplate.text,
      DEFAULT_PAYLOAD_DRAFTS,
    );
    expect(upiDrafts.upi).toEqual({
      pa: "demo@okaxis",
      pn: "Demo Store",
      am: "",
      tn: "Counter payment",
    });
    const rebuiltUpi = buildPayload("upi", upiDrafts);
    expect(rebuiltUpi).toEqual({ ok: true, value: upiTemplate.text });

    const wifiTemplate = getPrimaryTemplateForUseCase("wifi");
    const wifiDrafts = hydrateDraftsFromPayload(
      wifiTemplate.payloadType,
      wifiTemplate.text,
      DEFAULT_PAYLOAD_DRAFTS,
    );
    expect(wifiDrafts.wifi).toEqual({
      ssid: "Studio Guest",
      password: "guest-demo-2026",
      encryption: "WPA",
      hidden: false,
    });
    const rebuiltWifi = buildPayload("wifi", wifiDrafts);
    expect(rebuiltWifi).toEqual({ ok: true, value: wifiTemplate.text });
  });

  it("builds serializable gallery cards linked to templates and guides", () => {
    const cards = getCatalogCardModels();
    expect(cards).toHaveLength(CATALOG_TEMPLATES.length);

    for (const card of cards) {
      const template = CATALOG_TEMPLATES.find(
        (candidate) => candidate.id === card.id,
      );
      const useCase = CATALOG_USE_CASES.find(
        (candidate) => candidate.id === card.useCase,
      );
      if (!template || !useCase) {
        throw new Error(`Incomplete catalog card: ${card.id}`);
      }

      expect(card.href).toBe(buildTemplateHref(template));
      expect(card.useCaseHref).toBe(useCase.path);
      expect(card.useCaseLabel).toBe(useCase.filterLabel);
      expect(card.previewSettings.size).toBe(card.previewSize);
      expect(card.previewSettings.frame).toEqual(template.frame);
      expect(card.previewBackground).toBeTruthy();
      expect(card.layoutLabel.length).toBeGreaterThan(0);
      expect(card.payloadLabel.length).toBeGreaterThan(0);
      expect(JSON.parse(JSON.stringify(card))).toEqual(card);
    }

    const cardIds: UseCaseId[] = cards.map((card) => card.useCase);
    expect(new Set(cardIds)).toEqual(new Set(CATALOG_USE_CASES.map((u) => u.id)));
    expect(DEFAULT_SETTINGS.frame.kind).toBe("none");
  });
});
