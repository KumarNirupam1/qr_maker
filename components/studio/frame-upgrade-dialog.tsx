"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { startCheckout } from "@/lib/checkout-client";
import type { LicensePlan } from "@/lib/entitlements";

interface FrameUpgradeDialogProps {
  open: boolean;
  onClose: () => void;
  previewSrc: string | null;
  licensePlan: LicensePlan;
  checkoutEnabled: boolean;
}

export function FrameUpgradeDialog({
  open,
  onClose,
  previewSrc,
  licensePlan,
  checkoutEnabled,
}: FrameUpgradeDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <FrameUpgradeDialogContent
      onClose={onClose}
      previewSrc={previewSrc}
      licensePlan={licensePlan}
      checkoutEnabled={checkoutEnabled}
    />
  );
}

function FrameUpgradeDialogContent({
  onClose,
  previewSrc,
  licensePlan,
  checkoutEnabled,
}: Omit<FrameUpgradeDialogProps, "open">) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const [message, setMessage] = useState("");
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);

  useEffect(() => {
    cancelButtonRef.current?.focus();
  }, []);

  async function handleUpgrade() {
    if (!checkoutEnabled) {
      setMessage("Checkout setup is pending. Please try again soon.");
      return;
    }

    setMessage("");
    setIsStartingCheckout(true);
    try {
      const result = await startCheckout(
        licensePlan === "clean_qr" ? "pro_upgrade" : "pro",
      );
      if (!result.ok) {
        setMessage(result.message);
      }
    } finally {
      setIsStartingCheckout(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) {
          onClose();
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="w-[calc(100%-2rem)] max-w-lg gap-4 rounded-xl border border-border bg-background p-5 text-foreground sm:max-w-lg sm:p-6"
      >
        <DialogHeader className="gap-1.5">
          <DialogTitle className="text-lg font-semibold tracking-[-0.015em]">
            Upgrade to add frames
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            This is a premium feature. Add frames to your QR codes by upgrading
            to the Pro plan.
          </DialogDescription>
        </DialogHeader>

        <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/30 p-4">
          {previewSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewSrc}
              alt="Example QR code with a frame"
              draggable={false}
              className="h-full max-h-[230px] w-auto max-w-full object-contain"
            />
          ) : null}
        </div>

        {message ? (
          <p role="status" className="text-xs leading-relaxed text-destructive">
            {message}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onClose}
            className={qoraButtonClass({
              variant: "secondary",
              size: "md",
            })}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleUpgrade()}
            disabled={isStartingCheckout}
            className={qoraButtonClass({ size: "md" })}
          >
            {isStartingCheckout ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            Upgrade now
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
