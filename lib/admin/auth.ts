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

export async function getOwnerActor(): Promise<AdminActor | null> {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session?.user) {
    return null;
  }
  if (!isOwnerEmail(session.user.email, process.env.ADMIN_EMAIL)) {
    return null;
  }
  return {
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
  };
}

export async function requireOwnerPage(): Promise<AdminActor> {
  const actor = await getOwnerActor();
  if (!actor) {
    redirect("/admin/login");
  }
  return actor;
}

export async function requireOwnerAction(): Promise<AdminActor> {
  const actor = await getOwnerActor();
  if (!actor) {
    throw new AdminAuthError();
  }
  return actor;
}
