# QR Studio — Architecture & Product Decisions

Log every meaningful product, business, or technical decision here with date and reasoning.

---

## 2026-12-23 — QR-First Reset: Manual ScanCheck, Shape-Only Styles, 3-Tier Pricing, Watermark & Wizard Studio

- **Plan source:** full feedback and acceptance checklist are in `QR-STUDIO-REDESIGN.md` §11. §5/§9 items on automatic ScanCheck, color presets, texture styles, Copy link, black bottom proof band, and Free/Pro/Kit pricing are superseded.
- **ScanCheck:** no automatic/debounced checks while editing. The preview renders live without a blocking overlay; user finishes customisation then clicks **Check QR** to run the four-pass check. Any edit invalidates the prior result. Downloads remain gated on a current check and final export validation. Remove the Studio **Copy link** button.
- **Styles:** delete all named color presets and the texture-style system; keep shape-only styles **Classic / Rounded / Thin / Smooth / Circles** with user-picked colors. Add an optional code-generated artistic styles slider inspired by `qr_sample/unconventional/` (scan-validated, optional/premium). No reference bitmaps copied.
- **Studio layout:** rebuild around the 3-step wizard (`Select QR type` → `Customize QR Code` → `Download QR Code`) and reference customize/download/colour-control layouts: content-type tabs with arrows, style/carousel strip beside preview, Background/Squares/Pixels color rows using `react-colorful`, quiet-zone and PNG-size sliders, Round dots, logo, frames. Fix the blurred/non-generated preview bug.
- **Download modal:** add file name (default `Untitled 1`), PNG/SVG format, size chips 100px/200px/1000px/2000px/Custom (1000px free, others locked/paid), and a **Remove watermark ($4.99)** toggle with lock icon routing to $4.99 Clean QR checkout (or $12 Pro when Pro-only design features are selected).
- **Watermark:** remove the black bottom proof band and old proof/overlay treatment. Free watermark is a compact Qora brand badge at the bottom-right inside the QR square, on a small white/clear backing with padding, readable at all export sizes and clear of finders/quiet zone. Paid exports stay clean.
- **Pricing (accepted 2026-12-23):** implement 3 tiers: **Free $0**, **Clean QR $4.99 one-time for one QR**, **Pro $12 one-time**. Merge all useful Kit capabilities (frames/collection, PDF, print sheets/ZIP, docs/examples) into Pro and retire Kit as a separate plan/product. Free is limited to 1000px watermarked proof; Clean QR unlocks watermark-free PNG/JPG/SVG up to 2000px/custom; Pro adds PDF, artistic styles, full frame collection, collection ZIP and docs. The Remove watermark ($4.99) toggle routes to Clean QR checkout, or Pro checkout when a Pro-only feature is selected; Clean QR→Pro upgrades route through the server-owned upgrade path at the configured difference ($7.01). Update entitlements (`free`/`clean_qr`/`pro`, legacy `kit` compatibility), Dodo product mapping/env, checkout/upgrade/return/licence validation, migrations, and tests. Pricing visual style stays; "What's included" breakdown is fully open (no collapsed accordion) and aligned.
- **Landing:** restyle `/` to match `/pricing` visual language; add the "How to create QR Codes for real estate marketing" 4-step how-to section with image placeholders for later assets; replace preset gallery with shape-only styles.
- **Frames:** keep current frame work and `/Frames`-derived collection unchanged for now.
- **Repo hygiene:** reference image folders/screenshots (`Frames/`, `qr_sample/`, root reference PNGs) are local design references only and ignored by git.

---

## 2026-12-22 — QR-First Studio Pass, Strict Export Validation & Collection Plan

