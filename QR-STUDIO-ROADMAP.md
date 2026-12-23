# QR Studio: build + business roadmap

Tick each box as you finish it. Do the steps in order. Don't start a step until the one before it works.

Assumed pace: about 10-15 hours a week (student schedule). Timelines below are my estimates, so adjust them to your real pace.

---

# PART 1: THE PLAN (think first)

**Goal:** a website where anyone makes a textured, multi-color, scan-verified QR code—either from a curated catalog of print-ready designs, manual customization, or an AI Style Copilot—and pays once (no monthly subscription) for HD/SVG/print-ready files.

**Business logic in one paragraph:** Basic QR generation is free everywhere, so you don't sell raw QR codes or trap users in recurring redirect subscriptions. You sell *art-directed, verified-to-scan, print-ready* QR designs and niche templates (menus, review cards, Wi-Fi signs, payment standees, packaging stickers) on a **one-time payment** ("pay once, works forever"). Traffic comes from search (use-case pages) and social posts showing before-and-after codes + scan checks. An optional AI Style Copilot helps non-designers turn a plain-English prompt into safe `StyleSettings` verified by `ScanCheck`.

**Milestones**
| Milestone | Target | Done when | Status |
|---|---|---|---|
| M1: Working studio | End of week 2 | Type a link, style it, download PNG | Code complete; phone scan check pending |
| M2: Differentiated | End of week 4 | Logo + scan check + 3 texture presets work | Code complete (logo, ScanCheck, halftone/pixel/hatch/grain, 6 scan-verified presets); phone/print QA pending |
| M3: Launchable + Catalog | End of week 6 | Landing page live, 6 presets, design catalog & templates | In progress: Step 13 code committed and locally validated; domain, deployment, analytics, and physical QA pending |
| M4: Admin-ready catalog | After M3; estimate after provider selection | Owner can safely manage and publish catalog content without editing source | In progress: owner auth, catalog draft/publish/archive/rollback, audit history, and public integration implemented and locally verified; backup/restore rehearsal, browser/mobile QA, and print QA pending |
| M5: Monetized launch | Re-estimate after M4 | Free watermarked proof + Dodo Pro/Kit checkout end to end; AI deferred post-launch | In progress: Dodo integration code is partially implemented; provider setup and end-to-end verification remain |
| M6: Frontend redesign & polish | After M5 | All pages redesigned, Lighthouse 90+/95+, ScanCheck re-verified | In progress: Qora shell + QR-first Studio/frame pass implemented; remaining page polish and manual QA pending |
| M7: Validated | 12 weeks after public launch | Decision gate (see Part 4) | Not started |

> **Last updated:** 2026-12-23. Note: project uses root `app/`, `components/`, `lib/`, and `types/` directories rather than `src/`.
>
> **Next pass (2026-12-23, planned in `QR-STUDIO-REDESIGN.md` §11):** QR-first reset — manual Check QR button (no auto ScanCheck), remove all color presets/texture styles in favour of Classic/Rounded/Thin/Smooth/Circles shape styles + optional artistic slider, 3-step wizard Studio with reference customize/download modals, bottom-right Qora watermark replacing black bottom band, 3-tier Free $0 / Clean QR $4.99 / Pro $12 pricing (Kit merged into Pro), pricing breakdown fully open, landing restyled to match pricing + real-estate how-to section. Existing frame collection stays unchanged.
>
> **Current status (2026-12-22):** The Qora public shell and QR-first Studio pass are implemented: compact `Content · Style · Logo · Frame` inspector, Paint-style colour picker, checked PNG/JPG/SVG/PDF export gate, free preview/proof watermarks, connected rounded modules, circuit module shape, and a unified 17-design procedural frame collection wired through `buildRenderPlan()` with a Studio preview gallery. The admin catalog editor groups classic vs collection frames and applies collection default labels. Client-side Kit ZIP/collection packaging is implemented (`lib/kit.ts`, `lib/render/kit-export.ts`) with `/QR-Codes/`, `/Frames/`, `/PNG/`, `/JPG/`, `/SVG/`, `/PDF/`, `/Styles/`, `/Print-Sheets/`, `/Integration-Examples/`, `/Documentation/`, `/Backgrounds/`, plus integration examples and developer docs. Verification: 27 test files / 178 tests pass, `npx tsc --noEmit`, lint (0 errors, 4 pre-existing warnings), and production build (Next.js 16.5.0, 31 pages) pass. Earlier catalog/admin/Dodo work remains as recorded below.
>
> **Admin verification:** 14 test files / 104 tests, `npx tsc --noEmit`, lint (0 errors, 4 pre-existing warnings), and `npm run build` pass. Production-mode runtime smoke on an isolated Neon schema verified owner sign-in/session, protected pages, draft creation, publish v1/v2, gallery and use-case updates, rollback, archive removal, audit UI, sign-out, disabled public sign-up, and login rate limiting. Production owner password reset, session revocation, sign-in, and sign-out were also verified.
>
> **Still open:** real-browser/mobile visual QA, real-phone/print ScanCheck matrix, frame combinations with logo/grain/dense payloads, M3 domain/Vercel/analytics, M4 backup/restore and hosting-cost review, Dodo provider/test-mode setup and live-payment verification, legal/support launch review, and remaining Step 17 polish. Product/price management (`ADM-REQ-005`), aggregate analytics, and order/refund views remain deferred to their later phases.
>
> **Admin scope:** The owner-only admin console is Step 14, after the public catalog model in Step 12 and launch basics in Step 13. It manages QR Studio's own presets, templates, print-kit definitions, and approved business copy only—not customers' QR payloads or uploaded logos. See `ADMIN-DASHBOARD-PLAN.md`.
>
> **Dodo integration status (2026-12-19):** Local code includes server-created hosted checkout sessions with fixed currency selection and disabled discount codes, strict plan/currency-to-product mapping, Vercel country-based INR/USD defaults with manual override, per-attempt Dodo and database-backed checkout idempotency, signature-verified raw-body webhooks with transactional `webhook-id` deduplication, payment/grant/refund state handling, and a license validation/restore flow. The return page passes Dodo's `payment_id` to the license endpoint, which reconciles delayed webhooks against the succeeded payment and entitlement grants before saving a key; the return redirect itself never grants access. License keys are stored in the browser for restore and hashed in Postgres. Forward migrations hash/remove any legacy plaintext key column, persist checkout request IDs, and make the grant hash index non-unique. Current local checks: 20 test files / 134 tests, `npx tsc --noEmit`, `npm run lint` (0 errors), and `npm run build` pass. The Dodo account, four products, test webhook, credentials, migrations, and test purchases have **not** been configured or exercised.

