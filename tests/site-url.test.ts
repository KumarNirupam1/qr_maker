import { describe, expect, it } from "vitest";

import { getSiteUrl } from "@/lib/site-url";

describe("site URL configuration", () => {
  it("uses the explicitly configured public origin", () => {
    expect(
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://qr.example",
        NODE_ENV: "production",
      })?.toString(),
    ).toBe("https://qr.example/");
  });

  it("uses Vercel's production host when no public URL is configured", () => {
    expect(
      getSiteUrl({
        VERCEL_PROJECT_PRODUCTION_URL: "qr-studio.vercel.app",
        NODE_ENV: "production",
      })?.toString(),
    ).toBe("https://qr-studio.vercel.app/");
  });

  it("uses localhost only for development and omits production URLs when unset", () => {
    expect(getSiteUrl({ NODE_ENV: "development" })?.toString()).toBe(
      "http://localhost:3000/",
    );
    expect(
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: "",
        NODE_ENV: "development",
      })?.toString(),
    ).toBe("http://localhost:3000/");
    expect(getSiteUrl({ NODE_ENV: "production" })).toBeUndefined();
  });

  it("rejects non-origin or non-HTTP site URLs", () => {
    expect(() =>
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://qr.example/studio",
        NODE_ENV: "production",
      }),
    ).toThrow(/must be an origin/);
    expect(() =>
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: "ftp://qr.example",
        NODE_ENV: "production",
      }),
    ).toThrow(/must use HTTP or HTTPS/);
  });
});
