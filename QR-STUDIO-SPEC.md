# QR Studio: detailed project spec

Use this file as the source of truth for opencode, GitHub Copilot or any coding agent. Work in the phases at the bottom, one at a time, and verify each before moving on.

---

## 1. Product summary

**QR Studio** is a website where anyone (individuals, creators, small businesses) creates **textured, multi-color, brand-ready static QR codes** and **print-ready design kits**—from a curated catalog, manual studio controls, or an **AI Style Copilot**—and downloads them with a **one-time payment** (no subscriptions). Every code is **automatically scan-tested** in the browser before download.

**Positioning:** "QR codes worth scanning. Pay once, works forever." Art-direction first (halftone, duotone, paper grain, pixel, engraved), with a logo in the middle, print frames, use-case catalog, and AI-assisted styling.

**Core differentiators**
1. Texture and art styles, not only dot shapes and gradients.
2. **Scan check** with a clear Passed / Risky / Failed badge.
3. **Design Catalog & Print Kits** (company logo, restaurant menu, wedding, link-in-bio, UPI/payment, review link, Wi-Fi card).
4. **AI Style Copilot** that translates plain-English prompts or uploaded logos into validated, scan-safe `StyleSettings` (never raw diffusion QR pixels).
5. Private & permanent by default: all QR rendering happens in the browser, codes never expire, and no account is needed for basic use.

**Non-goals for v1:** AI image-generated QR pixels (ControlNet/diffusion art hiding a QR), dynamic/editable URL forwarding, customer accounts or saved customer projects, per-code scan analytics, and server-side image/payload storage. A private owner/admin identity is separate from customer accounts. If an admin console is added, it may persist catalog and business configuration only; it must never receive user QR payloads or uploaded logos.

---

## 2. Target users

| User | Wants |
|---|---|
| Small business owner | Branded QR with logo for menu, review link, payment link, printed on cards/table stands |
| Creator / freelancer | Pretty QR for link-in-bio, portfolio, business card |
| Event/wedding host | Themed QR for invites and signage |
| Developer/designer | Clean SVG/PNG export without sign-up |

---

## 3. Tech stack

- **Next.js** (App Router) + **TypeScript** (strict) + **Tailwind CSS**
- **Fonts:** `next/font` with Geist (or Inter). Optional serif for gallery captions.
- **QR matrix:** `qrcode` (npm). Use `QRCode.create(text, { errorCorrectionLevel: 'H' })` and read `qr.modules.size` and `qr.modules.get(row, col)`.
- **Scan check:** `jsqr` on `ImageData` from the rendered canvas.
- **State:** React `useReducer` or `zustand`. Keep settings in a single serializable object so it can sync to URL query params for sharing.
- **Tests:** Vitest for payload builders, matrix helpers and scan-check logic. Playwright optional later.
- **Hosting:** Vercel. Public QR generation remains browser-only and needs no database. The planned owner admin console may add a managed data store for catalog and business configuration only; it must not store QR payloads, generated QR images, or user logos.

Install:
```bash
npx create-next-app@latest qr-studio --ts --tailwind --app --eslint
cd qr-studio
npm i qrcode jsqr zustand
npm i -D vitest @types/qrcode
```

---

## 4. Project structure

```
src/
  app/
    layout.tsx            # fonts, metadata, theme
    page.tsx              # landing
    create/page.tsx       # studio
    gallery/page.tsx
    pricing/page.tsx
    globals.css           # design tokens, halftone + grain utilities
  components/
    landing/ Hero.tsx  MiniGenerator.tsx  StyleGallery.tsx  HowItWorks.tsx  PricingTeaser.tsx  FooterArt.tsx
    studio/  Studio.tsx  PayloadForm.tsx  StylePicker.tsx  PalettePicker.tsx  ShapeControls.tsx
             TextureControls.tsx  LogoUploader.tsx  FramePicker.tsx  PreviewCanvas.tsx
             ScanBadge.tsx  DownloadBar.tsx
    ui/      Button.tsx  Chip.tsx  Slider.tsx  ColorInput.tsx  Card.tsx
  lib/
    payload.ts            # build QR text for each type
    matrix.ts             # get modules, reserved zones, quiet zone
    render/
      plan.ts             # builds a RenderPlan (list of primitives)
      canvas.ts           # draws a RenderPlan on canvas
      svg.ts              # serializes a RenderPlan to SVG (no-texture styles)
      textures.ts         # grain, halftone helpers
      frames.ts
    scan.ts               # scan check
    contrast.ts           # luminance and contrast ratio
    presets.ts            # style presets as data
    url-state.ts          # settings <-> query string
  types/index.ts
tests/
```

