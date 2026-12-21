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

- [ ] Replace this MD plan.
- [ ] Install Three.js/R3F/drei/@types/three; verify versions.
- [ ] Qora tokens, fonts, utilities, brand assets (`public/brand/`).
- [ ] Shared header, footer, legal modal.
- [ ] Landing hero (3D) and all landing sections.
- [ ] Studio rebuild, new presets, loading, watermark, pack chooser.
- [ ] Pricing and gallery rebuild.
- [ ] Billing migration/persistence/upgrade cleanup.
- [ ] Remove unused old visual components; keep only shared logic.
- [ ] Add/update Vitest tests for presets, pack chooser/entitlements, billing validation.
- [ ] Run `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- [ ] Manual browser checks: desktop/mobile, reduced motion, keyboard/focus, pack chooser, checkout handoff, ScanCheck on all new presets.
- [ ] Update `DECISIONS.md` with final tokens/stack/design rationale.

## 9. Known Constraints & Follow-ups

- Physical phone/print QA cannot be done here; flag it as untested.
- Dodo test/live checkout and upgrade product configuration require provider credentials/dashboard setup.
- Real Instagram/Facebook/YouTube logos are trademarks and are intentionally omitted; center badges use generic/Qora/user art.
- Visual references are for style only; no screenshots or third-party artwork are copied into the app.
