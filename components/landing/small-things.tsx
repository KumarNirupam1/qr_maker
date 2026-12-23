const DETAILS = [
  {
    title: "Error correction level H",
    body: "Every QR matrix reserves up to 30% Reed-Solomon recovery so centered logos and textured dots stay resilient.",
  },
  {
    title: "4-module quiet zone",
    body: "Frames, notches, and CTA labels are locked strictly outside the light margin required by ISO/IEC 18004.",
  },
  {
    title: "Protected finder eyes",
    body: "All three corner eyes retain their 1:1:3:1:1 optical ratio and 1-module light separator.",
  },
  {
    title: "Wi-Fi & UPI escaping",
    body: "Special characters in SSIDs and passwords escape automatically; payment templates prompt payee verification.",
  },
  {
    title: "Safe logo clearing",
    body: "Logos cap at 25% of QR width, resize in-browser to max 512px, and clear intersecting cells cleanly.",
  },
  {
    title: "Clean vector SVG",
    body: "Editable paths grouped cleanly for Figma and Illustrator. Raster grain is omitted with a clear notice.",
  },
  {
    title: "Light-area-only grain",
    body: "Deterministic paper speckle sits underneath dark modules so texture never degrades edge contrast.",
  },
  {
    title: "Shareable design URLs",
    body: "Settings sync directly to query params for quick hand-off. Uploaded logo files are never serialized.",
  },
  {
    title: "Honest print reminders",
    body: "Even a 4/4 automated pass reminds you to scan a printed proof on a real phone before bulk runs.",
  },
];

export function SmallThings() {
  return (
    <section className="border-t border-border bg-card/45">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="max-w-xl">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            Craft &amp; reliability
          </p>
          <h2 className="mt-3 text-3xl leading-[1.08] font-semibold tracking-[-0.03em] sm:text-4xl">
            And the small things.
          </h2>
        </div>

        <div className="mt-9 grid overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-2 lg:grid-cols-3">
          {DETAILS.map((item) => (
            <div
              key={item.title}
              className="border-b border-border p-6 sm:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-last-child(-n+3)]:border-b-0"
            >
              <h3 className="text-sm font-semibold tracking-[-0.01em] text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
