import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getAuth } from "@/lib/auth";
import { isOwnerEmail } from "@/lib/admin/authorization";

export interface AdminActor {
  userId: string;
  email: string;
  name: string;
}

export class AdminAuthError extends Error {
  constructor() {
    super("Admin authorization required.");
    this.name = "AdminAuthError";
  }
}

type OwnerAuthState =
  | { actor: AdminActor; reason: null }
  | { actor: null; reason: "unauthenticated" | "owner-mismatch" };

async function getOwnerAuthState(): Promise<OwnerAuthState> {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session?.user) {
    return { actor: null, reason: "unauthenticated" };
  }
  if (!isOwnerEmail(session.user.email, process.env.ADMIN_EMAIL)) {
    return { actor: null, reason: "owner-mismatch" };
  }
  return {
    actor: {
      userId: session.user.id,
      email: session.user.email,
      name: session.user.name,
    },
    reason: null,
  };
}

export async function getOwnerActor(): Promise<AdminActor | null> {
  const state = await getOwnerAuthState();
  return state.actor;
}

export async function requireOwnerPage(): Promise<AdminActor> {
  const state = await getOwnerAuthState();
  if (!state.actor) {
    redirect(
      state.reason === "owner-mismatch"
        ? "/admin/login?error=owner-mismatch"
        : "/admin/login",
    );
  }
  return state.actor;
}

export async function requireOwnerAction(): Promise<AdminActor> {
  const actor = await getOwnerActor();
  if (!actor) {
    throw new AdminAuthError();
  }
  return actor;
}
