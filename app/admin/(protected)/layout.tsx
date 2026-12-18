import type { ReactNode } from "react";
import { Suspense } from "react";

import {
  AdminShell,
  AdminShellFallback,
} from "@/components/admin/admin-shell";

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellFallback />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
