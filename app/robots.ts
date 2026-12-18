import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site-url";

const PRIVATE_PATHS = ["/create", "/admin", "/api"];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "Claude-SearchBot",
          "Claude-User",
          "PerplexityBot",
          "Perplexity-User",
          "Googlebot",
          "Bingbot",
        ],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      {
        userAgent: ["GPTBot", "ClaudeBot", "CCBot", "Applebot-Extended"],
        disallow: "/",
      },
    ],
    ...(siteUrl
      ? { sitemap: new URL("/sitemap.xml", siteUrl).toString() }
      : {}),
  };
}
