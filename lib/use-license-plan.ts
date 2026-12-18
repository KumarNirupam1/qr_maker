"use client";

import { useEffect, useState } from "react";

import type { LicensePlan } from "@/lib/entitlements";
import { LICENSE_EVENT, readPlanFromStorage } from "@/lib/license";

export function useLicensePlan(): LicensePlan {
  const [plan, setPlan] = useState<LicensePlan>("free");

  useEffect(() => {
    const sync = () => {
      setPlan(readPlanFromStorage());
    };

    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(LICENSE_EVENT, sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(LICENSE_EVENT, sync);
    };
  }, []);

  return plan;
}
