import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/create", label: "Create" },
  { href: "/gallery", label: "Design Catalog" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border/80">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-medium text-foreground">QR Studio</span>
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-1 sm:items-end">
          <p>Your QR is generated in your browser. Nothing is uploaded.</p>
          <p>Always test a printed copy with your phone.</p>
        </div>
      </div>
    </footer>
  );
}
