import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, STYLE_PRESETS, getPresetStyle } from "@/lib/presets";
import {
  parseSettingsFromSearch,
  serializeSettingsToSearch,
} from "@/lib/url-state";
import type { StyleSettings } from "@/types";

describe("URL state serialization", () => {
  it("round-trips full style settings including frame and payload", () => {
    const preset = STYLE_PRESETS[0];
    const settings: StyleSettings = {
      ...DEFAULT_SETTINGS,
      ...getPresetStyle(preset),
      payloadType: "wifi",
      text: "WIFI:T:WPA;S:Café Wi-Fi;P:p@ss;word;;",
      fill: {
        kind: "gradient",
        colors: ["#1b3a8c", "#3e6fd0"],
        angle: 60,
      },
      background: { kind: "solid", colors: ["#f6f1e4"] },
      grain: 0.35,
      halftoneStrength: 0.7,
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

    expect(parsed.found).toBe(true);
    expect(parsed.settings).toEqual(settings);
    expect(parseSettingsFromSearch(`?${query}`).settings).toEqual(settings);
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
      "?type=bogus&shape=triangle&finder=hex&fill=gradient%7Cred&bg=solid%7Cjavascript%3Aalert(1)&grain=9&halftone=-3&quiet=-5&size=99999&frame=weird&labelColor=not-a-color",
    );

    expect(parsed.found).toBe(true);
    expect(parsed.settings.payloadType).toBe(DEFAULT_SETTINGS.payloadType);
    expect(parsed.settings.moduleShape).toBe(DEFAULT_SETTINGS.moduleShape);
    expect(parsed.settings.finderShape).toBe(DEFAULT_SETTINGS.finderShape);
    expect(parsed.settings.fill).toEqual(DEFAULT_SETTINGS.fill);
    expect(parsed.settings.background).toEqual(DEFAULT_SETTINGS.background);
    expect(parsed.settings.grain).toBe(1);
    expect(parsed.settings.halftoneStrength).toBe(0);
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