### Agent progress log

- **Antigravity (Google AI agent) — Steps 0–8 (code):** Built the working foundation and studio: root App Router structure, design tokens/theme, Geist fonts, header/footer shell, placeholder pages, core types, contrast utilities/tests, payload builders + tabbed form + tests, ECC-H QR creation + PNG download, RenderPlan/canvas renderer, module/finder shapes, gradients/color controls, zustand settings store, six-style preset infrastructure, logo uploader with center-logo module clearing (≤25%), ScanCheck (full/50%/25%/blur + contrast) and ScanBadge/download gating, and 4 initial presets. Hit quota mid Steps 7–8; Step 8 still needed verification/tests, and texture work (Step 9) was not started.
- **opencode (this session) — Steps 8–10 completed:** Verified logo + ScanCheck implementation; fixed WSL/Linux native bindings (`@rolldown/binding-linux-x64-gnu`, `lightningcss-linux-x64-gnu` + `.node` file, `@tailwindcss/oxide-linux-x64-gnu`) and set `turbopack.root`; completed Step 9 textures — halftone (`38%–48%` radius), pixel, hatch (3-band diagonal polygon paths), light-area-only seeded grain, halftone/grain sliders, 6 scan-verified presets with darkened palettes, and expanded tests (`tests/textures.test.ts`, `tests/scan.test.ts` full/50%/25%/blur). Updated `DECISIONS.md` and `AGENTS.md`.
  - **Step 10 complete:** `lib/render/plan.ts` now computes framed layouts (outer `card`/`ticket`/`stamp` shapes, ticket notches + dotted divider, stamp perforations, CTA `text` primitive outside the 4-module quiet zone, offset-aware module/finder/logo geometry, width/height layout); `lib/render/canvas.ts` renders non-square plans, width/height gradients, and text; `lib/render/svg.ts` serializes clean vector SVG (background, gradients, rect/circle/path/text/image clip paths; omits raster grain); `lib/url-state.ts` encodes/validates settings query params and omits uploaded logos; `components/studio/frame-picker.tsx` adds frame style/label/label-color controls; `components/studio/create-studio.tsx` adds URL hydration/sync, Copy link, 1024/2048 PNG export via offscreen canvas, SVG download, grain-omission notice, and share/payload draft hydration; `lib/payload.ts` adds `hydrateDraftsFromPayload`; `lib/studio-store.ts` adds `replaceSettings` + `hydrationVersion`. Added `tests/frame.test.ts`, `tests/svg.test.ts`, `tests/url-state.test.ts`, frame decode coverage in `tests/scan.test.ts`, and hydration tests in `tests/payload.test.ts`. Final verification: `npm test` (7 files / 43 tests pass), `npx tsc --noEmit` (pass), `./node_modules/.bin/eslint` (pass), `npm run build` (pass). Still pending: physical phone/print QA and the real-browser clipboard/share smoke test.
  - **Step 11 complete (landing + Lighthouse):** Built `/` with hero specimen, lazy mini studio, real-output style gallery, how-it-works, pricing teaser, and code-drawn footer illustration; committed in `977541e` with `ADMIN-DASHBOARD-PLAN.md`. Lighthouse fixes: hero QR now server-rendered inline SVG via `LandingQrSvg` (`buildRenderPlan()` + `buildSvgMarkup()`); mini workbench and gallery previews are lazy client islands (`next/dynamic` + IntersectionObserver); unused Geist Sans font removed; dark-mode accent contrast raised (`#dc6a3f`), `ScanBadge` pills use fixed accessible colors, and Base UI sliders forward labels to the range input via `getAriaLabel`; ScanCheck now runs jsQR decodes in a Web Worker (`lib/scan-client.ts`, `workers/scan.worker.ts`) with synchronous fallback, using pure `evaluateScanStatus` in `lib/scan-evaluation.ts`. Verification: 43 tests, tsc, ESLint, build pass; Lighthouse mobile `/`: performance 94 / accessibility 100 / best practices 100 / SEO 100; `/create`: 90 / 100 / 100 / 100. Real-browser CDP checks confirm hero SVG, lazy mini studio + gallery canvases, and `SCAN CHECK: PASSED` on both pages. Physical print/phone QA, clipboard/share smoke, and SVG editor/import smoke still pending.
  - **Step 12 implementation (catalog + SEO use cases):** Added seven catalog templates (Restaurant Menu, Google Review Counter Card, UPI Payment Standee, Guest Wi-Fi Table Tent, Company Logo Card, Wedding RSVP Ticket, Creator Link-in-Bio Sticker), with new counter-card/table-tent/sticker frame kinds, real lazy QR previews and use-case filtering on `/gallery`, safe prefilled `/create` links, and seven use-case landing pages with metadata, embedded studio, print advice, and cross-links. Added catalog and print-layout tests. Physical phone/print QA and the earlier clipboard/share and SVG editor/import checks remain pending.
  - **Step 13 code implementation and local verification:** Added configurable site-origin resolution, Open Graph/Twitter metadata, a generated Open Graph image, an SVG favicon, dynamic sitemap and robots routes, draft Privacy and Terms pages, and an optional footer feedback link. Shared-link query payloads and remaining hosting/operator disclosures are stated in the privacy draft. Verified 55 tests, TypeScript, lint (4 warnings), production build, local production routes, and Neon `SELECT 1` connectivity; browser ScanCheck passed and the Copy link control confirmed success. Domain/deployment/analytics decisions, two-phone/two-browser checks, physical phone/print QA, and SVG download/import checks remain outstanding.
  - **Step 14 database foundation:** Added server-only Neon Postgres access in `lib/db.ts` (`pg` pool cached on `globalThis`, `@neon/env` validation against `neon.ts`, and Vercel pool attachment), `neon.ts` branch policy, and `GET /api/health/database` for a no-store connectivity check. This is database infrastructure only; owner authentication, schema/migrations, backups, admin UI, and catalog operations remain to implement.
  - **Step 14 owner admin MVP:** Added Better Auth email/password sessions with owner allowlisting, database rate limiting, and no public sign-up; Neon migrations plus owner provisioning/reset CLI; protected admin layout, overview, searchable catalog table, audit log, and structured catalog editor; schema/catalog/audit services and migrations; renderer-based preview and ScanCheck publish gate; immutable version snapshots, rollback, archive, cache invalidation, and privacy-safe audit records; and public catalog/preset merging into `/gallery`, `/create`, landing, and use-case pages. Docs now cover local setup, provisioning, and launch prerequisites. Verification: 104 tests, TypeScript, lint (0 errors, 4 pre-existing warnings), production build, production auth/session smoke, and isolated-schema full lifecycle smoke all pass. Physical phone/print QA, full browser/mobile walkthrough, backup/restore rehearsal, hosting-cost review, and production credential handoff remain pending.
  - **Step 16 Dodo integration — implementation in progress (2026-12-18):** Added `/api/payments/checkout` with server-owned product IDs, fixed prices/products, generated order correlation, trusted hosted-checkout URL checks, and DB/Dodo idempotency for retries; `/api/payments/webhook` verifies Dodo signatures on the raw request body, claims webhook IDs and applies state updates in one database transaction, handles payment processing/success/failure/cancellation, license-grant lifecycle events, and full refunds (partial refunds do not revoke access). Refund records prevent a delayed success event from restoring an already-refunded order. `/api/payments/license` checks the stored grant and validates the key with Dodo; the return/restore page removes provider query parameters from browser history and only saves a key after server validation. `useLicensePlan()` fails closed and revalidates stored licenses. Pricing is server-rendered, country-inferred from Vercel's request header with manual INR/USD selection, and wrapped around request-time data for Cache Components. Added hashed license-key storage plus forward migrations for legacy-key hashing and checkout request IDs; updated setup/privacy/legal docs. Latest local checks: 20 test files / 134 tests, TypeScript, lint (0 errors), and production build pass. No Dodo products, test credentials, webhook registration, migrations, UPI/card purchases, invalid-signature/replay/refund/restore flows, or live purchase have been exercised. Dodo fees/payout/legal launch details remain open.
  - **QR-first Studio pass + Kit ZIP (2026-12-22):** Compact tabbed Studio inspector with Paint-style color picker; working `buildCheckedExport()` for PNG/JPG/SVG/PDF with reopened/rasterized ScanCheck validation; free preview watermark + center proof mark when scan-safe; connected rounded modules and circuit module shape; all 17 `Frames/` designs recreated as a unified procedural collection wired into `buildRenderPlan()` with a Studio preview gallery. Client-side Kit ZIP/collection packaging implemented: `buildKitAssetPlan()`, `buildKitArchive()` via `fflate`, checked exports for all frames/styles, print sheets, integration examples, docs, and frame palette assets. Verification: 27 test files / 178 tests pass, `npx tsc --noEmit`, lint (0 errors, 4 pre-existing warnings), and production build (Next.js 16.5.0, 31 pages) pass. Still pending: real-browser visual QA, real-phone/print scans, and frame combinations with logo/grain/dense payloads. Docs updated in `QR-STUDIO-REDESIGN.md` §9-10 and `DECISIONS.md`.
  - **Step 16 Dodo audit fixes (2026-12-19):** Added payment/entitlement-grant reconciliation so a delayed webhook does not make a valid return-page key appear invalid; passed `payment_id` from the return URL only to the server license endpoint. Fixed checkout currency-selection drift, rotated idempotency keys per checkout attempt, blocked reuse of non-pending orders, classified invalid Dodo license validation errors separately from retryable failures, preserved stored licenses on retryable responses, handled full-refund status on `payment.succeeded`, removed the incompatible route `runtime` exports for Cache Components, and fixed `/pricing` prerendering with `connection()`. Added product-map tests and migration `0005_dodo_grant_hash_index.sql`. Verification: 20 test files / 134 tests, TypeScript, lint (0 errors), and build pass. Still untested: real Dodo test/live purchases, webhook signature/replay/refund exercises, migrations against Neon, and real-phone/print checks.