- **Focus:** keep the Qora public shell and spend the next pass on QR output quality, Studio usability, premium frames/exports, and a real Pro-vs-Kit distinction. Remaining work is recorded in `QR-STUDIO-REDESIGN.md` §9; ImageKit is planning-only for now.
- **Studio:** compact tabbed inspector (`Content · Style · Logo · Frame`), persistent preview, Paint-style colour picker (`react-colorful` plus editable hex and screen eyedropper), and connected rounded-module bridges on non-protected cells. Protected finder/timing/reserved cells remain untouched and square/rounded as before.
- **Free proof/preview:** Qora brand mark and band replace legacy QR Studio watermark copy. The centred proof mark is skipped entirely if its cutout would touch any reserved QR module; the diagonal preview overlay is display-only and the clean plan still drives ScanCheck.
- **Exports:** added JPG for paid plans and a shared `buildCheckedExport()` path. PNG/JPG bytes are reopened and SVG is rasterized; the actual exported result must pass passed-status ScanCheck (full, 50%, 25%, 1px blur and ≥4:1 contrast) before download. PDF embeds the checked lossless canvas at 300 DPI. Free proof retries without the centre mark if needed; failed exports show a fixable error instead of bypassing the gate.
- **Frames/collection:** All 17 `Frames/` references are implemented as one unified, Qora-owned procedural frame family (`lib/frame-collection.ts`, `lib/render/frames.ts`), with no seasonal categories. Each design has its own palette, default label, spacing, and artwork emitted through `buildRenderPlan()`; the Studio frame tab shows a unified preview gallery, and every design passes full/50%/25%/1px-blur jsQR decoding plus quiet-zone and label-contrast tests. Complete-collection Kit ZIP output is implemented client-side; Pro provides individual clean frame downloads.
- **Pricing:** existing $12 Pro / $29 Kit entitlements are unchanged in code; a separate $5–$7 single-design product remains a pricing decision, not a silent plan change.
- **Verification (2026-12-22):** 27 Vitest files / 178 tests pass; `npx tsc --noEmit` passes; `npm run lint` exits 0 with the 4 pre-existing `.github/modernize` warnings; `npm run build` passes (Next.js 16.5.0, 31 pages). Manual browser visual QA, real-phone/printed scans, and frame + logo/grain/dense-payload combinations remain open. Kit ZIP packaging is complete; physical/real-device QA remains manual.

---

## 2026-12-18 — Launch Scope: No AI, Free Watermarked Proof, Paid Clean Exports

- **Decision:** Launch v1 without AI Style Copilot. The next build phase is Dodo payments/entitlements, not AI. AI Copilot and quota enforcement move to post-launch after real users validate the core product.
- **Launch offer:** Free includes the full studio preview, ScanCheck, and a **watermarked 800px proof PNG**; free users do not get clean production files. Pro unlocks clean 2048px PNG, SVG, and print PDF for **₹199 / $12**. Business Print Kit adds print layouts/kits for **₹499 / $29**. All prices are one-time; no subscription.
- **Guardrails:** Public previews/proofs are watermarked; clean exports require a paid entitlement; never store QR payloads, logos, Wi-Fi credentials, scan history, or generated images on the server or in payment metadata. Licence state in the browser is only a convenience; Dodo webhook/licence validation is the future authority for paid access. Accept that screenshots/client-side copying cannot be fully prevented.
- **AI/search visibility:** Allow search and citation crawlers; do not use cloaking, fake reviews, hidden text, or prompt-injection tricks. Keep preview assets watermarked, publish clear anti-scraping/copyright terms, and use structured product/FAQ content where accurate.
- **Sequence:** Finish pre-payment entitlements/proof gating and guardrails, integrate Dodo checkout/webhook/licence validation, complete launch QA, then reconsider AI and catalog product/price admin.
- **Implementation checkpoint (2026-12-18):** Added `lib/entitlements.ts`, browser licence storage/hook, proof watermark option in `buildRenderPlan()`, studio free-proof/paid-export gating, paid print PDF export, updated pricing/landing copy, AI crawler/search rules, and draft terms/privacy clauses. The PDF export uses the existing Canvas renderer, embeds a lossless RGB image on a 300 DPI page, and writes only the fixed `QR Studio` title (no QR payload). 16 Vitest files / 118 tests pass and `npx tsc --noEmit` is clean. `npm run lint` (0 errors, 4 pre-existing warnings) and `npm run build` passed on Windows on 2026-12-19; rerun both after the PDF export before Dodo integration.
- **Supersedes:** the AI-in-first-launch plan and the earlier $7/$15 international pricing.

---

## 2026-12-18 — Payment Provider: Dodo Payments (Replaces Razorpay + Gumroad)

