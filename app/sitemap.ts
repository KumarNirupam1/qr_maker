import type { MetadataRoute } from "next";

import { CATALOG_USE_CASES } from "@/lib/catalog";
import { getSiteUrl } from "@/lib/site-url";

const PUBLIC_ROUTES = [
  "/",
  "/gallery",
  "/pricing",
  "/privacy",
  "/terms",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  if (!siteUrl) {
    return [];
  }

  return [...PUBLIC_ROUTES, ...CATALOG_USE_CASES.map((useCase) => useCase.path)]
    .map((path) => ({
      url: new URL(path, siteUrl).toString(),
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : 0.7,
    }));
}
