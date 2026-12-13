# QR Studio: build + business roadmap

Tick each box as you finish it. Do the steps in order. Don't start a step until the one before it works.

Assumed pace: about 10-15 hours a week (student schedule). Timelines below are my estimates, so adjust them to your real pace.

---

# PART 1: THE PLAN (think first)

**Goal:** a website where anyone makes a textured, multi-color QR with a logo, sees a scan check, and downloads it. Free to try, paid for HD/SVG/print files.

**Business logic in one paragraph:** QR generation itself is free everywhere, so you don't sell QR codes. You sell *better looking, verified-to-scan, print-ready* QR codes. Traffic comes from search (people looking for "QR code for Wi-Fi / menu / business card") and social posts showing beautiful before-and-after codes. A small percentage of visitors pay a small one-time fee.

**Milestones**
| Milestone | Target | Done when |
|---|---|---|
| M1: Working studio | End of week 2 | Type a link, style it, download PNG |
| M2: Differentiated | End of week 4 | Logo + scan check + 3 texture presets work |
| M3: Launchable | End of week 6 | Landing page live on your domain, 6 presets, templates |
| M4: Monetized | End of week 8 | Pro purchase works end to end |
| M5: Validated | Week 12 | Decision gate (see Part 4) |

---

# PART 2: BUILD STEPS (technical)

## Step 0: Safety setup (30 min)
- [ ] `git init` (if needed), commit the clean scaffold, push to GitHub (private repo is fine).
- [ ] Check `node -v` (use a current LTS) and `npm run dev` opens the starter page.
- [ ] Copy `QR-STUDIO-SPEC.md` and this roadmap into the repo root.
- [ ] Create `AGENTS.md` using the block in section 17 of the spec.
- [ ] Create empty `DECISIONS.md` and `BACKLOG.md`.
- [ ] Create a branch: `git checkout -b phase-1-foundation`.

## Step 1: Install dependencies (15 min)
```bash
npm i qrcode jsqr zustand
npm i -D vitest vite-tsconfig-paths @types/qrcode
npx shadcn@latest add button card tabs slider input label select toggle-group dialog tooltip badge switch textarea
```
- [ ] Add `"test": "vitest run"` to `package.json` scripts.
- [ ] Create `vitest.config.ts` with the `vite-tsconfig-paths` plugin so `@/` imports work in tests.
- [ ] Run `npm run build` once to confirm nothing is broken.
- [ ] Commit: "chore: add deps".

## Step 2: Theme and layout (1-2 hours)
- [ ] In `globals.css`, map the design tokens to shadcn variables (`--background` = paper `#F4EFE6`, `--foreground` = ink `#141414`, `--primary` = ink, `--accent` = terracotta `#B5431A`, `--radius` about `1.5rem`). Add the dark-mode values.
- [ ] Add Geist (or Inter) with `next/font` in `layout.tsx`.
- [ ] Build a minimal nav: logo, links (Create, Gallery, Pricing), black pill button.
- [ ] Build a footer shell (links only; art comes later).
- [ ] Create placeholder pages: `/create`, `/gallery`, `/pricing`.
- [ ] Check on your phone. Commit.

## Step 3: Types, presets, utilities (1 hour)
- [ ] Create `src/types/index.ts` with the types from spec section 5.
- [ ] Create `src/lib/presets.ts` with 2 presets for now (Terracotta Riso, Paper Ink) as plain objects.
- [ ] Create `src/lib/contrast.ts` (relative luminance and contrast ratio) and its tests.
- [ ] Commit.

## Step 4: Payload builders (2 hours)
- [ ] Create `src/lib/payload.ts` for url, text, wifi, upi, email, phone, vcard.
- [ ] Write Vitest tests, especially Wi-Fi escaping and URL normalization.
- [ ] `npm test` passes. Commit.

## Step 5: First working QR (3-4 hours) = Milestone M1 part 1
- [ ] Create `src/lib/matrix.ts`: `QRCode.create(text, { errorCorrectionLevel: 'H' })`, expose size and `get(row, col)`.
- [ ] Create `src/lib/render/plan.ts` (builds primitives) and `canvas.ts` (draws them). Start with square modules, one solid color, plain background.
- [ ] Create `PreviewCanvas.tsx` (client component).
- [ ] Create a basic `Studio.tsx`: a text input on the left, preview on the right.
- [ ] Add a "Download PNG" button using `canvas.toBlob`.
- [ ] **Test:** scan the downloaded PNG with your phone. Commit and merge the branch.

## Step 6: Colors and shapes (3-4 hours)
- [ ] Add dot shapes: square, rounded, dot.
- [ ] Add finder shapes: square, rounded, circle.
- [ ] Add gradients (2 colors, angle) and color pickers.
- [ ] Add background color.
- [ ] Store all settings in one `StyleSettings` object (zustand store).
- [ ] Add 2 to 4 presets as buttons that set the whole object.
- [ ] Scan-test each combination on your phone. Commit. **M1 reached.**

## Step 7: Logo in the middle (3-4 hours)
- [ ] Add `LogoUploader.tsx` (accept PNG/JPG/SVG; resize to max 512px in a canvas; keep in memory only).
- [ ] In `plan.ts`: compute a centered box up to 25% of the QR width, remove modules under it plus padding, draw a light backing shape, then the logo.
- [ ] Add a size slider capped at 25%.
- [ ] Scan-test with 3 different logos. Commit.

