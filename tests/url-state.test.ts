import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, QR_STYLES, getStylePatch } from "@/lib/presets";
import {
  parseSettingsFromSearch,
  serializeSettingsToSearch,
} from "@/lib/url-state";
import type { StyleSettings } from "@/types";

describe("URL state serialization", () => {
  it("round-trips style settings including frame and type without payload text", () => {
    const style = QR_STYLES[3];
    const settings: StyleSettings = {
      ...DEFAULT_SETTINGS,
      ...getStylePatch(style),
      payloadType: "wifi",
      text: "WIFI:T:WPA;S:Café Wi-Fi;P:p@ss;word;;",
      fill: {
        kind: "gradient",
        colors: ["#1b3a8c", "#3e6fd0"],
        angle: 60,
      },
      background: { kind: "solid", colors: ["#f6f1e4"] },
      artisticStyle: "circuit",
      quietZone: 6,
      size: 2048,
      frame: {
        kind: "ticket",
        label: "Scan for menu",
        labelColor: "#123456",
      },
    };

    const query = serializeSettingsToSearch(settings);
    const parsed = parseSettingsFromSearch(query);
    const expected = { ...settings, text: DEFAULT_SETTINGS.text };

    expect(new URLSearchParams(query).has("text")).toBe(false);
    expect(query).not.toContain("Caf%C3%A9");
    expect(query).not.toContain("p%40ss");
    expect(parsed.found).toBe(true);
    expect(parsed.settings).toEqual(expected);
    expect(parseSettingsFromSearch(`?${query}`).settings).toEqual(expected);
  });

  it("never serializes Wi-Fi names, passwords, or encoded payload content", () => {
    const settings: StyleSettings = {
      ...DEFAULT_SETTINGS,
      payloadType: "wifi",
      text: "WIFI:T:WPA;S:PrivateNetwork;P:super-secret-password;;",
    };

    const query = serializeSettingsToSearch(settings);
    const params = new URLSearchParams(query);

    expect(params.get("type")).toBe("wifi");
    expect(params.has("text")).toBe(false);
    expect(query).not.toContain("WIFI");
    expect(query).not.toContain("PrivateNetwork");
    expect(query).not.toContain("super-secret-password");
  });

  it("ignores legacy URL payload text and keeps the base content", () => {
    const base: StyleSettings = {
      ...DEFAULT_SETTINGS,
      text: "Private content kept in memory",
    };
    const legacy = parseSettingsFromSearch(
      "?type=wifi&text=WIFI%3AT%3AWPA%3BS%3ASecret%3BP%3Dhunter2%3B%3B&shape=rounded",
      base,
    );

    expect(legacy.found).toBe(true);
    expect(legacy.settings.text).toBe(base.text);
    expect(legacy.settings.payloadType).toBe("wifi");
    expect(legacy.settings.moduleShape).toBe("rounded");

    const textOnly = parseSettingsFromSearch("?text=SECRET_PAYLOAD", base);
    expect(textOnly.found).toBe(false);
    expect(textOnly.settings).toEqual(base);
  });

  it("never serializes uploaded logo data", () => {
    const settings: StyleSettings = {
      ...DEFAULT_SETTINGS,
      logo: {
        dataUrl: "data:image/png;base64,SECRET_LOGO_DATA",
        scale: 0.2,
        padding: 0.75,
        shape: "rounded",
      },
    };

    const query = serializeSettingsToSearch(settings);
    const parsed = parseSettingsFromSearch(query);

    expect(query).not.toContain("SECRET_LOGO_DATA");
    expect(query).not.toContain("logo");
    expect(parsed.settings.logo).toBeUndefined();
  });

  it("falls back safely for invalid query values", () => {
    const parsed = parseSettingsFromSearch(
      "?type=bogus&shape=triangle&finder=hex&artistic=weird&fill=gradient%7Cred&bg=solid%7Cjavascript%3Aalert(1)&quiet=-5&size=99999&frame=weird&labelColor=not-a-color",
    );

    expect(parsed.found).toBe(true);
    expect(parsed.settings.payloadType).toBe(DEFAULT_SETTINGS.payloadType);
    expect(parsed.settings.moduleShape).toBe(DEFAULT_SETTINGS.moduleShape);
    expect(parsed.settings.finderShape).toBe(DEFAULT_SETTINGS.finderShape);
    expect(parsed.settings.fill).toEqual(DEFAULT_SETTINGS.fill);
    expect(parsed.settings.background).toEqual(DEFAULT_SETTINGS.background);
    expect(parsed.settings.artisticStyle).toBe("none");
    expect(parsed.settings.quietZone).toBe(4);
    expect(parsed.settings.size).toBe(4096);
    expect(parsed.settings.frame).toEqual(DEFAULT_SETTINGS.frame);
  });

  it("returns base settings when the query has no setting keys", () => {
    const parsed = parseSettingsFromSearch("?utm_source=test");

    expect(parsed.found).toBe(false);
    expect(parsed.settings).toEqual(DEFAULT_SETTINGS);
  });

  it("parses frame labels and validates label colors", () => {
    const parsed = parseSettingsFromSearch(
      "?frame=card&label=Leave%20a%20review&labelColor=%23123456",
    );

    expect(parsed.found).toBe(true);
    expect(parsed.settings.frame).toEqual({
      kind: "card",
      label: "Leave a review",
      labelColor: "#123456",
    });

    const badColor = parseSettingsFromSearch(
      "?frame=stamp&label=Join%20Wi-Fi&labelColor=red",
    );
    expect(badColor.settings.frame).toEqual({
      kind: "stamp",
      label: "Join Wi-Fi",
    });

    const noneFrame = parseSettingsFromSearch(
      "?frame=none&label=ignored&labelColor=%23123456",
    );
    expect(noneFrame.settings.frame).toEqual({ kind: "none" });
  });

  it("round-trips print-kit frame kinds", () => {
    for (const kind of ["counter-card", "table-tent", "sticker"] as const) {
      const settings: StyleSettings = {
        ...DEFAULT_SETTINGS,
        text: "https://example.com/menu",
        frame: {
          kind,
          label: "Scan for menu",
          labelColor: "#123456",
        },
      };
      const parsed = parseSettingsFromSearch(
        serializeSettingsToSearch(settings),
      );

      expect(parsed.found, kind).toBe(true);
      expect(parsed.settings.frame, kind).toEqual(settings.frame);
    }
  });
});