---

# PART 2: BUILD STEPS (technical)

## Step 0: Safety setup (30 min)
- [x] `git init` (if needed), commit the clean scaffold, push to GitHub (private repo is fine).
- [ ] Check `node -v` (use a current LTS — verified `v24.16.0`) and `npm run dev` opens the starter page.
- [x] Copy `QR-STUDIO-SPEC.md` and this roadmap into the repo root (also added `QR-STUDIO-RULES.md`).
- [x] Create `AGENTS.md` using the block in section 17 of the spec *(`AGENTS.md` exists with Next.js rules + QR Studio project rules added)*.
- [x] Create empty `DECISIONS.md` and `BACKLOG.md` *(created 2026-12-15)*.
- [ ] Create a branch: `git checkout -b phase-1-foundation` (currently working on `main`).

## Step 1: Install dependencies (15 min)
```bash
npm i qrcode jsqr zustand
npm i -D vitest vite-tsconfig-paths @types/qrcode
npx shadcn@latest add button card tabs slider input label select toggle-group dialog tooltip badge switch textarea
```
> **Installed:** `qrcode`, `jsqr`, `zustand`, `vitest`, `vite-tsconfig-paths`, `@types/qrcode`, `@types/node@^24`, and shadcn UI components (`components/ui/*`).
- [x] Add `"test": "vitest run"` to `package.json` scripts.
- [x] Create `vitest.config.ts` with the `vite-tsconfig-paths` plugin so `@/` imports work in tests *(created as `vitest.config.mts`)*.
- [x] Run `npm run build` once to confirm nothing is broken.
- [ ] Commit: "chore: add deps".