---

## 5. Core types

```ts
export type PayloadType = 'url' | 'text' | 'wifi' | 'upi' | 'email' | 'phone' | 'vcard';

export type ModuleShape = 'square' | 'rounded' | 'dot' | 'halftone' | 'pixel' | 'hatch';
export type FinderShape = 'square' | 'rounded' | 'circle';

export interface Fill {
  kind: 'solid' | 'gradient';
  colors: string[];        // 1 for solid, 2-3 for gradient
  angle?: number;          // degrees, for gradient
}

export interface StyleSettings {
  payloadType: PayloadType;
  text: string;                    // final string encoded in the QR
  moduleShape: ModuleShape;
  finderShape: FinderShape;
  fill: Fill;                      // dark modules
  finderFill?: Fill;               // optional different color for finder patterns
  background: Fill;
  grain: number;                   // 0-1 overlay amount, light areas only
  halftoneStrength: number;        // 0-1, module size variation for 'halftone'
  logo?: { dataUrl: string; scale: number; padding: number; shape: 'square'|'circle'|'rounded' };
  frame: { kind: 'none'|'card'|'ticket'|'stamp'; label?: string; labelColor?: string };
  quietZone: number;               // modules, min 4
  size: number;                    // export px, default 1024
}

export interface ScanResult {
  status: 'passed' | 'risky' | 'failed';
  tests: { name: string; ok: boolean }[];
  contrastRatio: number;
  notes: string[];
}
```

---

## 6. Payload builders (`lib/payload.ts`)

- **url:** trim, add `https://` if no scheme, validate with `new URL()`.
- **text:** as is.
- **wifi:** `WIFI:T:<WPA|WEP|nopass>;S:<ssid>;P:<password>;H:<true|false>;;`. Escape `\`, `;`, `,`, `:` and `"` in ssid/password with a backslash.
- **upi:** `upi://pay?pa=<id>&pn=<name>&am=<amount>&cu=INR&tn=<note>` (URL-encode values; amount optional).
- **email:** `mailto:<address>?subject=<..>&body=<..>`.
- **phone:** `tel:<number>`.
- **vcard:** vCard 3.0 string with `FN`, `ORG`, `TEL`, `EMAIL`, `URL`.
- Unit-test each builder, especially escaping.
- Warn if encoded length is above ~300 characters (denser codes are harder to scan).

---

## 7. Rendering architecture

Use a **RenderPlan** so canvas and SVG exports stay consistent.

```ts
type Primitive =
  | { t: 'rect'; x: number; y: number; w: number; h: number; r?: number; fill: string | Gradient }
  | { t: 'circle'; cx: number; cy: number; r: number; fill: string | Gradient }
  | { t: 'path'; d: string; fill: string | Gradient }
  | { t: 'image'; dataUrl: string; x: number; y: number; w: number; h: number; clip?: 'circle'|'rounded' }
  | { t: 'text'; x: number; y: number; text: string; font: string; fill: string; anchor: 'middle'|'start' };
```

