import { describe, expect, it } from "vitest";

import {
  buildEmailPayload,
  buildPayload,
  buildPhonePayload,
  buildTextPayload,
  buildUpiPayload,
  buildVCardPayload,
  buildWifiPayload,
  DEFAULT_PAYLOAD_DRAFTS,
  escapeWifiValue,
  hydrateDraftsFromPayload,
  normalizeUrl,
} from "@/lib/payload";

describe("payload builders", () => {
  describe("URL normalization", () => {
    it("adds https:// when scheme is missing and preserves valid URLs", () => {
      expect(normalizeUrl("  qrstudio.in/menu  ")).toEqual({
        ok: true,
        value: "https://qrstudio.in/menu",
      });

      expect(normalizeUrl("http://localhost:3000/test")).toEqual({
        ok: true,
        value: "http://localhost:3000/test",
      });
    });

    it("rejects empty, malformed, or non-http URLs", () => {
      expect(normalizeUrl("   ").ok).toBe(false);
      expect(normalizeUrl("not a url").ok).toBe(false);
      expect(normalizeUrl("javascript:alert(1)").ok).toBe(false);
      expect(normalizeUrl("example").ok).toBe(false);
    });
  });

  describe("plain text", () => {
    it("keeps valid text as-is and rejects blank text", () => {
      expect(buildTextPayload({ text: "Table 12" })).toEqual({
        ok: true,
        value: "Table 12",
      });
      expect(buildTextPayload({ text: "   " }).ok).toBe(false);
    });
  });

  describe("Wi-Fi escaping and formatting", () => {
    it("escapes backslash, semicolon, comma, colon, and double quotes", () => {
      expect(escapeWifiValue(`Cafe\\A;B,C:D"E`)).toBe(
        `Cafe\\\\A\\;B\\,C\\:D\\"E`,
      );
    });

    it("formats WPA, hidden, and nopass Wi-Fi strings", () => {
      expect(
        buildWifiPayload({
          ssid: "Roast;Cafe:5G",
          password: `pass"1,2\\3`,
          encryption: "WPA",
          hidden: true,
        }),
      ).toEqual({
        ok: true,
        value: `WIFI:T:WPA;S:Roast\\;Cafe\\:5G;P:pass\\"1\\,2\\\\3;H:true;;`,
      });

      expect(
        buildWifiPayload({
          ssid: "GuestNet",
          password: "ignored",
          encryption: "nopass",
          hidden: false,
        }),
      ).toEqual({
        ok: true,
        value: "WIFI:T:nopass;S:GuestNet;P:;H:false;;",
      });
    });

    it("requires SSID and password for WPA/WEP", () => {
      expect(
        buildWifiPayload({
          ssid: "",
          password: "secret",
          encryption: "WPA",
          hidden: false,
        }).ok,
      ).toBe(false);

      expect(
        buildWifiPayload({
          ssid: "Home",
          password: "",
          encryption: "WPA",
          hidden: false,
        }).ok,
      ).toBe(false);
    });
  });

  describe("UPI payment links", () => {
    it("encodes UPI parameters with %20 spaces and optional amount/note", () => {
      expect(
        buildUpiPayload({
          pa: "roast@okicici",
          pn: "Roast & Co",
          am: "250.50",
          tn: "Table 4",
        }),
      ).toEqual({
        ok: true,
        value:
          "upi://pay?pa=roast%40okicici&pn=Roast%20%26%20Co&am=250.50&cu=INR&tn=Table%204",
      });

      expect(
        buildUpiPayload({
          pa: "merchant@upi",
          pn: "Cafe",
        }),
      ).toEqual({
        ok: true,
        value: "upi://pay?pa=merchant%40upi&pn=Cafe&cu=INR",
      });
    });

    it("rejects invalid UPI IDs, missing payee, or invalid amounts", () => {
      expect(buildUpiPayload({ pa: "invalid-upi", pn: "Shop" }).ok).toBe(false);
      expect(buildUpiPayload({ pa: "a@b", pn: "" }).ok).toBe(false);
      expect(
        buildUpiPayload({ pa: "a@b", pn: "Shop", am: "-10" }).ok,
      ).toBe(false);
    });
  });

  describe("email and phone", () => {
    it("builds mailto URIs with optional subject and body", () => {
      expect(
        buildEmailPayload({
          address: "hello@qrstudio.in",
          subject: "Order Inquiry",
          body: "Hi there!",
        }),
      ).toEqual({
        ok: true,
        value:
          "mailto:hello@qrstudio.in?subject=Order%20Inquiry&body=Hi%20there!",
      });

      expect(buildEmailPayload({ address: "bad-email" }).ok).toBe(false);
    });

    it("builds tel URIs while stripping formatting characters", () => {
      expect(buildPhonePayload({ number: "+91 98765-43210" })).toEqual({
        ok: true,
        value: "tel:+919876543210",
      });
      expect(buildPhonePayload({ number: "123" }).ok).toBe(false);
    });
  });

  describe("vCard 3.0", () => {
    it("escapes vCard fields and normalizes website URL", () => {
      const result = buildVCardPayload({
        fullName: "Asha, Verma",
        org: "Studio; North",
        phone: "+91 98765 43210",
        email: "asha@example.com",
        url: "example.com",
      });

      expect(result).toEqual({
        ok: true,
        value: [
          "BEGIN:VCARD",
          "VERSION:3.0",
          "FN:Asha\\, Verma",
          "ORG:Studio\\; North",
          "TEL:+91 98765 43210",
          "EMAIL:asha@example.com",
          "URL:https://example.com/",
          "END:VCARD",
        ].join("\n"),
      });
    });

    it("validates required name and optional email/url", () => {
      expect(buildVCardPayload({ fullName: "" }).ok).toBe(false);
      expect(
        buildVCardPayload({ fullName: "Asha", email: "bad" }).ok,
      ).toBe(false);
      expect(
        buildVCardPayload({ fullName: "Asha", url: "not-valid" }).ok,
      ).toBe(false);
    });
  });

  describe("buildPayload dispatcher", () => {
    it("dispatches to the selected payload builder", () => {
      expect(buildPayload("url", DEFAULT_PAYLOAD_DRAFTS)).toEqual({
        ok: true,
        value: "https://example.com/",
      });
    });
  });

  describe("shared-link draft hydration", () => {
    it("restores URL, text, Wi-Fi, UPI, email, phone, and vCard drafts", () => {
      expect(
        hydrateDraftsFromPayload(
          "url",
          "https://qrstudio.in/menu",
          DEFAULT_PAYLOAD_DRAFTS,
        ).url,
      ).toEqual({ url: "https://qrstudio.in/menu" });

      expect(
        hydrateDraftsFromPayload(
          "text",
          "Table 12",
          DEFAULT_PAYLOAD_DRAFTS,
        ).text,
      ).toEqual({ text: "Table 12" });

      const wifiInput = {
        ssid: "Roast;Cafe:5G",
        password: `pass"1,2\\3`,
        encryption: "WPA" as const,
        hidden: true,
      };
      const wifiBuilt = buildWifiPayload(wifiInput);
      expect(wifiBuilt.ok).toBe(true);
      if (wifiBuilt.ok) {
        expect(
          hydrateDraftsFromPayload(
            "wifi",
            wifiBuilt.value,
            DEFAULT_PAYLOAD_DRAFTS,
          ).wifi,
        ).toEqual(wifiInput);
      }

      const upiInput = {
        pa: "roast@okicici",
        pn: "Roast & Co",
        am: "250.50",
        tn: "Table 4",
      };
      const upiBuilt = buildUpiPayload(upiInput);
      expect(upiBuilt.ok).toBe(true);
      if (upiBuilt.ok) {
        expect(
          hydrateDraftsFromPayload(
            "upi",
            upiBuilt.value,
            DEFAULT_PAYLOAD_DRAFTS,
          ).upi,
        ).toEqual(upiInput);
      }

      const emailBuilt = buildEmailPayload({
        address: "hello@qrstudio.in",
        subject: "Order Inquiry",
        body: "Hi there!",
      });
      expect(emailBuilt.ok).toBe(true);
      if (emailBuilt.ok) {
        expect(
          hydrateDraftsFromPayload(
            "email",
            emailBuilt.value,
            DEFAULT_PAYLOAD_DRAFTS,
          ).email,
        ).toEqual({
          address: "hello@qrstudio.in",
          subject: "Order Inquiry",
          body: "Hi there!",
        });
      }

      expect(
        hydrateDraftsFromPayload(
          "phone",
          "tel:+919876543210",
          DEFAULT_PAYLOAD_DRAFTS,
        ).phone,
      ).toEqual({ number: "+919876543210" });

      const vcardBuilt = buildVCardPayload({
        fullName: "Asha, Verma",
        org: "Studio; North",
        phone: "+91 98765 43210",
        email: "asha@example.com",
        url: "example.com",
      });
      expect(vcardBuilt.ok).toBe(true);
      if (vcardBuilt.ok) {
        expect(
          hydrateDraftsFromPayload(
            "vcard",
            vcardBuilt.value,
            DEFAULT_PAYLOAD_DRAFTS,
          ).vcard,
        ).toEqual({
          fullName: "Asha, Verma",
          org: "Studio; North",
          phone: "+91 98765 43210",
          email: "asha@example.com",
          url: "https://example.com/",
        });
      }
    });
  });
});