## Step 2: Theme and layout (1-2 hours)
- [x] In `globals.css`, map the design tokens to shadcn variables (`--background` = paper `#F4EFE6`, `--foreground` = ink `#141414`, `--primary` = ink, `--accent` = terracotta `#B5431A`, `--radius` `1rem`–`1.5rem`). Add the dark-mode values + `.bg-halftone` / `.bg-grain` utilities.
- [x] Add Geist (or Inter) with `next/font` in `layout.tsx` *(Geist, Geist Mono, and Inter loaded + QR Studio metadata updated)*.
- [x] Build a minimal nav: logo, links (Create, Gallery, Pricing), black pill button *(implemented in `components/site-header.tsx`)*.
- [x] Build a footer shell (links only; art comes later) *(implemented in `components/site-footer.tsx`)*.
- [x] Create placeholder pages: `/create`, `/gallery`, `/pricing`.
- [ ] Check on your phone. Commit.

## Step 3: Types, presets, utilities (1 hour)
- [x] Create `src/types/index.ts` with the types from spec section 5 *(created at `types/index.ts`)*.
- [x] Create `src/lib/presets.ts` with 2 presets for now (Terracotta Riso, Paper Ink) as plain objects *(created at `lib/presets.ts` with 4 presets: Terracotta Riso, Paper Ink, Himalaya Dusk, Thar Sunset)*.
- [x] Create `src/lib/contrast.ts` (relative luminance and contrast ratio) and its tests *(created at `lib/contrast.ts` + `tests/contrast.test.ts`, 7 tests passing)*.
- [ ] Commit latest Step 1–3 changes.

