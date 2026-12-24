# Qora — Frontend Rebuild Plan (Approved 2026-12-21)

> This replaces the earlier Studio Mono / warm-paper plan. Visual quality is the priority: rebuild the public frontend from scratch around **Luma Ring's typography, spacing, gradients and light canvas**, **Stick It Up's clean landing/footer composition**, **Timmo's card/motion polish**, and **Aceternity UI's effect components** — all in Qora purple.

## 1. Brand & Visual Direction

| Area | Decision |
|---|---|
| Brand | **Qora**. Purple accent sampled from `logo.png`; use the cat mark and a clean “Qora” wordmark. `name.png` reads “Qova” and is not shipped as-is. |
| Canvas | Light-only clean white / cool-fog base. The warm `#F7F5F0` Studio Mono palette is removed. |
| Type | **Bricolage Grotesque** for display headings and **Inter** for UI/body — matching Luma Ring's open-source display/body families. Geist Mono for measurements only. |
| Gradient | Luma-inspired atmospheric mesh: Qora purple, periwinkle, ice blue, soft pink and a restrained lime edge on white. Used in the hero, selected section backdrops, button borders and the footer wash. |
| Glassmorphism | Frosted white surfaces (`white/55–75`), strong backdrop blur, inner white rims and purple-tinted soft shadows. Applied to the floating nav, Studio toolbar, pack chooser, style cards and footer chips — not every container. |
| Motion | Framer Motion via the installed `motion` package (`motion/react`). Spring hover/tilt, scroll reveals, tab transitions, draggable footer charms, loading/chooser transitions; all wrapped by `MotionConfig reducedMotion="user"`. |
| 3D | Three.js through `@react-three/fiber` + `@react-three/drei`, only for the landing hero “Glass QR Atelier”. Dynamically imported client-side, DPR-capped, offscreen-paused, procedural lighting (no external HDRIs), and a CSS/generated-QR fallback. The Studio QR preview and exports stay strictly 2D. |
| Effects | Aceternity UI components pulled via the `@aceternity` registry in `components.json`, adapted to Qora's light glass system. |
| Assets | No copied third-party images, stickers, social logos or fonts. All decorative QR art, cat charms, gradients and effects are generated in code. |

## 2. Reference Mapping

| Reference | What is adopted |
|---|---|
| `lumaring.app` | Bricolage/Inter typography, generous whitespace, centered display type, bright white canvas, pill nav, soft spectral gradients, restrained premium density. |
| Stick It Up landing (`stickitupx.com_` + local codebase) | Clean floating-pill composition, playful generated charms, bento/card grouping, footer structure: tagline + tidy link columns, scroll blur reveals, gradient wash into oversized white wordmark, draggable floating pieces, clean legal modal. |
| Timmo (`Desktop/timmo/frontend`) | Rounded floating nav, motion/spring conventions, hero polish, small UI cards and feedback states. |
| Aceternity UI | Background beams/gradient, bento grid, spotlight/hover cards, 3D cards, file upload, moving border/shimmer button, animated tooltip. |
| Qora brand assets | `logo.png` cat mark + purple; `name.png` used only as typography reference. |
| QR style references | Rounded dot modules, rounded-square finders, gradient finders, center-badge clearing, and colorful stacked-card composition — recreated through `buildRenderPlan()` and procedural artwork, never copied bitmaps. |

## 3. Technology Additions

- Install `three`, `@react-three/fiber`, `@react-three/drei`, and dev `@types/three`.
- Use existing `motion` v15 (`motion/react`); do not install a duplicate animation library.
- Use `npx shadcn@latest add @aceternity/<component>` (or the equivalent registry JSON) for selected Aceternity components, then restyle them to Qora tokens. Do not paste default dark Aceternity styling.
- Keep all QR rendering, logo processing, textures and ScanCheck in the browser. Never upload payloads or logos.

## 4. Design System