**Pipeline**
1. Build the matrix with error correction **H**.
2. Compute layout: `cell = size / (matrixSize + 2 * quietZone)`.
3. Mark **protected zones:** three 7x7 finder patterns (plus 1-module separator), timing patterns, alignment patterns (read reserved bits if available; otherwise skip decorating them). Never distort finder patterns beyond the chosen finder shape.
4. Draw background (solid or gradient) and, for light textured styles, a very faint dot pattern.
5. Draw dark modules according to `moduleShape`:
   - `square`: full cell. `rounded`: rounded rect (radius ~35% of cell, merge neighbors optional). `dot`: circle diameter ~85% of cell.
   - `halftone`: circle whose radius varies slightly with position (for example a smooth gradient across the code), minimum radius ~38% of cell so it still scans.
   - `pixel`: slightly inset squares with 1px gap, optional 2-tone shading.
   - `hatch`: short diagonal strokes inside each cell (engraved look). Keep stroke coverage high.
6. Draw finder patterns separately in `finderShape` and `finderFill`.
7. **Logo zone:** if a logo exists, compute a centered box of at most **25% of the QR width**. Remove modules whose cells intersect the box (plus `padding`). Draw a light backing shape, then the logo.
8. Apply **grain** as a low-opacity overlay only on light areas. Do not overlay dark modules in a way that lowers contrast.
9. Draw the frame (card/ticket/stamp) and label around the plan.
10. Return the plan. `canvas.ts` draws it; `svg.ts` serializes it. If grain/halftone-noise is on, SVG export either rasterizes the texture as an embedded image or is disabled with a tooltip.

---

## 8. Scan check (`lib/scan.ts`)

Run after each render (debounced ~300 ms) on an offscreen canvas.

Tests:
1. Decode at full size with `jsQR`.
2. Decode at 50% and 25% scale (simulates a small print or distant camera).
3. Decode after a 1px blur (`ctx.filter = 'blur(1px)'`).
4. Check the decoded text equals the input text.
5. Compute the **contrast ratio** between the fill's darkest representative color and the background's lightest.

Status:
- `passed`: all decode tests pass and contrast is at least 4:1.
- `risky`: full-size decode passes but at least one reduced/blur test fails, or contrast is 3:1 to 4:1.
- `failed`: full-size decode fails, decoded text differs, or contrast is below 3:1.

Notes shown to the user (examples): "Make dots darker", "Reduce texture", "Logo is too large", "Use a lighter background".
Disable the primary download button when status is `failed` (allow a secondary "Download anyway").
Be honest in the UI: "Passed our check. Always test a printed copy with your phone."

---

## 9. Presets (starting points; the scan check decides what actually ships)

| Name | Dots | Background | Style notes |
|---|---|---|---|
| Terracotta Riso | `#B5431A` | `#F4E6D0` | halftone modules, medium grain, rounded finders |
| Cobalt Statue | `#1F3FFF` | `#F2D98A` | halftone, strong dot variation, square finders |
| Paper Ink | `#141414` | `#F4EFE6` | hatch modules, light grain, thin frame |
| Himalaya Dusk | gradient `#1B3A8C` to `#3E6FD0` | `#F6F1E4` | rounded modules, soft grain |
| Thar Sunset | gradient `#A83210` to `#D9601A` | `#FFF3E0` | dots, circle finders |
| Pixel Cloud | gradient `#2F6FD6` to `#4C9BEA` | `#EAF4FF` | pixel modules, square finders |

Keep the light end of any gradient dark enough to hold at least 3:1 against the background.

---

## 10. Use-case templates (`/gallery` and studio quick-start)

Each template pre-fills payload type, style, frame and label:
- **Company logo:** URL, logo-centered, card frame with company name.
- **Restaurant menu:** URL to PDF/menu page, frame label "Scan for menu".
- **Wedding:** URL (RSVP/photos), ticket frame, warm palette.
- **Link-in-bio:** URL, rounded/pixel style, small frame.
- **Payment:** UPI or payment link, frame label "Scan to pay". Warn users to double check the payee.
- **Google review:** review URL, label "Loved it? Leave a review".

---

## 11. Design system

