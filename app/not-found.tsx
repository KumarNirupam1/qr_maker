import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CatMascot } from "@/components/brand/cat-mascot";
import { QoraMark } from "@/components/brand/qora-logo";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { qoraButtonClass } from "@/components/ui/qora-button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <QoraMark size={44} />
        <p className="mt-6 font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          404
        </p>
        <CatMascot variant="sad" className="mt-5 size-24" />
        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-4xl">
          This page went missing.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The link may be mistyped or the page moved. Your QR studio is still
          right here.
        </p>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row">
          <Link href="/" className={qoraButtonClass({ size: "md" })}>
            Open Studio
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/gallery"
            className={qoraButtonClass({ variant: "secondary", size: "md" })}
          >
            Browse gallery
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