- **Decision:** Use **Dodo Payments** as the sole payment provider and Merchant of Record for both India and international sales. Remove the planned Razorpay (India) + Gumroad (International) split. Dodo handles one-time hosted checkout, global tax/VAT/GST calculation and remittance, payment methods (UPI/cards in India, international cards/wallets), refunds, disputes, and license-key issuance.
- **Pricing/products:** Keep one-time geo-priced tiers: Pro Pack ₹199 / $12; Business Print Kit ₹499 / $29 (international prices updated by the launch-scope decision above). Because a Dodo product price is fixed in one currency, create four one-time products (Pro-INR, Pro-USD, Kit-INR, Kit-USD) and select by country/currency. Product IDs and API credentials live only in server environment variables; no payment secrets in the admin console or browser.
- **Entitlements:** Fulfil only from signature-verified Dodo webhooks (`payment.succeeded`; handle `failed`, `cancelled`, and `processing`), never from the browser redirect. Use Dodo-issued license keys with license validation/activation through a server route for entitlement checks and restore. `lib/entitlements.ts` remains the only gate for export resolution, catalog access, SVG/PDF, watermark, and AI quota. Minimal payment/license records may store provider IDs, status, and email; never QR payloads, logos, or generated images.
- **Payouts/compliance:** Dodo pays out in USD/GBP/EUR wallets (INR is a checkout currency only); the owner's Indian bank handles conversion and may charge FX/receiving fees. The owner must complete Dodo individual onboarding (PAN/KYC, own-name bank account), create the four products, and place the API key and webhook secret in `.env`/Vercel before live payments. Indian card/UPI payments may take about 48 hours to settle; do not fulfil before webhook confirmation.
- **Verification required before launch:** Test-mode purchase for Indian UPI/card and international card, invalid webhook signature, duplicate/replayed webhook handling, refund revoking the license, license restore, one real low-value live purchase, and a fee/FX/payout review. No live payments until Terms, Privacy (naming Dodo as Merchant of Record), refund policy, and support contact are published.
- **Supersedes:** the 2026-12-15 Razorpay + Gumroad provider decision.

---

## 2026-12-18 — Step 14 Owner Admin Console & Managed Catalog

- **Decision:** Implement the owner-only console with Better Auth email/password on Neon Postgres, accessed only through server-only modules using `pg` and SQL migrations. No customer accounts, public admin sign-up, or admin access from public navigation.
- **Authorization and sessions:** `ADMIN_EMAIL` is a server-side allowlist; sign-up is disabled; sessions are database-backed and expire after 8 hours; sign-in is rate-limited to 5 attempts per minute per client. The protected layout and every catalog server action require a valid session and allowlisted owner actor. The owner CLI provisions or resets the single owner, revokes existing sessions, and writes an audit event.
- **Catalog workflow:** `catalog_entry` stores structured metadata and working draft state; `catalog_version` stores immutable published snapshots and ScanCheck evidence; `admin_audit_event` is append-only via a database trigger. Publishing requires server-side schema validation plus passed ScanCheck evidence recorded within 24 hours (contrast >= 4:1 and full/50%/25%/1px-blur decodes). Rollback creates a new version from a prior snapshot, and archiving hides an entry from public listings without affecting downloaded codes.
- **Public integration:** Public gallery, use-case, style-preset, and studio reads merge published managed catalog entries over the built-in catalog through `lib/admin/catalog-public-merge.ts`. Public reads use `use cache` with tag `catalog`; mutations call `updateTag("catalog")` and revalidate affected public and admin routes. Database read failures fall back to the built-in catalog so public QR creation remains unaffected.
- **Privacy and scope:** The console previews only fixed, public sample payloads through `buildRenderPlan()` and the existing Canvas/SVG renderers. Customer payloads, logos, generated QR images, Wi-Fi credentials, and per-code scan history are never persisted or logged. Product/price management (`ADM-REQ-005`), analytics, and orders/refunds remain out of this MVP until their phases are approved.
- **Verification:** 14 Vitest files / 104 tests pass, `npx tsc --noEmit` passes, lint reports 0 errors (4 pre-existing warnings in `.github/modernize`), and `npm run build` succeeds. A production-mode smoke test against an isolated Neon schema verified sign-in/session, protected pages, draft save, publish v1/v2, public cache updates and use-case note, rollback, archive removal, audit log UI, sign-out, disabled sign-up, and sign-in rate limiting. Production owner password reset revoked the prior session; new sign-in and sign-out succeeded.
- **Still pending:** Physical phone/print QA for published templates, full browser/mobile accessibility walkthrough, Neon backup/restore rehearsal, hosting-cost review, production credential handoff, and Step 13 domain/deployment/analytics/two-device launch checks.

