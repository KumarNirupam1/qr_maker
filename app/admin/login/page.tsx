import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/login-form";
import { getOwnerActor } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Owner sign in",
};

async function LoginGate() {
  const actor = await getOwnerActor();
  if (actor) {
    redirect("/admin");
  }
  return <LoginForm />;
}

export default function AdminLoginPage() {
  return (
    <main className="relative flex min-h-screen flex-1 items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(20,20,20,0.06),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(143,46,16,0.08),transparent_40%)]"
      />
      <div className="relative flex w-full justify-center">
        <Suspense
          fallback={
            <div
              role="status"
              className="rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground"
            >
              Checking session…
            </div>
          }
        >
          <LoginGate />
        </Suspense>
      </div>
    </main>
  );
}