- Replace `app/globals.css` with Qora tokens: cool white canvas, `--ink` near-black, muted cool grey, hairline cool borders, `--qora` purple accent sampled from the logo, pale purple tint, success/warning/danger, gradient stops.
- Add reusable glass, gradient-mesh, aura, hairline and focus utilities.
- Remove dark-mode variants and all warm-paper tokens.
- Update `app/layout.tsx` to load Bricolage Grotesque + Inter, set Qora metadata, and mount `MotionProvider`.
- Contrast remains WCAG AA: body/muted text ≥ 4.5:1, large display text ≥ 3:1, purple buttons white text ≥ 4.5:1; glass surfaces include enough white backing so text never sits on a busy gradient.

## 5. Page & Component Plan

### Shared shell
- **`components/site-header.tsx`**: floating frosted pill header; Qora mark + wordmark left, minimal links, compact gradient-bordered CTA; glass sheet menu on mobile.
- **`components/site-footer.tsx`**: rebuilt from scratch in the Stick It Up/Luma spirit: tagline, four tight link columns, quiet legal note, motion blur reveals, gradient wash to a huge full-bleed white **Qora** wordmark, generated draggable cat/QR/sparkle charms, accessible legal modal (privacy/about/license).
- Delete the old black mountain footer and dark chrome styling.

### Landing `/`
- Rebuild with new components. Remove old landing visual sections that are no longer used.
- **Hero**: centered Bricolage headline with Luma-style underline/gradient highlight, concise subcopy, primary + glass secondary CTA, trust pills, and the Three.js glass QR card stack (procedural QR texture generated from the real renderer pipeline).
- **Trust strip / feature bento**: Aceternity bento with Qora glass cards; live generated QR specimens, print-kit sample, ScanCheck badge, browser-only/privacy panel.
- **Live style gallery**: new QR styles rendered live via the renderer; Aceternity 3D/hover cards.
- **How it works**: three clean steps.
- **Use-case showcase**: tabs/cards driven by existing catalog data.
- **Compact pricing teaser**: USD $0 / $12 / $29 with Pro highlighted; no INR toggle.
- **FAQ + CTA**: split FAQ and gradient conversion CTA.
- Use-case SEO pages inherit the new shell and embedded Studio treatment.

### Studio `/create`
- Rebuild the layout from scratch while preserving all QR logic and URL/share synchronization.
- **Layout**: focused canvas-first workspace. Desktop: glass customizer rail + sticky 2D preview card. Mobile: preview first, then progressive controls.
- **Progressive controls**: Content → Style → Colours → Logo → Frame, with advanced grain/density/quiet-zone/gradients under “Fine tune”.
- **Style cards**: live mini QR previews using the new presets, with smooth Framer Motion selection state.
- **Preview feedback**: blurred QR placeholder, animated progress bar and phase label during render/ScanCheck; ScanBadge restyled.
- **Download flow**: clicking Download no longer silently starts a proof download. Open an Aceternity-style glass pack chooser:
  - Free $0: watermarked 800px proof PNG.
  - Pro $12: clean 1024/2048 PNG, SVG, single-code 300 DPI PDF.
  - Print Kit $29: everything in Pro + A4/Letter multi-up sheets.
  - Pro→Kit upgrade $17 when a Pro licence is detected.
- Paid choices carry Studio state into checkout and return to the same design.
- **Watermark**: tasteful Qora cat mark + small “Qora” text, outside finder patterns and clear of the scan zone.
- File naming changes from `qr-studio-*` to `qora-*`.

### New QR presets
- Add code-generated presets matching the supplied references:
  - Violet rounded-dot QR with purple gradient/rounded-square finders.
  - Mono rounded-dot QR with rounded-square eyes and center badge.
  - Blue/red/green social-style dot variants with rounded-square eyes.
  - Colorful stacked-card composition as procedural hero/gallery art.
- Center badges use generic code-drawn glyphs, the Qora cat, or user uploads — never Facebook/Instagram/YouTube trademarks.
- Update static presets and public catalog merge sources so DB/legacy presets cannot override the new set.
- Every shipped preset must pass ScanCheck at full size, 50%, 25% and 1px blur with contrast ≥ 4:1.