---

## 2026-12-17 — Neon Postgres Foundation for Owner Admin
- **Decision:** Use Neon Postgres as the managed database for Step 14 owner-admin catalog/business configuration, accessed only on the server via `pg` with `@neon/env` validation against `neon.ts` and `attachDatabasePool` from `@vercel/functions`.
- **Scope:** `lib/db.ts` caches a small pool on `globalThis` to survive serverless reuse. `GET /api/health/database` runs `SELECT 1` with `no-store` and returns 200/503; it is an operational check only and never accepts or returns customer data.
- **Privacy boundary:** Only QR Studio-owned presets, templates, print-kit definitions, approved copy, and admin records may be stored. Customer QR payloads, logos, Wi-Fi credentials, generated images, and per-code scan history remain browser-only.
- **Still open before admin implementation:** owner auth wiring, catalog schema/migrations, backup/restore runbook, hosting cost review, and whether `@better-auth/infra` becomes the selected auth path.

---

## 2026-12-16 — Step 11 Landing, Lighthouse & Worker ScanCheck
- **Landing delivery:** The hero QR is a server-rendered inline SVG built with `buildRenderPlan()` + `buildSvgMarkup()`; the mini studio and gallery previews are lazy client islands (`next/dynamic` + IntersectionObserver) so `qrcode`, rendering, and ScanCheck code stay out of the initial `/` bundle. UI components still never draw QR visuals directly.
- **Lighthouse fixes:** Removed unused Geist Sans loading (Inter + Geist Mono remain). Raised dark-mode accent to `#dc6a3f` for ≥ 4.5:1 link contrast on cards; `ScanBadge` status pills use fixed light backgrounds/dark text; Base UI slider thumbs forward `aria-label` via `getAriaLabel`.
- **Off-main-thread ScanCheck:** Added `lib/scan-client.ts` + `workers/scan.worker.ts` to transfer RGBA buffers for full/50%/25%/blur decodes into a Web Worker; pure summary logic lives in `lib/scan-evaluation.ts`, while `lib/scan.ts` keeps the synchronous jsQR implementation for tests and worker fallback. This preserves ScanCheck pass/fail behavior while cutting `/create` TBT from ~1.73s to ~410ms.
- **Verified:** 43 tests, `tsc`, ESLint, and `next build` pass. Lighthouse mobile: `/` 94 performance / 100 accessibility / 100 best practices / 100 SEO; `/create` 90 / 100 / 100 / 100. Real-browser checks confirm `SCAN CHECK: PASSED` and lazy preview rendering. Phone/print QA, clipboard/share smoke, and SVG editor/import smoke remain pending.

---

## 2026-12-16 — Owner Admin Console Scope
- **Decision:** Plan a private, owner-operated admin console after the public catalog foundation. It will manage QR Studio-owned catalog templates, presets, print-kit definitions, approved product copy, and later allowlisted business settings without source edits.
- **Privacy boundary:** The admin console must never store or expose customer QR payloads, generated QR images, uploaded logos, Wi-Fi credentials, or per-code scan history. Customer QR creation, rendering, and ScanCheck remain browser-only; customer accounts remain out of scope.
- **Publishing guardrail:** Catalog changes use structured forms, draft/published/archived states, version history, audit events, and rollback. A built-in style/template must pass schema validation and browser ScanCheck (contrast >= 4:1; full, 50%, 25%, and 1px-blur decode) before publish.
- **Implementation order:** Add the admin phase after Step 12 establishes the public catalog and Step 13 launch basics, but before AI and payment integration. See `ADMIN-DASHBOARD-PLAN.md`.
- **Open decisions:** Database/auth providers, backup strategy, analytics/consent, and whether a second admin user is needed remain undecided until implementation planning.

