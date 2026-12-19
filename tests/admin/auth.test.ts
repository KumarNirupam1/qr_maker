import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  headers: vi.fn(),
  getSession: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/lib/auth", () => ({
  getAuth: () => ({ api: { getSession: mocks.getSession } }),
}));

import {
  AdminAuthError,
  getOwnerActor,
  requireOwnerAction,
  requireOwnerPage,
} from "@/lib/admin/auth";

class RedirectError extends Error {
  readonly url: string;

  constructor(url: string) {
    super(`Redirected to ${url}`);
    this.url = url;
  }
}

const OWNER_SESSION = {
  user: {
    id: "owner-user-1",
    email: "Owner@QRStudio.Local",
    name: "QR Studio Owner",
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("ADMIN_EMAIL", " owner@qrstudio.local ");
  mocks.headers.mockResolvedValue(new Headers());
  mocks.redirect.mockImplementation((url: string) => {
    throw new RedirectError(url);
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("owner admin authorization", () => {
  it("returns the owner actor for a matching session email", async () => {
    mocks.getSession.mockResolvedValue(OWNER_SESSION);

    await expect(getOwnerActor()).resolves.toEqual({
      userId: "owner-user-1",
      email: "Owner@QRStudio.Local",
      name: "QR Studio Owner",
    });
    await expect(requireOwnerAction()).resolves.toMatchObject({
      userId: "owner-user-1",
    });
  });

  it("returns null when no session exists", async () => {
    mocks.getSession.mockResolvedValue(null);

    await expect(getOwnerActor()).resolves.toBeNull();
    await expect(requireOwnerAction()).rejects.toBeInstanceOf(AdminAuthError);
  });

  it("rejects an authenticated non-owner session", async () => {
    mocks.getSession.mockResolvedValue({
      user: {
        id: "other-user-1",
        email: "other@qrstudio.local",
        name: "Other User",
      },
    });

    await expect(getOwnerActor()).resolves.toBeNull();
    await expect(requireOwnerAction()).rejects.toBeInstanceOf(AdminAuthError);
  });

  it("redirects unauthenticated page requests to the login page", async () => {
    mocks.getSession.mockResolvedValue(null);

    await expect(requireOwnerPage()).rejects.toMatchObject({
      url: "/admin/login",
    });
  });

  it("reports an owner mismatch separately on page requests", async () => {
    mocks.getSession.mockResolvedValue({
      user: {
        id: "other-user-1",
        email: "other@qrstudio.local",
        name: "Other User",
      },
    });

    await expect(requireOwnerPage()).rejects.toMatchObject({
      url: "/admin/login?error=owner-mismatch",
    });
  });

  it("returns the actor when the page request is authorized", async () => {
    mocks.getSession.mockResolvedValue(OWNER_SESSION);

    await expect(requireOwnerPage()).resolves.toEqual({
      userId: "owner-user-1",
      email: "Owner@QRStudio.Local",
      name: "QR Studio Owner",
    });
    expect(mocks.redirect).not.toHaveBeenCalled();
  });
});