### Pricing `/pricing`
- Rebuild with Luma/Timmo cleanliness and Aceternity light glass pricing cards.
- USD-only: Free $0, Pro Pack $12, Business Print Kit $29. Dodo Adaptive Currency handles local presentment; no currency selector/toggle.
- Feature comparison grouped and scannable; split FAQ; Pro→Kit upgrade messaging ($17) where a Pro licence exists.
- Checkout buttons use the existing `POST /api/payments/checkout` contract, extended for upgrade when configured.

### Gallery `/gallery`
- Rebuild header, guarantees strip, filter pills and catalog cards with the new glass/gradient system; keep live lazy renderer previews.

### Legal / checkout return / admin
- Legal pages inherit the new shell. Checkout return remains functional. Admin is kept functional with token compatibility; public redesign is the priority.

## 6. Billing Cleanup / Upgrade Path

- Rename the new currency migration to the next free number (`0006_payment_settlement_currency.sql`) to resolve the duplicate `0003` prefix.
- Persist actual `payment_currency` and `settlement_currency` in `updateOrderFromPayment` for webhook and reconciliation paths.
- Separate product kinds (`pro`, `kit`, `kit_upgrade`) from `PaidPlanId`; keep upgrade gated until `DODO_PRODUCT_KIT_UPGRADE_USD` is configured.
- Accept an optional server-validated Pro licence proof for upgrade checkout: validate Pro entitlement, store a hash of the source licence, create a $17 upgrade checkout, and on fulfilment issue a linked Kit licence. Refund of the upgrade revokes only the linked Kit grant.
- Remove stale INR references from public UI/code paths; keep Dodo currency fields compatible.
- No customer accounts, no server payload storage, no subscriptions.

## 7. Effects Map

| Effect | Where | Guardrails |
|---|---|---|
| Three.js glass QR stack | Landing hero only | Dynamic import, procedural light, DPR cap, pause offscreen, reduced-motion/no-WebGL fallback. |
| Framer Motion reveals/stagger | Section entrances, cards, tabs, footer | Transform/opacity only; `MotionConfig reducedMotion="user"`. |
| Aceternity background beams/gradient | Hero / CTA only | Low opacity on white; never reduces text contrast. |
| Aceternity bento / spotlight / hover cards | Features, gallery, pricing | Light-mode glass adaptation, keyboard-visible focus, no layout shift. |
| Aceternity 3D card | QR style gallery / hero cards | Small tilt only; no essential info hidden at rest. |
| Moving border / shimmer | Primary CTA | Static visible border fallback for reduced motion. |
| Glass sheet/modal | Pack chooser, mobile menu, legal modal | Focus trap/escape/close, solid-enough backdrop, body scroll lock. |
| Progress bar + blur | Studio render/ScanCheck | Real phase states; no fake delay; instant reduced-motion state. |

## 8. Execution Checklist

