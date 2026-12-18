import { describe, expect, it } from "vitest";

import { isOwnerEmail, normalizeAdminEmail } from "@/lib/admin/authorization";
import {
  formatAdminTimestamp,
  formatAuditValue,
  getAdminActionLabel,
  getAuditMetadataPreview,
} from "@/lib/admin/presentation";

describe("admin authorization", () => {
  it("normalizes owner emails before comparing", () => {
    expect(normalizeAdminEmail("  Owner@QRStudio.Local  ")).toBe(
      "owner@qrstudio.local",
    );
    expect(isOwnerEmail(" Owner@QRStudio.Local ", "owner@qrstudio.local")).toBe(
      true,
    );
    expect(isOwnerEmail("owner@qrstudio.local", "OWNER@qrstudio.local ")).toBe(
      true,
    );
  });

  it("rejects missing, blank, and non-allowlisted identities", () => {
    expect(isOwnerEmail(null, "owner@qrstudio.local")).toBe(false);
    expect(isOwnerEmail(undefined, "owner@qrstudio.local")).toBe(false);
    expect(isOwnerEmail("owner@qrstudio.local", undefined)).toBe(false);
    expect(isOwnerEmail("owner@qrstudio.local", null)).toBe(false);
    expect(isOwnerEmail("owner@qrstudio.local", "   ")).toBe(false);
    expect(isOwnerEmail("other@qrstudio.local", "owner@qrstudio.local")).toBe(
      false,
    );
    expect(isOwnerEmail("", "")).toBe(false);
  });
});

describe("admin presentation", () => {
  it("labels known actions and humanizes unknown ones", () => {
    expect(getAdminActionLabel("catalog.published")).toBe(
      "Catalog entry published",
    );
    expect(getAdminActionLabel("admin.owner.password_reset")).toBe(
      "Owner password reset",
    );
    expect(getAdminActionLabel("custom.some-event")).toBe("Custom Some Event");
  });

  it("formats deterministic UTC timestamps and preserves invalid values", () => {
    expect(formatAdminTimestamp("2026-12-17T09:05:00.000Z")).toBe(
      "2026-12-17 09:05 UTC",
    );
    expect(formatAdminTimestamp("not-a-date")).toBe("not-a-date");
  });

  it("builds safe metadata previews without treating structured values as text", () => {
    expect(getAuditMetadataPreview({})).toBe("No additional details");
    expect(
      getAuditMetadataPreview({
        title: "Menu Table Tent",
        slug: "menu-table-tent",
        version: 2,
        note: "ignored in title preview",
      }),
    ).toBe("Menu Table Tent · menu-table-tent · v2");
    expect(
      getAuditMetadataPreview({
        source: "cli",
        nested: { secret: true },
        flag: false,
      }),
    ).toBe("source: cli · nested: [structured] · flag: false");
    expect(formatAuditValue(null)).toBe("—");
    expect(formatAuditValue(undefined)).toBe("—");
    expect(formatAuditValue("ok")).toBe("ok");
    expect(formatAuditValue(12)).toBe("12");
    expect(formatAuditValue(true)).toBe("true");
    expect(formatAuditValue(["x"])).toBe("[structured]");
  });
});