## Step 4: Payload builders (2 hours)
- [x] Create `src/lib/payload.ts` for url, text, wifi, upi, email, phone, vcard *(created at `lib/payload.ts` + tabbed `components/studio/payload-form.tsx`)*.
- [x] Write Vitest tests, especially Wi-Fi escaping and URL normalization *(created `tests/payload.test.ts`)*.
- [x] `npm test` passes. *(Commit pending.)*

## Step 5: First working QR (3-4 hours) = Milestone M1 part 1
- [x] Create `src/lib/matrix.ts`: `QRCode.create(text, { errorCorrectionLevel: 'H' })`, expose size and `get(row, col)` *(implemented as `createQrCode` in `lib/qr.ts`)*.
- [x] Create `src/lib/render/plan.ts` (builds primitives) and `canvas.ts` (draws them). Start with square modules, one solid color, plain background *(created at `lib/render/plan.ts` and `lib/render/canvas.ts`)*.
- [x] Create `PreviewCanvas.tsx` (client component) *(canvas preview integrated in `components/studio/create-studio.tsx`)*.
- [x] Create a basic `Studio.tsx`: a text input on the left, preview on the right *(implemented as `components/studio/create-studio.tsx` on `app/create/page.tsx`)*.
- [x] Add a "Download PNG" button using `canvas.toBlob` *(implemented via `downloadCanvasAsPng` in `lib/qr.ts`)*.
- [ ] **Test:** scan the downloaded PNG with your phone. Commit and merge the branch. *(Code committed on `main` in `cbe94a3`; phone scan check pending.)*

## Step 6: Colors and shapes (3-4 hours)
- [x] Add dot shapes: square, rounded, dot *(in `lib/render/plan.ts` and `components/studio/style-controls.tsx`)*.
- [x] Add finder shapes: square, rounded, circle *(in `lib/render/plan.ts` and `components/studio/style-controls.tsx`)*.
- [x] Add gradients (2 colors, angle) and color pickers *(in `lib/render/canvas.ts`, `components/studio/style-controls.tsx`, and `components/studio/color-control.tsx`)*.
- [x] Add background color.
- [x] Store all settings in one `StyleSettings` object (zustand store) *(in `lib/studio-store.ts`)*.
- [x] Add 2 to 4 presets as buttons that set the whole object *(4 presets in `lib/presets.ts`)*.
- [ ] Scan-test each combination on your phone. Commit. **M1 reached.** *(Needs phone scan verification.)*

## Step 7: Logo in the middle (3-4 hours)
- [x] Add `LogoUploader.tsx` (accept PNG/JPG/SVG; resize to max 512px in a canvas; keep in memory only) *(created at `components/studio/logo-uploader.tsx`)*.
- [x] In `plan.ts`: compute a centered box up to 25% of the QR width, remove modules under it plus padding, draw a light backing shape, then the logo *(implemented in `lib/render/plan.ts` + image drawing in `lib/render/canvas.ts`)*.
- [x] Add a size slider capped at 25%.
- [ ] Scan-test with 3 different logos. Commit. *(Automated jsQR test with a 20% logo passes; real-phone scan test pending.)*

## Step 8: Scan check (4-5 hours) = your key feature
- [x] Create `src/lib/scan.ts` using `jsqr`: decode at full size, 50% and 25% scale, and with 1px blur *(implemented in `lib/scan.ts`)*.
- [x] Combine with the contrast ratio into `passed / risky / failed` *(implemented in `lib/contrast.ts` + `lib/scan.ts`)*.
- [x] Create `ScanBadge.tsx` (green, amber, red) with short fix tips ("Make dots darker", "Reduce logo size") *(created at `components/studio/scan-badge.tsx`)*.
- [x] Debounce the check by about 300 ms after each change *(in `components/studio/create-studio.tsx`)*.
- [x] Disable the main download button when status is `failed` (keep a secondary "Download anyway").
- [x] Write tests with known-good and low-contrast inputs *(in `tests/scan.test.ts`, `tests/contrast.test.ts`)*.
- [ ] Commit. **M2 part 1 reached.** *(Code complete; real-phone print test + commit pending.)*

## Step 9: Texture styles (6-10 hours)
- [x] Add the `halftone` module shape (dot size varies, minimum about 38% of the cell) *(in `lib/render/plan.ts` with `halftoneStrength` slider)*.
- [x] Add `pixel` shape *(inset crisp squares in `lib/render/plan.ts`)*.
- [x] Add the `hatch` shape only if it still passes the scan check; otherwise record "dropped hatch" in `DECISIONS.md` *(retained: 3-band diagonal path polygons; passes full/50%/25%/blur jsQR tests in `tests/scan.test.ts`)*.
- [x] Add a grain overlay (light areas only) with a strength slider *(grain primitive rendered first in `lib/render/canvas.ts`; slider in `components/studio/style-controls.tsx`)*.
- [x] Create all 6 presets from the spec. Run the scan check on each; adjust colors until each passes *(6 presets in `lib/presets.ts`, palette adjustments logged in `DECISIONS.md`, verified in `tests/scan.test.ts`)*.
- [ ] Test each preset printed on paper and scanned by 2 phones. Commit. **M2 reached.** *(Automated checks pass; print/phone QA + commit pending. Next: Step 10.)*