**Studio Mono tokens (CSS variables in `app/globals.css`, light-only for print accuracy)**
```css
:root{
  --canvas:#F7F5F0; --surface:#FFFFFF; --ink:#111111; --muted-ink:#6B6862;
  --border:#E5E0D6; --chrome:#0B0B0B; --chrome-text:#F7F4EC; --chrome-muted:#B8B2A7;
  --terracotta:#B5431A; --terracotta-strong:#8F2E10; --accent-soft:#F3E3DA;
  --cobalt:#1F3FFF; --sand:#F2D98A;
  --success:#167A4B; --warning:#9A5B00; --danger:#B3261E;
  --radius-lg:24px; --radius-pill:999px;
}
```
*Intentionally light-only (see `DECISIONS.md` 2026-12-20): keeping the studio canvas warm paper ensures users judge real print contrast accurately. Dark `#0B0B0B` chrome is reserved for the featured Pro pricing card, conversion CTA band, and footer.*

**Look and feel**
- Minimal sticky top nav: logo left, links (Create, Gallery, Pricing, FAQ), one `#0B0B0B` pill CTA right (`Open Studio`).
- Hero: two-tone tight-tracking sans headline ("QR codes worth scanning. / Pay once, print forever."), inline URL input pill (`[ yoursite.com ] [ Preview QR → ]`), and a crisp code-generated specimen (`buildRenderPlan()` + `.bg-halftone` + `.bg-grain`; no Three.js).
- Halftone utility: `background: radial-gradient(circle, var(--ink) 0.8px, transparent 1.2px) 0 0 / 6px 6px;` layered with `mix-blend-mode: multiply` over a flat color block.
- Grain: inline SVG `feTurbulence` as a data-URI overlay at ~6-10% opacity.
- Footer: dark `#0B0B0B` ink band with SVG line-mountain/horizon artwork, link columns, USD Adaptive Currency disclosure, and browser-privacy note. Created in code; zero third-party images.
- Buttons: `#0B0B0B` pill, `#F7F4EC` text; secondary: outlined `#E5E0D6` pill. Cards: `1px` `#E5E0D6` border, `20–24px` radius, hairline elevation.
- Motion: `motion` (Framer Motion) for subtle hover/reveal transitions only, wrapped in `<MotionConfig reducedMotion="user">`.
- Fully responsive (zero horizontal scroll), visible `#B5431A` focus rings, WCAG AA `>= 4.5:1` contrast across all text tokens (use `#8F2E10` on `#F3E3DA`).

**Do not copy any reference screenshots or images.** Recreate the *style* only.

---

## 12. Pages and behavior

**`/` Landing**
Hero, mini-generator (URL input plus 3 style chips, live preview and scan badge), style gallery (6 presets), "How it works" (type, style, scan check, download), pricing teaser, footer art.

**`/create` Studio**
Two-column on desktop, stacked on mobile.
- Left: payload type tabs, content form, style preset grid, palette pickers, module/finder shape, texture sliders (grain, halftone), logo upload (resize to max 512px, warn on tiny or very busy logos), frame picker.
- Right: sticky preview canvas, Scan badge with expandable details, Download bar (free: watermarked 800px proof PNG; paid: clean PNG, SVG, and PDF).
- Settings synced to URL query params so a design can be shared and restored.

**`/gallery`**: template cards that open the studio prefilled.

**`/pricing`**: Free vs Pro comparison (see below).

---

## 13. Monetization (one-time payment, geo-priced)

- **Free ($0):** full studio preview, shape styles, manual Check QR, and a **watermarked proof PNG** up to 1000px. No clean high-resolution or vector export.
- **Clean QR (one-time — $4.99 for one QR):** removes the watermark and unlocks clean PNG/JPG/SVG exports up to 2000px + custom, with standard shape styles.
- **Pro (one-time — $12):** everything in Clean QR plus 300 DPI PDF, premium/artistic styles, the full frame collection and individual frame downloads, print sheets/collection ZIP, and developer docs/examples. The former Business Print Kit is merged into Pro; no separate Kit tier.
- **Pricing note (2026-12-23):** accepted 3-tier QR-first model in `QR-STUDIO-REDESIGN.md` §11.5; USD pricing with Dodo Adaptive Currency and no manual currency toggle.
- **AI Style Copilot is post-launch:** do not advertise or charge for AI prompts in the launch offer. When it ships, keep future AI quota in `lib/entitlements.ts` as a separate post-launch addition.
- Implement all gates in a single `lib/entitlements.ts` module so payment can be added cleanly without touching the renderer.
- Payments: **Dodo Payments** as the sole Merchant of Record for India and International (one-time hosted checkout; UPI/cards in INR, international cards/wallets; global tax handling; payouts in USD/GBP/EUR). Use separate Dodo one-time products for the fixed INR and USD prices per tier. Fulfil only on signature-verified Dodo webhooks, and validate/restore license keys through small server API routes; never rely on the browser redirect for entitlement.
- Rule: never make a downloaded static QR stop working.