- [x] Replace this MD plan.
- [x] Install Three.js/R3F/drei/@types/three; verify versions.
- [x] Qora tokens, fonts, utilities, brand assets (`public/brand/`).
- [x] Shared header and footer.
- [ ] Legal modal.
- [x] Landing hero (3D) and all landing sections.
- [x] Studio rebuild, new presets, loading, watermark, pack chooser.
- [x] Pricing and gallery rebuild.
- [ ] Billing migration/persistence/upgrade cleanup.
- [ ] Remove unused old visual components; keep only shared logic.
- [x] Add/update Vitest tests for presets, pack chooser/entitlements, billing validation, and the 17-frame collection.
- [x] Run `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- [ ] Manual browser checks: desktop/mobile, reduced motion, keyboard/focus, pack chooser, checkout handoff, frame gallery, ScanCheck on all new presets.
- [x] Update `DECISIONS.md` with final tokens/stack/design and QR-first frame/export rationale.

## 9. QR-First Studio, Unified Frames & Collection Follow-up (2026-12-22)

The public shell is now Qora; the next pass prioritises QR output quality, Studio craft, and the Pro-vs-Kit offer instead of more page redesigns.

**Implemented 2026-12-22:** compact Studio inspector, Paint-style colour picker, checked PNG/JPG/SVG/PDF export gate, free preview/proof watermarks, connected rounded modules, circuit module shape, 17-frame unified collection, Studio frame gallery, admin frame grouping/defaults, and automated frame decode/quiet-zone/label-contrast tests. **Still pending:** manual browser/mobile QA, real-phone/print QA, and frame combinations with logo/grain/dense payloads.

- **Studio first:** compact tabbed inspector (`Content · Style · Logo · Frame`) with a persistent large preview. Use a Paint-style picker (saturation/brightness, hue, editable hex, screen eyedropper), clearer colour controls and gradient stops/angle, and workspace sizing that fits a single desktop or mobile viewport. Do not let existing component spacing/styles force a compromised layout.
- **Unified frame collection (implemented 2026-12-22):** all 17 artworks in `Frames/` are recreated as one original, programmatically generated frame family (`lib/frame-collection.ts`, `lib/render/frames.ts`); no seasonal/Christmas sections or extra categories. The Studio frame tab renders a unified preview gallery using `buildRenderPlan()`/`buildSvgMarkup()` output, auto-applies design default labels/colors, and keeps classic layouts separate. Every design is individually selectable, previewable while locked, clear of the QR quiet zone, and passes automated ScanCheck at full/50%/25%/1px blur with ≥4:1 label contrast. Free users get locked downloads; Pro unlocks individual frames; Kit unlocks the complete collection.
- **Design variety:** polish existing module shapes and add new distinct QR styles (connected/liquid, circuit trace, faceted/hex, then sparkle/crosshatch/stipple experiments). Unconventional styles ship only if full/50%/25%/1px-blur decoding and ≥4:1 contrast pass.
- **Premium proof/protection:** keep the free watermark tasteful and scan-safe — centred Qora mark only when it does not collide with functional QR cells, a proof band, plus a translucent diagonal Qora preview overlay. Accept that client-side screenshot prevention is not absolute.
- **Export correctness:** preview, downloads, and collection files must share one render plan/snapshot. Add JPG; validate the reopened PNG/JPG bytes and rasterized SVG/PDF for exact payload, all four decode scales, and contrast before download. SVG must disclose embedded raster logo/grain omissions; PDF should move toward vector-first output where practical.
- **Pro vs Kit:**
  - **Pro:** any individual premium style/frame, premium colour/gradient controls, custom logo/shape customisation, high-quality individual PNG/JPG/SVG (vector where possible) and print-ready PDF at web/print sizes.
  - **Kit:** everything in Pro plus the complete style/frame/background collection, multiple versions/sizes/formats, print sheets/layouts, browser-generated ZIP with `/QR-Codes/`, `/Frames/`, `/PNG/`, `/JPG/`, `/SVG/`, `/PDF/`, `/Integration-Examples/`, and `/Documentation/`, plus HTML/JS/React snippets and docs. Kit is a collection product, not simply a renamed Pro.
- **Validation gate:** run generated file checks for representative jobs, dense payloads, and logos; verify print layouts and scan sheets; keep physical phone/printed QA as an explicit manual follow-up. Free-tier prices ($12 Pro / $29 Kit) remain unchanged until a separate product/pricing decision is approved; evaluate a separate $5–$7 single-design offer rather than silently changing entitlements.
- **ImageKit (planning only, do not integrate yet):** if added later, use it only to host Qora-owned frame/style catalog metadata and artwork through a server/catalog adapter, with Qora-owned artwork only. Customer payloads, logos, rendered outputs, and scan results must remain browser-local. Keep the current renderer/catalog model as the fallback.

## 10. Known Constraints & Follow-ups

> **2026-12-23 update:** Several items in §5 and §9 below are superseded by **§11 QR-First Reset**. In particular: automatic ScanCheck on every change, color presets (`lib/presets.ts`), texture styles, the "Copy link" button, the black bottom proof band, and the old Free/Pro/Kit pricing are replaced by the decisions in §11. The frame collection is explicitly kept as-is for now.

- Physical phone/print QA cannot be done here; flag it as untested.
- Dodo test/live checkout and upgrade product configuration require provider credentials/dashboard setup.
- Real Instagram/Facebook/YouTube logos are trademarks and are intentionally omitted; center badges use generic/Qora/user art.
- Visual references are for style only; no screenshots or third-party artwork are copied into the app.
- The 17 frame designs are automated-scan-verified with default settings; real printed samples and combinations with logos, grain, dense payloads, and small export sizes still need manual QA.
- Kit ZIP/collection packaging is implemented client-side: `/QR-Codes/`, `/Frames/`, `/PNG/`, `/JPG/`, `/SVG/`, `/PDF/`, `/Styles/`, `/Print-Sheets/`, `/Integration-Examples/`, `/Documentation/`, `/Backgrounds/`, `manifest.json`, and `scan-check-report.json`. Pro provides individual clean frame downloads; Kit delivers the complete collection ZIP. Current paid gating applies to clean export formats as a whole.

## 11. QR-First Reset — 2026-12-23 Feedback (supersedes §5/§9 where conflicting)

**Priority:** fix QR generation, the Studio experience, styles, watermark, and pricing first. The existing frame collection/frames work is kept unchanged for now. Reference material: `qr_sample/refrence layout.png`, `qr_sample/watermark layout.png`, `qr_sample/conventional/`, `qr_sample/unconventional/`, and the user-supplied customize/download/color-control screenshots.

### 11.1 ScanCheck becomes manual (Check button)
- Remove the automatic/debounced ScanCheck that fires on every content/style change. Live preview still renders while editing, but no check runs and no blocking overlay covers the preview during customisation.
- Add a clear **Check QR** button. Workflow: customize freely → click **Check QR** → show Checking state → show Passed / Risky / Failed with per-test details and fix notes. Before clicking, show an idle state such as "Not checked yet — finish customising, then Check QR".
- Any settings change after a check invalidates the previous result and asks the user to run Check QR again.
- Keep the download gate tied to the current checked design: require a current passed check (or existing validation policy) before download, and keep the final export validation (`buildCheckedExport`) before a file is saved.
- **Remove the "Copy link" button** (and its copied/error state) from the Studio. URL query-state hydration/sync can remain for shared prefilled/template links unless it becomes noisy.

### 11.2 Remove all color presets and texture styles
- Delete every named color preset currently in the codebase (`Terracotta Riso`, `Cobalt Statue`, `Paper Ink`, `Himalaya Dusk`, `Thar Sunset`, `Pixel Cloud`, `Violet Bloom`, `Mono Pop`, `Lagoon Blue`, `Rose Pop`, `Grove Green`) from `lib/presets.ts`, Studio preset UI, catalog/admin preset merging and editors, landing/gallery surfaces, tests, and docs. They are only recolors of the same QR, not real styles.
- Remove the texture-style system (halftone, pixel, hatch, grain, halftone-strength controls, and circuit as a default style control) from the main Style UI and style model. Grain/halftone/texture experimentation is out of the launch Studio unless it returns later as a deliberate Pro artifact.
- Core styles are **shape-only**, matching the reference customize modal: **Classic, Rounded, Thin, Smooth, Circles**. Users pick their own colours; there are no preset palettes.
- Add an optional **Artistic styles slider** based on `qr_sample/unconventional/` references (e.g. circuit-trace and brush/ink-style procedural treatments). These are generated in code via `buildRenderPlan()` (never copied bitmaps), are optional/premium, and ship only if full/50%/25%/1px-blur decode and ≥4:1 contrast pass.
- Rebuild the Style section around this model; do not keep the old preset grid.

### 11.3 Studio layout rebuild (wizard + reference layout)
Match the new reference layout (`qr_sample/refrence layout.png`, customize modal, color-control and download-modal screenshots):
- **3-step header/flow:** `1 Select QR Code type` → `2 Customize QR Code` → `3 Download QR Code` with clear active/completed states.
- **Step 1 — Select type:** horizontal icon tab row with left/right arrows for content types (URL, PDF, Multi-URL, File, Contact, Socials, Plain Text, App, etc.; map to supported payload builders and disable/hide unsupported types until implemented). Left: content form. Right: preview placeholder with the message "Your QR Code isn't ready yet. Add content and click Next to generate it." plus a **Next** button.
- **Step 2 — Customize QR:** left inspector sections (collapsible/accordion, all clearly labelled):
  - **Style:** shape cards Classic / Rounded / Thin / Smooth / Circles with mini previews, plus the optional artistic style slider.
  - **Style slider next to the preview:** a vertical/carousel strip beside the QR where clicking a thumbnail switches the QR style (reference dark editor thumbnails + customize modal style cards), including the artistic references.
  - **Color:** Background, Squares (finder/eye colour, optional), and Pixels (module colour) rows with swatch + hex input + popover picker; use **`react-colorful`** (already installed) for the picker. Include a low-contrast warning such as "Low contrast: many scanners need a dark code on a light background."
  - **Logo:** centre user logo upload/clear, matching reference sections.
  - **Outer margin / quiet zone:** modules slider (default 4 modules).
  - **PNG size:** slider (reference shows `592px` style readout) and **Round dots** toggle where it maps to the chosen shape/finder.
  - Keep Logo, Frame picker (existing frames unchanged), and any advanced controls reachable without crowding preview.
- **Step 3 / Download modal:** File name input (default `Untitled 1`), Image format (**PNG** / **SVG**), Image size chips **100px, 200px, 1000px, 2000px, Custom** (1000px free; larger/custom sizes visually locked with lock icons for paid users), **Remove watermark ($4.99)** sliding toggle with lock icon, and Cancel / Download buttons.
  - Sliding the "Remove watermark ($4.99)" toggle opens the $4.99 Clean QR checkout (server-created Dodo checkout), or routes to the $12 Pro checkout when a Pro-only frame/artistic style/premium feature is selected. Toggle must clearly show locked vs unlocked state.
- All drawing/export still emits primitives through `buildRenderPlan()` and canvas/SVG renderers; UI never draws directly.
- **Bug to fix:** current customize screenshot shows a blurred / not-generated QR preview; ensure preview renders promptly and loading state matches real state, no permanent blur.

### 11.4 Watermark + downloaded QR fix
- Remove the **black bottom watermark/proof band** from the downloaded QR (and from the preview/proof). Remove the old centre proof mark/diagonal overlay if it conflicts with the new layout.
- New free watermark matches `qr_sample/watermark layout.png`: a compact **Qora logo/brand badge at the bottom-right of the QR itself**, enclosed in a small white/clear backed box with padding, sized in px so it stays crisp and legible at every export size, clear of finder patterns and the quiet zone. Keep the centre area available for the user's own company logo.
- Free downloads/preview show this watermark; Clean QR ($4.99) and Pro ($12) exports are watermark-free.
- All watermark variants must still pass the same ScanCheck and use the same render-plan snapshot as the downloaded file.

### 11.5 Pricing: 3-tier QR-first model + pricing/landing changes
**Accepted 2026-12-23:** implement the 3-tier QR-first model below and merge Kit into Pro (no fourth tier).

- Replace the old Free / Pro ($12) / Kit ($29) model with three tiers:
  - **Free — $0:** live preview, shape styles, manual Check QR, watermarked 1000px-max proof/download, basic frames/logo preview.
  - **Clean QR — $4.99 one-time (for one QR):** remove watermark, clean PNG/JPG/SVG, sizes up to 2000px + custom, standard Classic/Rounded/Thin/Smooth/Circles styles, single-code export. No premium frames, artistic styles, PDF, or collection ZIP.
  - **Pro — $12 one-time:** everything in Clean QR plus 300 DPI PDF, premium/artistic styles, all frames including individual clean downloads + the full `<Frames>` collection, print sheets/collection ZIP, and developer/Kit docs/examples. All Kit capabilities are merged into Pro; retire the Kit $29 plan/product mapping.
- **Upgrade/checkout routing:** the Studio "Remove watermark ($4.99)" toggle routes to Clean QR checkout; if a Pro-only feature is selected (artistic style, Pro/collection frame, PDF, collection ZIP), route to Pro checkout and explain why. When a Clean QR licence is already held, offer a server-configured Pro upgrade at the price difference ($7.01) through the existing upgrade pattern.
- **Implementation scope:** update `lib/entitlements.ts` (`free` / `clean_qr` / `pro`, with `kit` treated as legacy alias or migrated to `pro`), Dodo product map/env (`CLEAN_QR_USD` $4.99, `PRO_USD` $12, optional `PRO_UPGRADE_USD`), checkout/upgrade/return/licence-validation paths, stored-licence compatibility, migrations, admin copy, and tests. Dodo product IDs + env config remain a dashboard handoff item.
- **Pricing page:** keep the current visual style (user-approved), update all tier cards/copy/comparison rows to Free / Clean QR / Pro, and render the **"What's included / Full breakdown" fully open** — remove the collapsed accordion so every feature group is visible and correctly aligned (not hidden/summarised).
- **Landing page:** restyle `/` to match the pricing route's visual language/components (clean glass cards, typography, spacing, gradient), and replace the color-preset style gallery with the new shape styles. Add the **"How to create QR Codes for real estate marketing"** how-to section with the 4 steps/cards from the brief:
  1. Step 1 — Go to The QR Code Generator (TQRCG): visit and select QR format (URL, PDF, multi-URL, File, social, etc.); example property brochure PDF URL.
  2. Step 2 — Customize Your QR Code: brand colors, logo, patterns, size; click Save.
  3. Step 3 — Download your QR Code: add a name, select image format (PNG and SVG) and size (custom, 1000px, 2000px); click Download.
  4. Step 4 — Print and place your QR Code: high-res print for flyer/postcard, bigger for yard sign/window display.
  - Image slots for these steps are placeholders for now; user will supply images later.
- Remove obsolete preset/gallery copy and links from landing, gallery, catalog/admin, and tests.

### 11.6 Frames
- **Keep the existing frame work and `/Frames`-derived collection unchanged for now.** Do not remove classic/collection frames in this pass; revisit frames only in a later dedicated decision.

### 11.7 Execution checklist (this pass)
- [ ] Manual Check QR flow; remove auto/debounced ScanCheck and preview blocking; invalidate on edit.
- [ ] Remove Copy link button/state from Studio.
- [ ] Delete all color presets + texture styles from `lib/presets.ts`, Studio, admin/catalog merge, landing/gallery, tests and docs.
- [ ] Implement Classic / Rounded / Thin / Smooth / Circles shape styles with user colors.
- [ ] Add optional artistic styles slider from `qr_sample/unconventional/` references (code-generated, scan-validated).
- [ ] Rebuild Studio as 3-step wizard with content-type tabs, style/artistic slider beside preview, color controls (Background/Squares/Pixels + react-colorful), quiet-zone/PNG-size sliders, round-dots toggle, logo, frames.
- [ ] Rebuild download modal with file name, PNG/SVG, size chips (1000px free, others locked/Pro), Remove watermark ($4.99) lock toggle, and Clean QR/Pro checkout routing.
- [ ] Replace black bottom watermark with bottom-right Qora badge per `qr_sample/watermark layout.png`; fix blurred/not-rendered QR preview bug.
- [ ] Pricing: Free $0 / Clean QR $4.99 / Pro $12; merge Kit into Pro; update entitlements, Dodo mapping/checkout/upgrade, tests; pricing breakdown fully open and visually aligned.
- [ ] Restyle landing to match `/pricing`; add real-estate how-to 4-step section with image placeholders; replace preset gallery.
- [ ] Keep frames/frame collection unchanged.
- [ ] Run `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`; manual browser QA on desktop/mobile + phone/print checks.