## 2026-12-13 — Root Directory Structure (`app/`, `components/`, `lib/`, `types/`)
- **Decision:** Keep Next.js App Router source folders at the repository root (`app/`, `components/`, `lib/`, `types/`) with `@/*` mapped to `./*` in `tsconfig.json`, rather than moving everything into `src/`.
- **Why:** Matches the existing bootstrapped scaffold and `components.json` without breaking imports.

## 2026-12-15 — UI Taste: Hybrid Print-Editorial + Canva-Calm Studio
- **Decision:** Use a **Hybrid** visual system: Print-Editorial Brutalist framing across the brand, landing page, `/gallery`, and `/pricing` (subtle blueprint grid paper, crisp `1px` ink borders, tighter `8px` architectural radius, monospace technical badges, Sand/Cobalt/Terracotta highlights) paired with a calm, neutral Canva-style workspace inside `/create` so QR colors remain accurate and uncluttered.

## 2026-12-15 — Business Direction: One-Time Design & Print-Kit Studio + AI Style Copilot (Option A + C)

> **Superseded in part on 2026-12-18:** launch scope is now no AI, free watermarked 800px proof, and paid clean exports. International prices are $12 (Pro) and $29 (Kit). See the 2026-12-18 launch-scope decision at the top.
- **Decision:** Focus v1 on **Static-First, One-Time Payment** QR codes + a **Print-Ready Design Catalog** (`/gallery` templates & print kits) + an **AI Style Copilot**, rather than building a dynamic redirect/analytics SaaS or B2B supply-chain/DPP tool.
- **Why:**
  - Zero ongoing redirect/database hosting liability and zero "subscription hostage" friction—codes work forever.
  - Design catalog & print kits (menus, review cards, Wi-Fi signs, UPI standees, stickers) increase perceived value for a one-time purchase.
- **AI Guardrail:** AI will act strictly as a **Style & Setup Copilot** (translating user prompts or uploaded logos into validated `StyleSettings` JSON rendered through `RenderPlan` and verified by `ScanCheck`). Diffusion/ControlNet image-generated QRs remain out of scope for v1 to protect scan reliability and unit economics.
- **Locked Business Decisions (2026-12-15):**
  - **Domain & Brand:** `QR Studio` on a `.in` domain (e.g., `qrstudio.in`), serving both India and global users.
  - **Geo-Pricing (PPP One-Time):**
    - **Free:** Core presets, live `ScanCheck`, 800px PNG with small `"Made with QR Studio"` mark, 2 AI Copilot tries.
    - **Pro Pack (One-Time):** **₹199** (India) / **$7** (International) — 2048px+ PNG, clean Vector SVG, print PDF, no mark, full texture/frame catalog, 40 AI Copilot prompts.
    - **Business Print Kit (One-Time):** **₹499** (India) / **$15** (International) — Everything in Pro + multi-layout print kits (menu tent, review card, UPI/Wi-Fi sign, sticker sheets) + 100 AI Copilot prompts.
  - **Payment Provider (updated 2026-12-18):** **Dodo Payments** as the sole Merchant of Record for India and International (one-time hosted checkout, global tax handling, license keys). Fixed PPP pricing uses separate INR/USD Dodo one-time products per tier. Payouts settle in USD/GBP/EUR to the owner's Indian bank. See the 2026-12-18 provider decision above.
  - **AI Copilot Model:** **OpenAI mini model** (e.g. `gpt-4o-mini` / configurable env var) outputting strict validated `StyleSettings` JSON; capped per tier (2 free / 40 Pro / 100 Kit) + free client-side logo color extraction.
  - **SVG Export with Raster Grain:** Export clean vector SVG (omitting raster noise/grain) with a clear UI notice so outputs stay editable in Figma/Illustrator.
  - **First 3 Print-Kit Priorities:** 1) Restaurant Menu, 2) Google Review Counter Card, 3) UPI Payment & Guest Wi-Fi Sign.