---

## 14. Quality requirements

- Every preset passes the scan check with its default URL, and works on at least 2 real phones at 3 print sizes.
- The scan badge never shows "Passed" when decoding fails.
- Logo upload never silently breaks scanning (auto-shrink, or warn).
- Lighthouse: Performance 90+, Accessibility 95+ on `/` and `/create`.
- Rendering is debounced; large exports run off the main thread where possible.
- No tracking by default. Privacy line on the site: "Your QR is generated in your browser."
- Never use third-party copyrighted artwork. Logo uploads stay in the browser.

---

## 15. Build phases (give these to the agent one at a time)

1. **Foundation:** scaffold the app, design tokens, fonts, layout, nav, footer shell, `/` and `/create` placeholders. *(In progress: scaffold & `/create` done; theme tokens & nav/footer pending.)*
2. **Landing page:** hero with code-generated halftone graphic, style gallery placeholders, footer art, responsive, dark mode.
3. **Basic studio:** payload types and builders (with tests), `qrcode` matrix, simple canvas renderer (square/rounded/dot, solid/gradient, background), PNG download. *(Core studio & shapes done; `lib/payload.ts` & tests pending.)*
4. **Logo and frames:** logo uploader, logo zone clearing, backing shape, card/ticket/stamp frames with label.
5. **Scan check:** `scan.ts`, `contrast.ts`, ScanBadge, tests, disable-download logic and helpful notes.
6. **Texture styles:** halftone, pixel, hatch, grain, the six presets, URL state sync, SVG export for supported styles.
7. **Design catalog, templates & print kits:** use-case catalog on `/gallery`, printable card/tent layouts, and SEO use-case pages.
8. **AI Style Copilot:** client-side logo color extraction + `/api/ai-style` structured-JSON style assistant validated by `contrast.ts` and `ScanCheck`.
9. **Pricing and one-time payments (Dodo):** `lib/entitlements.ts` (exports, catalog, AI quota), Free vs Pro/Kit limits, Dodo hosted checkout, webhook-verified fulfilment, license-key validation/restore.
10. **Polish:** SEO metadata and OG image, accessibility pass, performance pass, real-device scan testing.

---

## 16. Prompts to paste (one per phase)

**Phase 1**
> Read QR-STUDIO-SPEC.md. Implement Phase 1 only: scaffold Next.js (App Router, TypeScript, Tailwind), add the design tokens from section 11, set up next/font, create the layout with nav and footer shell, and empty `/` and `/create` pages. Do not implement later phases. Run lint and build, and list anything unfinished.

**Phase 3**
> Implement Phase 3 from QR-STUDIO-SPEC.md. Create `lib/payload.ts` with unit tests (Vitest) for every payload type including WiFi escaping, `lib/matrix.ts` using `qrcode` with error correction H, a canvas renderer for square/rounded/dot modules with solid and gradient fills, and a Studio page with live preview and PNG download. Keep the RenderPlan structure from section 7 even if only some primitives are used.

**Phase 5**
> Implement Phase 5: `lib/scan.ts` and `lib/contrast.ts` per section 8, a ScanBadge component showing Passed/Risky/Failed with expandable notes, debounced checks on every settings change, and download gating. Add tests with known-good and deliberately bad low-contrast inputs.

