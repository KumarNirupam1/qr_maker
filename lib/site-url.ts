interface SiteUrlEnvironment {
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  NODE_ENV?: string;
}

export function getSiteUrl(
  environment: SiteUrlEnvironment = process.env,
): URL | undefined {
  const configuredUrl = environment.NEXT_PUBLIC_SITE_URL?.trim() || undefined;
  const vercelHost =
    environment.VERCEL_PROJECT_PRODUCTION_URL?.trim() || undefined;
  const rawUrl =
    configuredUrl ??
    (vercelHost
      ? vercelHost.includes("://")
        ? vercelHost
        : `https://${vercelHost}`
      : undefined);

  if (!rawUrl) {
    return environment.NODE_ENV === "production"
      ? undefined
      : new URL("http://localhost:3000");
  }

  const siteUrl = new URL(rawUrl);
  if (siteUrl.protocol !== "https:" && siteUrl.protocol !== "http:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
  }
  if (siteUrl.pathname !== "/" || siteUrl.search || siteUrl.hash) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an origin without a path.");
  }

  return siteUrl;
}
