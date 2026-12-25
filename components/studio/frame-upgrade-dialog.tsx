"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";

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
  if (!open || typeof document === "undefined") {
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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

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

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-[#160c34]/40 p-3 backdrop-blur-md sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="frame-upgrade-title"
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] border border-white/85 bg-white p-5 text-ink shadow-[0_40px_100px_-30px_rgba(35,15,95,0.65)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 rounded-t-[1.75rem] bg-[radial-gradient(circle_at_20%_0%,rgba(109,74,255,0.14),transparent_55%),radial-gradient(circle_at_85%_10%,rgba(155,216,255,0.24),transparent_55%)]"
        />

        <div className="relative grid gap-5">
          <h2
            id="frame-upgrade-title"
            className="font-display text-2xl leading-none font-semibold tracking-[-0.04em]"
          >
            Upgrade to add frames
          </h2>

          <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-hairline bg-[#eff4ee] p-4">
            {previewSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewSrc}
                alt="Example QR code with a frame"
                draggable={false}
                className="h-full max-h-[230px] w-auto max-w-full object-contain drop-shadow-[0_18px_30px_-22px_rgba(35,15,95,0.45)]"
              />
            ) : null}
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">
            This is a premium feature. Add frames to your QR Codes by upgrading
            to the Pro plan.
          </p>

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
              className={qoraButtonClass({
                size: "md",
              })}
            >
              {isStartingCheckout ? (
                <Loader2
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              Upgrade now
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