**Phase 6**
> Implement Phase 6: halftone, pixel and hatch module shapes, grain overlay (light areas only), the six presets from section 9, URL query-param state sync, and SVG export for styles without raster texture. Every preset must pass the scan check; adjust colors if not.

---

## 17. Agent instruction file (save as `AGENTS.md` for opencode, or `.github/copilot-instructions.md` for Copilot)

```md
# Project rules
- Read QR-STUDIO-SPEC.md before every task. Follow the phase I name; do not start later phases.
- Next.js App Router, TypeScript strict, Tailwind. No `any` unless commented.
- All QR rendering runs in the browser. No server storage of user content.
- Use the RenderPlan abstraction for drawing; do not draw directly from UI components.
- Error correction level is always H.
- Never copy third-party images, fonts without a license, or reference screenshots. Create visuals with CSS/SVG/canvas.
- Add or update tests for any logic in lib/. Run lint, type-check and tests before saying a task is done.
- After each task, list what changed, what is untested, and any known scan-reliability risks.
```

---

## 18. Locked decisions (see `DECISIONS.md`)

- **Brand & Domain:** QR Studio on a `.in` domain (e.g. `qrstudio.in`).
- **Pricing & Providers (updated 2026-12-23):** One-time USD tiers via **Dodo Payments** as sole Merchant of Record — Free $0, Clean QR $4.99 (one QR), Pro $12 (all formats, frames, collection, PDF, docs) — with Dodo Adaptive Currency handling local presentment. The old Kit $29 tier is merged into Pro. Payouts settle in USD/GBP/EUR to the owner's Indian bank.
- **AI Style Copilot:** deferred until after launch. When it ships: **OpenAI mini** model outputting validated `StyleSettings` JSON (capped per tier), paired with free client-side logo color extraction. No AI prompts or charges in the launch offer.
- **SVG & Raster Grain:** Export clean vector SVG (omitting raster grain) with a clear user notice.
- **First 3 Print Kits:** Restaurant Menu, Google Review Counter Card, UPI Payment & Guest Wi-Fi Sign.

---

## 19. Owner Admin Console (planned; implementation follows the roadmap)

The admin console is a private product-operations tool for the QR Studio owner. Detailed scope, sequencing, acceptance criteria, and decisions still open are in `ADMIN-DASHBOARD-PLAN.md`.

**Admin requirements**

- **ADM-REQ-001 — Private access:** Require authenticated, server-authorized admin access for every admin page and data mutation. The initial release is owner-only; it does not add customer accounts or public sign-up.
- **ADM-REQ-002 — No-code catalog operations:** Let an authorized admin create, edit, preview, publish, unpublish, archive, and restore built-in catalog templates and preset defaults without editing application source.
- **ADM-REQ-003 — Scan-safe publishing:** A template or preset cannot be published unless its schema is valid and its rendered default example passes the required contrast and full/50%/25%/blur ScanCheck. Show the result and actionable failures in the editor.
- **ADM-REQ-004 — Safe content states:** Preserve draft and published versions, record who changed them and when, and allow rollback to a previous published version.
- **ADM-REQ-005 — Business configuration:** Provide structured management of public product descriptions and prices. Payment credentials and entitlement enforcement remain server-controlled; editing copy or price must not grant an entitlement.
- **ADM-REQ-006 — Privacy-safe operations:** Admin analytics and health views may use aggregate business metrics only. They must not expose or retain customer payloads, QR images, or uploaded logos.
- **ADM-REQ-007 — Accountability:** Record administrative changes in an append-only audit history with actor, action, entity, timestamp, and a safe before/after summary.
- **ADM-REQ-008 — Structured editing only:** Use validated forms for templates, styles, and copy. Do not allow arbitrary JavaScript, HTML, SQL, raw database access, or unvalidated style JSON to be published.

**Admin data boundary:** The admin console manages QR Studio's built-in presets, catalog entries, print-kit definitions, public business copy, and permitted product configuration. It does not manage individual customers' generated QR codes, payloads, logos, Wi-Fi credentials, or scan histories. Rendering, logo processing, and ScanCheck remain in the browser.