## Step 10: Frames and share links (3-4 hours)
- [x] Add frames: none, card, ticket, stamp, with an editable label ("Scan me"). *(implemented in `lib/render/plan.ts`, `lib/render/canvas.ts`, `components/studio/frame-picker.tsx`; labels/decoration stay outside the 4-module quiet zone)*
- [x] Sync settings to URL query params so a design can be shared and reloaded. *(implemented in `lib/url-state.ts` + `components/studio/create-studio.tsx` with Copy link, URL hydration, payload draft hydration, and logo omitted from URLs)*
- [x] Add "Download PNG" at 2 sizes, plus SVG for styles with no raster texture. *(1024/2048 selector, offscreen PNG export, vector SVG via `lib/render/svg.ts`; SVG omits raster grain with visible notice)*

## Step 11: Landing page (8-12 hours)
- [x] Hero: big headline "QR codes worth scanning.", halftone graphic made with CSS/SVG, two buttons *(in `components/landing/hero.tsx` + `landing-qr-svg.tsx`)*.
- [x] Mini generator on the page (URL input, 3 style chips, live preview, scan badge) *(lazy-loaded `components/landing/mini-generator-workbench.tsx` via `lazy-mini-workbench.tsx`)*.
- [x] Style gallery using **real outputs from your own studio** *(lazy real-renderer canvases in `components/landing/style-gallery.tsx`)*.
- [x] "How it works" in 3 steps *(`components/landing/how-it-works.tsx`)*.
- [x] Footer with illustration made in code (pixel cloud or line mountains) *(`components/site-footer.tsx`)*.
- [x] Check mobile and dark mode. Run Lighthouse and fix the biggest issues. *(Lighthouse mobile: `/` 94/100/100/100, `/create` 90/100/100/100; worker-offloaded ScanCheck, lazy islands, accessible contrast + slider labels. Physical phone/print QA and clipboard/share smoke remain pending.)*

## Step 12: Design catalog, templates & print kits (4-6 hours)
- [x] Priority Print Kits first: **Restaurant Menu**, **Google Review Counter Card**, **UPI Payment & Guest Wi-Fi Sign**, plus Company logo, Wedding, Link-in-bio.
- [x] `/gallery` design catalog cards with live preview/filter by use case that open `/create` prefilled.
- [x] Print-ready frame/card layouts (counter card, table tent, sticker layout) with safe margins outside the 4-module quiet zone.
- [x] Add one SEO page per use case (for example `/qr-code-for-wifi`, `/qr-code-for-restaurant-menu`) with a short intro and the studio embedded. These are your search traffic pages.