## 2026-12-15 — Texture Styles & Scan-Safe Preset Adjustments (Step 9)
- **Decision:** Keep `hatch` (not dropped): implemented as diagonal 3-band polygon paths clipped per module, with the center of every dark cell covered so jsQR decodes reliably. Verified across full, 50%, 25%, and 1px-blur passes in `tests/scan.test.ts`.
- **RenderPlan additions:** Added `path` (SVG-style `d` polygon, filled with `Fill`) and `grain` primitives to `lib/render/plan.ts`. Grain is emitted as the first primitive so it only textures light/background areas and is painted over by dark modules; `canvas.ts` renders it with a deterministic seeded ink-speckle pattern at max 12% opacity. SVG export will omit raster grain with a UI notice (per 2026-12-15 decision).
- **Halftone rule:** Dots vary diagonally from 38% to 48% of cell radius scaled by `halftoneStrength`; protected timing/reserved modules stay square/rounded so scan geometry stays intact.
- **Preset palette tweaks for ≥ 4:1 ScanCheck pass:** Terracotta Riso `#8F2E10` on `#F4E6D0`; Thar Sunset gradient `#82240A → #B03E10` on `#FFF3E0`; Pixel Cloud gradient `#17408F → #2F6FD6` on `#EAF4FF` (spec light end `#4C9BEA` failed at 2.63:1). Cobalt Statue keeps `#1F3FFF` on `#F2D98A` (4.69:1). All 6 presets now pass automated ScanCheck (decode at all scales + blur, contrast ≥ 4:1); physical print/phone QA remains.

## 2026-12-15 — Frames, Share Links, SVG & Two-Size PNG Export (Step 10)

## 2026-12-20 — Studio Mono Design System Verified (Supersedes Dark Mode & Redesign Draft Leftovers)

- **Theme:** Locked **Studio Mono** warm **light-only** palette for accurate print-contrast judgment: canvas `#F7F5F0`, ink `#111111`, muted `#6B6862`, hairline border `#E5E0D6`, selective dark chrome `#0B0B0B` (`#F7F4EC` / `#B8B2A7` text), terracotta accent `#B5431A`, and accessible soft-chip text `#8F2E10` on `#F3E3DA` (all text tokens verified >= 4.5:1 WCAG AA; `#B5431A` on `#F3E3DA` measured 4.44:1 and was darkened to `#8F2E10`). Removed `@media (prefers-color-scheme: dark)` intentionally for print-color fidelity; dark surfaces are limited to the featured Pro pricing card, conversion band, and footer.
- **Reference synthesis:** Adopted warm editorial hairlines, side-by-side comparison, and spec matrix from `lanesmac.com`; two-tone headline, 3-stat strip, and tabbed use-case showcase from `lumaring.app`; high-contrast featured pricing card, split FAQ, and dark conversion footer from `joinvalley.co/pricing`; and inline URL hero pill + 3-step visual cards from `scrolllaunch.com`. Dropped all unrelated Mac leftovers (`⌥`, Mac compatibility, Mac directory badges, permissions FAQ), fake placeholder testimonials, and third-party logos/screenshots.
- **Featured tier & pricing bug fix:** **Pro Pack ($12)** uses the dark `#0B0B0B` featured anchor card on `/pricing` (Free $0 outline, Kit $29 warm card). Fixed the live `₹12 / ₹29` pricing mismatch by removing the INR/USD toggle from `/pricing` and `pricing-teaser.tsx` and pinning checkout route currency to `"usd"`.
- **Free proof visibility:** Free users always retain the **watermarked 800px proof PNG**; paid exports (1024/2048 PNG, SVG, PDF, print kits) remain visible with lock/upgrade cues rather than hidden.
- **Gallery layout & motion:** Keep the 6-preset gallery as a 3×2 CSS grid on desktop (glanceable comparison) with horizontal scroll/snap on mobile. Use **`motion` (Framer Motion)** strictly for subtle hover/reveal transitions wrapped in `<MotionConfig reducedMotion="user">`. **Do not add Three.js**; keep zero-JS CSS `.bg-halftone`, `.bg-grain`, and `.bg-grid-paper` utilities for Lighthouse 90+.

---

## 2026-12-20 — USD‑only pricing, Adaptive Currency, three‑tier matrix & upgrade

