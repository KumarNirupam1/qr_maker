import "server-only";

import { betterAuth } from "better-auth";

import { getDatabasePool } from "@/lib/db";

type AuthGlobal = typeof globalThis & {
  qrStudioAuth?: ReturnType<typeof createAuth>;
};

const globalForAuth = globalThis as AuthGlobal;

function getAuthBaseUrl(): string | undefined {
  const configured = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return process.env.NODE_ENV === "production" ? undefined : "http://localhost:3000";
}

function getAuthSecret(): string | undefined {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_SECRET is required in production.");
  }
  return secret;
}

function createAuth() {
  const baseURL = getAuthBaseUrl();
  if (!baseURL) {
    throw new Error("BETTER_AUTH_URL is required in production.");
  }

  return betterAuth({
    appName: "QR Studio Admin",
    baseURL,
    secret: getAuthSecret(),
    database: getDatabasePool(),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      requireEmailVerification: false,
    },
    session: {
      expiresIn: 60 * 60 * 8,
      updateAge: 60 * 60,
      cookieCache: { enabled: false },
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 120,
      storage: "database",
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
      },
    },
    advanced: {
      useSecureCookies: process.env.NODE_ENV === "production",
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      },
    },
  });
}

export function getAuth(): ReturnType<typeof createAuth> {
  if (!globalForAuth.qrStudioAuth) {
    globalForAuth.qrStudioAuth = createAuth();
  }
  return globalForAuth.qrStudioAuth;
}