## Step 13: Launch basics (4-6 hours) = Milestone M3
- [ ] Buy `.in` domain (e.g. `qrstudio.in`).
- [ ] Deploy to Vercel (connect the GitHub repo, set the domain).
- [x] Add metadata, generated Open Graph image, favicon, sitemap and robots. *(Uses `NEXT_PUBLIC_SITE_URL` or Vercel's production host; sitemap is empty in production until a host is configured.)*
- [ ] Add simple privacy-friendly analytics (for example Plausible or Vercel Analytics; check current pricing).
- [x] Add Privacy and Terms pages (a template is fine to start; get a proper review before taking real money). *(Drafts disclose shared-link payloads and still need operator/hosting details and legal review.)*
- [x] Add a feedback link (email or a simple form). *(Optional footer mailto link configured by `NEXT_PUBLIC_FEEDBACK_EMAIL`.)*
- [ ] Test everything on 2 phones and 2 browsers.

## Step 14: Owner admin console (estimate after auth/database choice) = Milestone M4
- [ ] Choose a managed database and authentication provider; document migrations, backup/restore, local setup, and hosting cost before implementation. *(Neon Postgres + Better Auth selected; migrations and local setup are documented in `README.md`; backup/restore rehearsal and hosting-cost review remain open.)*
- [x] Add private owner authentication and server-side authorization for every admin read/write. No public admin sign-up and no customer accounts.
- [x] Add an admin dashboard and structured catalog/preset editor for drafts, previews, publish/unpublish, archive, version history, and rollback.
- [x] Preview with `buildRenderPlan()` and the existing renderers; block publishing unless schema validation, contrast >= 4:1, and full/50%/25%/1px-blur ScanCheck pass.
- [x] Store catalog/business configuration only. Never persist or expose customer QR payloads, generated QR images, uploaded logos, Wi-Fi credentials, or per-code scan history.
- [ ] Add append-only audit history, safe public catalog cache invalidation, authorization/validation/publish tests, and database recovery procedures. *(Audit history, cache invalidation, and tests are complete; backup/restore rehearsal remains open.)*
- [x] Keep order/refund management out of this phase; add read-only payment operations only after Step 16 integrates and verifies payment providers.
- [ ] Complete the acceptance criteria in `ADMIN-DASHBOARD-PLAN.md`. Keep provider selection and analytics privacy decisions open until approved. *(Catalog MVP criteria are locally verified; product/price management, aggregate analytics, backup/restore rehearsal, browser/mobile accessibility walkthrough, and physical print/phone QA remain open.)*

## Step 15 (deferred post-launch): AI Style Copilot (4-6 hours)
> Do not start this before Step 16 and the first public launch. The launch has no AI prompts or AI charges.
- [ ] Add client-side logo palette extraction (zero API cost) so uploaded logos suggest contrast-safe colors automatically.
- [ ] Add `/api/ai-style` route using **OpenAI mini model** (`gpt-4o-mini` / configurable): takes a plain-English prompt, returns validated `StyleSettings` JSON + suggested frame CTA label.
- [ ] Validate all AI outputs through `contrast.ts` + `ScanCheck` before applying (never generate raw QR pixels with image AI).
- [ ] Enforce quota via `lib/entitlements.ts` (2 free tries; 40 prompts in Pro Pack; 100 prompts in Business Print Kit).

## Step 16 (in progress): One-time Dodo payments & entitlements (6-10 hours) = Milestone M5
- [x] Pre-payment groundwork: `lib/entitlements.ts`, browser licence storage, watermarked 800px proof, clean-export gating, paid print PDF export, pricing copy, guardrails, and tests.
- [x] Update plan/pricing guardrails for launch: no AI advertising, all templates previewable, watermarked free proof, clean paid files only, and accurate one-time prices. Checkout controls remain disabled until Dodo test configuration is complete.
- [ ] Integrate **Dodo Payments** as the sole Merchant of Record for India and International; no Razorpay or Gumroad. *(Server checkout route and country/manual INR vs USD selection are implemented; Dodo account/product configuration and end-to-end verification remain.)*
- [ ] Create four one-time products in the Dodo dashboard (**Pro-INR ₹199, Pro-USD $12, Kit-INR ₹499, Kit-USD $29**) with tax category, metadata, and auto-issued license keys; store product IDs in server env only.
- [x] Add server-side Dodo routes for checkout, signature-verified webhooks, and license validation/restore. API key, webhook secret, and product IDs are server-only. *(Implementation exists; it has not yet been verified against a configured Dodo account.)*
- [x] Fulfil from verified webhook state only; handle `failed`, `cancelled`, `processing`, full refund/revocation, and idempotent webhook retries. Browser return never grants access. *(Code is implemented; provider webhook delivery/replay/refund tests remain.)*
- [x] Keep `lib/entitlements.ts` as the plan entitlement source. The browser stores a license for restore, and the app revalidates before enabling paid features. *(Local behavior is implemented; cross-device and provider validation remain untested.)*
- [x] Free: watermarked 800px proof PNG. Pro/Kit: clean 2048px PNG, clean vector SVG (with notice if grain is omitted), print PDF, no watermark, full catalog; Kit adds print kits. *(Existing entitlement gates retained and launch pricing updated.)*
- [ ] Test in Dodo test mode: India UPI/card + international card, invalid webhook signature, duplicate/replayed webhook, refund revoking the license, and license activation/restore. Then make one real low-value live purchase yourself and check the refund process.
- [ ] Document Dodo fees, FX, payout threshold/schedule (USD/GBP/EUR wallets to the owner's Indian bank), ~48-hour Indian card/UPI settlement, support contact, and refund/Privacy terms naming Dodo as Merchant of Record before enabling live payments.
- [ ] Make sure already-downloaded codes keep working forever.

## Step 17: Frontend redesign & polish (8-12 hours) = Milestone M6
> Redesign the full frontend to match the desired visual quality. All changes must preserve ScanCheck-verified presets and render plan architecture.
>
> **Current progress (2026-12-22):** Qora tokens/fonts/brand, shared header/footer, landing sections, Studio rebuild, pricing/gallery surfaces, checked export flow, watermarks, and the 17-frame collection are implemented. Remaining: final page polish, legal modal, Lighthouse/accessibility pass, and manual browser/phone/print QA.
- [x] Redefine design tokens in `globals.css` (Qora cool-white glass system; Bricolage Grotesque + Inter)
- [x] Redesign landing page (`/`): hero, mini-generator, style gallery, how-it-works, footer illustration
- [x] Redesign studio (`/create`): compact tabs, payload form, style controls, logo uploader, unified frame gallery, preview canvas, scan badge, export dialog
- [x] Redesign gallery (`/gallery`): catalog cards, filtering, previews
- [x] Redesign pricing (`/pricing`): tier cards, feature comparison
- [ ] Redesign use-case SEO pages (`/qr-code-for-*`): layout, embedded studio, print advice — inherited shell present; final polish pending
- [ ] Redesign admin console (`/admin/*`): dashboard, catalog editor, audit log — functional; visual polish pending
- [ ] Ensure dark mode, responsive, `prefers-reduced-motion` work across all pages
- [ ] Run Lighthouse on all pages: Performance 90+, Accessibility 95+
- [x] **Critical:** Re-run full ScanCheck on presets + catalog templates + 17 frame designs after redesign
- [ ] Physical phone/print QA on redesigned pages
- [x] Update `DECISIONS.md` with design token changes and QR-first frame/export rationale

---

# PART 3: BUSINESS PLAN

## Who pays and why
| Customer | Pain | What they'll pay for |
|---|---|---|
| Small business owner | Plain QR looks cheap on printed material | Branded QR with logo, print-ready file |
| Freelancer/creator | Wants a nice QR for cards and bios | HD/SVG without watermark |
| Wedding/event host | Wants QR that matches the theme | Themed styles and frames |

## Launch pricing (confirmed 2026-12-18)
- Free: full preview, ScanCheck, and watermarked 800px proof PNG.
- Pro Pack: ₹199 India / $12 international one-time for clean 2048px PNG, SVG, and print PDF.
- Business Print Kit: ₹499 India / $29 international one-time for Pro + print layouts/kits.
- Test price points later with different visitors; do not add a subscription for v1.

## Costs to expect (check current prices)
- Domain: around one to two thousand rupees a year.
- Hosting on Vercel's free tier at first.
- Dodo Payments fees, FX conversion, and payout charges on each sale.
- Possible accountant for tax and invoicing of foreign income. Check Indian rules for export of services and GST registration before you scale; get professional advice.

## Marketing plan (social media first, then search)
**Weeks 1-6 (while building): build in public**
- [ ] Post on X and LinkedIn 3 times a week: screenshots of styles, a "this QR failed scanning, here's how I fixed it" story, short screen recordings.
- [ ] Keep a running thread: "Building a QR generator that scan-tests every code."
- [ ] Join communities where you can share progress (Reddit side-project subs, Indie Hackers, relevant Discords). Read each community's self-promotion rules first.

**Weeks 6-8: launch**
- [ ] Post a launch thread with a before-and-after of ugly vs styled QR.
- [ ] Share on Product Hunt, Hacker News (Show HN), Reddit, LinkedIn and X on different days.
- [ ] Offer the first 20 users a free Pro pack in exchange for honest feedback and a testimonial.

**Ongoing**
- [ ] Publish one SEO use-case page every week (QR for Wi-Fi, menu, business card, Instagram, wedding invite, Google review).
- [ ] Post short videos: "I scanned this fancy QR 10 times, it failed 3. Here's why."
- [ ] Direct outreach: DM 20 local businesses with a free branded QR made for them, then offer the Pro pack.

## Numbers to track weekly
Visitors, QR codes created, downloads, scan-check pass rate, Pro purchases, conversion (purchases divided by visitors), top traffic source, feedback themes.

---

# PART 4: DECISION GATES

| When | Check | If yes | If no |
|---|---|---|---|
| End of week 4 | Do your styles look clearly better than basic generators and still scan? | Continue | Simplify to 3 great presets |
| Week 8 (after launch) | At least 100 visitors from your posts and 30 downloads? | Keep marketing | Change the hook, post more, ask 10 users why they left |
| Week 12 | At least a few paying users? | Add packs/brand kits, scale SEO | Pivot to a niche (for example restaurant menu QR kits) or pause |

**Be realistic:** a QR tool in a crowded market may earn little at first, possibly nothing. The projects that work usually have one clear niche, steady content and many small improvements based on user feedback. Even if it doesn't earn much, a polished, shipped, scan-verified product is a strong portfolio piece for a developer.

---

# PART 5: WEEK-BY-WEEK SCHEDULE

| Week | Do |
|---|---|
| 1 | Steps 0-5 (setup, theme, payloads, first working QR) |
| 2 | Steps 6-7 (colors, shapes, logo) |
| 3 | Step 8 (scan check) |
| 4 | Step 9 (textures and presets); decision gate 1 |
| 5 | Steps 10-11 (frames, share links, landing page) |
| 6 | Steps 12-13 (templates, SEO pages, deploy); soft launch to friends |
| 7-8 | Step 14 owner-admin console; validate catalog operations and re-estimate AI/payment dates |
| After admin | Step 16 pre-payment gating + Dodo payments (no AI at launch); do not take live payments before legal and refund readiness |
| After M5 | Step 17: Full frontend redesign & polish; re-verify all ScanCheck presets |
| 12 weeks after public launch | Weekly SEO page, content, feedback fixes; run the validation decision gate; reconsider AI only after launch |

---

# RULES TO KEEP YOU ON TRACK
1. One phase at a time. New ideas go into `BACKLOG.md`, not into the current step.
2. Never ship a preset that fails the scan check.
3. Test on real phones at the end of every step.
4. Commit at the end of every step, and write a line in `DECISIONS.md` for every change of direction.
5. Don't take payments until Terms, Privacy and refund handling are in place.