## Step 8: Scan check (4-5 hours) = your key feature
- [ ] Create `src/lib/scan.ts` using `jsqr`: decode at full size, 50% and 25% scale, and with 1px blur.
- [ ] Combine with the contrast ratio into `passed / risky / failed`.
- [ ] Create `ScanBadge.tsx` (green, amber, red) with short fix tips ("Make dots darker", "Reduce logo size").
- [ ] Debounce the check by about 300 ms after each change.
- [ ] Disable the main download button when status is `failed` (keep a secondary "Download anyway").
- [ ] Write tests with known-good and low-contrast inputs.
- [ ] Commit. **M2 part 1 reached.**

## Step 9: Texture styles (6-10 hours)
- [ ] Add the `halftone` module shape (dot size varies, minimum about 38% of the cell).
- [ ] Add `pixel` shape.
- [ ] Add the `hatch` shape only if it still passes the scan check; otherwise record "dropped hatch" in `DECISIONS.md`.
- [ ] Add a grain overlay (light areas only) with a strength slider.
- [ ] Create all 6 presets from the spec. Run the scan check on each; adjust colors until each passes.
- [ ] Test each preset printed on paper and scanned by 2 phones. Commit. **M2 reached.**

## Step 10: Frames and share links (3-4 hours)
- [ ] Add frames: none, card, ticket, stamp, with an editable label ("Scan me").
- [ ] Sync settings to URL query params so a design can be shared and reloaded.
- [ ] Add "Download PNG" at 2 sizes, plus SVG for styles with no raster texture.

## Step 11: Landing page (8-12 hours)
- [ ] Hero: big headline "QR codes worth scanning.", halftone graphic made with CSS/SVG, two buttons.
- [ ] Mini generator on the page (URL input, 3 style chips, live preview, scan badge).
- [ ] Style gallery using **real outputs from your own studio**.
- [ ] "How it works" in 3 steps.
- [ ] Footer with illustration made in code (pixel cloud or line mountains).
- [ ] Check mobile and dark mode. Run Lighthouse and fix the biggest issues.

## Step 12: Templates and gallery (4-6 hours)
- [ ] Templates: Company logo, Restaurant menu, Wedding, Link-in-bio, Payment, Google review.
- [ ] `/gallery` cards that open `/create` prefilled.
- [ ] Add one SEO page per use case (for example `/qr-code-for-wifi`, `/qr-code-for-restaurant-menu`) with a short intro and the studio embedded. These are your search traffic pages.

## Step 13: Launch basics (4-6 hours) = Milestone M3
- [ ] Buy a domain.
- [ ] Deploy to Vercel (connect the GitHub repo, set the domain).
- [ ] Add metadata, Open Graph image, favicon, sitemap and robots.
- [ ] Add simple privacy-friendly analytics (for example Plausible or Vercel Analytics; check current pricing).
- [ ] Add Privacy and Terms pages (a template is fine to start; get a proper review before taking real money).
- [ ] Add a feedback link (email or a simple form).
- [ ] Test everything on 2 phones and 2 browsers.

## Step 14: Payments (6-10 hours) = Milestone M4
- [ ] Choose a provider. Compare Gumroad, Lemon Squeezy, Razorpay international and PayPal for **sellers in India**. Check current availability, fees, payout options and tax handling before deciding.
- [ ] Create one product: "Pro pack" (about $3-5 one-time, to be tested).
- [ ] Create `src/lib/entitlements.ts` as the only place that decides Free vs Pro.
- [ ] After purchase, deliver a license key. Add a small API route to verify it, and store the "pro" flag in the browser.
- [ ] Free: 800px PNG with a small mark. Pro: 2048px PNG, SVG, print PDF, no mark, premium textures.
- [ ] Do a real test purchase yourself. Check the refund process.
- [ ] Make sure already-downloaded codes keep working forever.

---

# PART 3: BUSINESS PLAN

## Who pays and why
| Customer | Pain | What they'll pay for |
|---|---|---|
| Small business owner | Plain QR looks cheap on printed material | Branded QR with logo, print-ready file |
| Freelancer/creator | Wants a nice QR for cards and bios | HD/SVG without watermark |
| Wedding/event host | Wants QR that matches the theme | Themed styles and frames |

## Pricing to test (guesses, not facts)
- Free: basic export with a small mark.
- Pro pack: $3-5 one-time.
- Later: style packs ($2-4 each) or a "Brand Kit" ($9-15) with logo-in-center, matching colors and 3 frame variations.
- Test two price points with different visitors and compare.

## Costs to expect (check current prices)
- Domain: around one to two thousand rupees a year.
- Hosting on Vercel's free tier at first.
- Payment provider fees on each sale.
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
| 7 | Fix feedback; start posting seriously; Step 14 start |
| 8 | Finish payments; public launch |
| 9-12 | Weekly SEO page, content, feedback fixes; decision gate at week 12 |

---

# RULES TO KEEP YOU ON TRACK
1. One phase at a time. New ideas go into `BACKLOG.md`, not into the current step.
2. Never ship a preset that fails the scan check.
3. Test on real phones at the end of every step.
4. Commit at the end of every step, and write a line in `DECISIONS.md` for every change of direction.
5. Don't take payments until Terms, Privacy and refund handling are in place.