- **Website prices USD only**: Free $0, Pro Pack $12, Business Print Kit $29. No ₹/INR toggle, no country detection.
- **Dodo Adaptive Currency**: Base product price stays USD; Dodo converts/presents the customer’s local currency at live rates at checkout. Enable Adaptive Currency in the Dodo dashboard; do **not** pin `billing_currency`.
- **Three‑tier matrix** (benefits without fake usage limits):
  - **Free $0**: all styles/templates, full customisation, ScanCheck, share links, watermarked 800px proof; no clean files.
  - **Pro $12**: Free + clean 1024/2048 PNG, editable SVG, single‑code 300 DPI PDF, no watermark, commercial use, re‑download.
  - **Kit $29**: everything in Pro + multi‑up print sheets/presets, 300 DPI PDF, safe margins, labels, crop/cut/fold guides, business print layouts.
  - Every style stays free to preview/customise; payment unlocks clean output rights/formats. Remove `fullCatalog` as a paid claim and actually wire `printKits`.
- **Pro → Kit upgrade**: $17 extra; only granted after server‑side validation that the buyer has a legitimate Pro licence. The upgrade purchase issues a new Kit licence; refunds revoke the Kit licence but keep the original Pro valid. Upgrade is bound to a hashed source Pro licence to limit reuse; failed/abandoned checkouts may be retried.
- **Dodo conversion fee**: **Fees Inclusive off** – the 2‑4 % conversion fee will appear at checkout.
- **Studio Mono canvas colour**: warm `#F7F5F0` (recommended; pure white `#FFFFFF` still unconfirmed). Light‑only theme; dark limited to nav/footer/selected feature cards.
- **Critical billing fix**: `doesPaymentMatchOrder` must match by product ID, quantity and trusted order metadata, not by exact currency equality. New DB columns `payment_currency` and `settlement_currency` are added; legacy INR rows remain readable.
- **Implementation order**: 1) Documentation, 2) Billing/backend (USD‑only, Adaptive Currency, currency columns, upgrade validation), 3) Tier gating & studio UI, 4) Kit print‑sheet engine, 5) Studio Mono redesign, 6) QA/tests.
- **Frame geometry:** `lib/render/plan.ts` expands the canvas beyond the QR core with frame spacing in module units (`card`, `ticket`, `stamp`); QR modules, finders, and center-logo geometry are offset into the framed area. Frame borders, ticket notches/dotted divider, stamp perforations, and CTA label emission stay strictly outside the 4-module quiet zone. Primitive order is frame base → grain → modules → finders → logo → label so the grain overlays light frame/background areas and dark shapes paint over it.
- **RenderPlan layout:** Plans now carry `width` and `height` (plus legacy `size = max(width, height)`), `cellSize`, `moduleCount`, background, and primitives (added `text`). Both `canvas.ts` and new `svg.ts` consume the same plan; UI components never draw directly.
- **URL state:** `lib/url-state.ts` serializes validated settings to query params (`v`, `type`, `text`, `shape`, `finder`, `fill`, `finderFill`, `bg`, `grain`, `halftone`, `quiet`, `size`, `frame`, `label`, `labelColor`). Uploaded logo data is deliberately never serialized; shared links hydrate settings and active payload form drafts (`hydrateDraftsFromPayload`). Invalid values fall back/clamp safely.
- **SVG export:** `lib/render/svg.ts` serializes vector shapes, gradients (`userSpaceOnUse`), text, and clipped logo images. Raster grain is omitted (locked decision) and the studio shows a clear notice when grain > 0; SVG remains a clean editable vector file.
- **PNG export:** Studio offers 1024 and 2048 px sizes (`StyleSettings.size` drives export and URL state). Preview/ScanCheck stay at 1024 px with the same proportions for speed; downloads render the selected export plan to an offscreen canvas. SVG uses the same selected size/dimensions.
- **Verification:** Automated tests cover frames (geometry + jsQR decode for card/ticket/stamp), SVG markup/grain omission/clipping, URL round-trip/validation/logo exclusion, and payload hydration — 7 test files / 43 tests pass; `tsc`, `eslint`, and `next build` pass. Real-browser clipboard/share flow, real-phone scans, and physical print checks remain manual QA.
