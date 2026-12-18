import type { ReactNode } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { AdminNav } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { requireOwnerPage } from "@/lib/admin/auth";

export async function AdminShell({ children }: { children: ReactNode }) {
  const actor = await requireOwnerPage();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-1 flex-col lg:flex-row">
      <aside className="border-b border-border bg-card/60 px-4 py-4 lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0 lg:px-5 lg:py-8">
        <div className="flex items-center justify-between gap-3 lg:items-start">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <span className="grid leading-tight">
              <span className="text-sm font-semibold tracking-tight">
                QR Studio
              </span>
              <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                Owner console
              </span>
            </span>
          </Link>
          <div className="lg:hidden">
            <SignOutButton />
          </div>
        </div>

        <div className="mt-5 lg:mt-8">
          <AdminNav />
        </div>

        <div className="mt-6 hidden border-t border-border/80 pt-5 lg:block">
          <p className="truncate text-xs text-muted-foreground" title={actor.email}>
            Signed in as
          </p>
          <p className="mt-0.5 truncate text-sm font-medium" title={actor.email}>
            {actor.email}
          </p>
          <div className="mt-3">
            <SignOutButton />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminShellFallback() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-1 items-center justify-center px-4">
      <p className="text-sm text-muted-foreground" role="status">
        Checking owner session…
      </p>
    </div>
  );
}
