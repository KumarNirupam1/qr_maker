# QR Studio — Launch Plan

**Status:** In progress — QR-first Studio/frame polish implemented; launch blockers remain  
**Last updated:** 2026-12-22  
**Target:** Paid-ready private beta → public launch  
**Estimated effort:** 10–14 focused working days, or 2–3 weeks part-time

---

## 1. Launch goal

Launch QR Studio as a polished **paid MVP**, not a fully featured product.

The promise should be narrow and credible:

> Designer QR codes with textures, frames, and logos. Browser scan-checked. Pay once, download clean files forever.

Do not add AI, customer accounts, dynamic QR tracking, subscriptions, bulk export, or advanced analytics before launch unless they directly block payments or customer trust.

---

## 2. Current position

### Already built

- Browser-only QR studio with payload types, presets, textures, 17 unified illustrated frames, logos, ScanCheck, and checked PNG/JPG/SVG/PDF exports.
- Free watermarked 800px proof and paid clean-export gating.
- Qora public shell, landing page, gallery, seven SEO use-case pages, pricing, and owner admin console.
- Dodo checkout, webhook, licence restore, refund revocation, and delayed-webhook reconciliation.
- Draft Privacy and Terms pages, setup documentation, and launch documentation.
- Local verification: 25 test files / 172 tests, TypeScript, lint (0 errors, 4 pre-existing warnings), and production build (31 pages) pass.

### Not ready for advertising yet

- No real Dodo test-mode purchase completed.
- No real phone and print ScanCheck matrix completed.
- No production domain, Vercel deployment, analytics, backup restore rehearsal, or live support workflow.
- Qora shell and QR-first Studio pass are in place, but final page polish, legal modal, and full browser/mobile QA remain.
- Kit ZIP/collection packaging is implemented client-side; manual real-browser/mobile visual QA and real-phone/print QA remain.
- Legal, refund, and support pages are drafts and not launch-approved.
- No live-payment smoke test, soft launch, or launch assets.

### Recommended strategy

1. Get a real HTTPS staging environment and payment testing working first.
2. Run real-device scan and print QA before visual polish.
3. Reskin only the customer-facing surfaces; do not rebuild the architecture.
4. Soft-launch to a small group before public advertising.
5. Turn on live payments only after legal, support, and refund processes are ready.

---

## 3. Phase overview

| Phase | Focus | Estimate | Exit gate |
|---|---|---|---|
| 0 | Lock launch scope | 0.5 day | Written scope and Kit go/no-go |
| 1 | Domain, staging, database, production plumbing | 1 day | Staging HTTPS site, DB, admin login, reachable webhook |
| 2 | Functional QA and real-world scan/print testing | 2–3 days | Zero P0/P1 issues; print/phone QA signed off |
| 3 | Dodo test mode and live-payment verification | 2 days | One real live purchase and refund verified |
| 4 | Frontend taste and conversion polish | 3–5 days | New users complete core flow without help |
| 5 | Legal, support, analytics, operations | 1–2 days | Publishable policies, support process, monitoring |
| 6 | Soft launch and feedback | 2–3 days | A few paid/willing users; top issues fixed |
| 7 | Advertising-ready public launch | 1 day prep + ongoing | Go/no-go checklist complete |

---

## Phase 0 — Lock the launch scope

- [ ] Finalize launch offer:
  - [ ] Free: full studio, ScanCheck, watermarked 800px proof PNG.
  - [ ] Pro Pack: ₹199 / $12 — clean 2048px PNG, SVG, PDF, no watermark.
  - [ ] Business Print Kit: ₹499 / $29 — Pro plus print-kit layouts.
- [ ] Decide Business Print Kit go/no-go.
  - [ ] Sell Kit at launch only if print-kit outputs are visibly different and physically test-printed.
  - [ ] Otherwise launch with Pro only or mark Kit as “coming soon.”
- [ ] Lock positioning:
  - [ ] Lead with “QR codes worth scanning” and “scan-checked, print-ready designs.”
  - [ ] Do not advertise AI, dynamic QR tracking, accounts, or unlimited guarantees.
- [ ] Choose primary launch audience:
  - [ ] India first: small businesses and creators.
  - [ ] Keep USD pricing for international visitors, but focus initial marketing on India.
- [ ] Define launch-ready:
  - [ ] A stranger can land, create a code, pass ScanCheck, buy a plan, download clean files, restore their licence, and request a refund without manual help.
- [ ] Freeze new feature work until payment and trust flows are verified.

**Exit gate:** One-page scope is locked. No new features unless they block payment or trust.

---

## Phase 1 — Domain, staging, database, and production plumbing

Do this before final frontend work because Dodo webhooks need a public HTTPS URL.

### Domain

- [ ] Buy the real brand domain, for example `qrstudio.in` if available.
- [ ] Secure matching social handles.
- [ ] Set up `support@` on the domain.
- [ ] Decide canonical URL: apex or `www`, with the other redirecting.

### Staging and production

- [ ] Push the repository to GitHub.
- [ ] Import the project into Vercel.
- [ ] Create separate staging/preview and production environments.
- [ ] Ensure the staging webhook endpoint is publicly reachable over HTTPS.
  - [ ] Disable Vercel deployment protection for the webhook path, or use a temporary tunnel for local testing.
- [ ] Set environment variables:
  - [ ] `NEXT_PUBLIC_SITE_URL`
  - [ ] `DATABASE_URL`
  - [ ] `BETTER_AUTH_SECRET`
  - [ ] `BETTER_AUTH_URL`
  - [ ] `ADMIN_EMAIL`
  - [ ] `NEXT_PUBLIC_FEEDBACK_EMAIL`
  - [ ] All Dodo variables later in test mode.

### Database

- [ ] Create a separate Neon branch or database for production.
- [ ] Apply migrations `0002` through `0005`.
  - [ ] `npm run db:migrate`
- [ ] Verify `/api/health/database`.
- [ ] Provision the admin account.
  - [ ] `npm run admin:provision`
- [ ] Rehearse a Neon backup/restore once and record the steps.

### Metadata and deployment checks

- [ ] Set `metadataBase` so Open Graph and Twitter previews use the real domain.
- [ ] Verify canonical URLs, `sitemap.xml`, `robots.txt`, and share images.
- [ ] Resolve or explicitly accept the PostgreSQL SSL warning.
- [ ] Verify production build passes after environment setup.

**Exit gate:** Staging site is live on HTTPS, database health passes, admin login works, and Dodo can reach the webhook endpoint.

---

## Phase 2 — Functional QA and real-world scan/print testing

Automated tests passing does not replace this phase.

### Device matrix

- [ ] iPhone Safari
- [ ] Android Chrome
- [ ] Desktop Chrome
- [ ] Desktop Edge or Firefox
- [ ] One slow mobile network if possible

### Studio and export QA

- [ ] Test every payload type: URL, text, Wi-Fi, UPI, email, phone, vCard.
- [ ] Test all six presets.
- [ ] Test every module/finder shape and texture.
- [ ] Test classic layouts and all 17 illustrated frames.
- [ ] Test logo sizes near the 25% limit.
- [ ] Test frame + logo + grain combinations and dense payloads.
- [ ] Test long URLs and long text.
- [ ] Test dark and light interface states.
- [ ] Compare watermarked free proof against clean paid exports.
- [ ] Verify PNG at 1024 and 2048 opens cleanly.
- [ ] Verify SVG opens in Figma, Illustrator, or Inkscape.
- [ ] Confirm grain/omission notice is accurate for SVG.
- [ ] Verify PDF prints at 300 DPI with correct margins and no clipping.
- [ ] Print codes and scan with at least two phones in indoor and outdoor light.
- [ ] Confirm ScanCheck results match real printed behaviour.

### Customer-flow QA

- [ ] Landing → mini generator → studio.
- [ ] Gallery/template → prefilled studio.
- [ ] Use-case page → studio.
- [ ] Change styles and confirm ScanCheck updates.
- [ ] Share link restores settings and does not leak the logo.
- [ ] Free proof download shows watermark.
- [ ] Pricing → currency switch → Dodo checkout.
- [ ] Return page saves the licence.
- [ ] Reload/restart browser; licence remains recognized.
- [ ] Remove licence; paid exports are disabled.
- [ ] Restore on a second browser using the key.
- [ ] Invalid key shows a clear error.
- [ ] Mobile layout works on every main page.

### Issue severity

- **P0:** Purchase fails, valid licence not restored, paid file leaks to free users, crash, refund fails.
- **P1:** ScanCheck mismatch, broken mobile checkout, broken PDF/SVG, wrong pricing, missing legal/support.
- **P2:** Copy, spacing, visual polish.
- **P3:** Nice-to-have ideas.

- [ ] Fix all P0 issues.
- [ ] Fix all P1 issues.
- [ ] Record P2/P3 items in `BACKLOG.md`.

**Exit gate:** Zero P0/P1 issues and print/phone QA signed off.

---

## Phase 3 — Dodo test mode and live-payment verification

### Products

- [ ] Create Dodo test products:
  - [ ] Pro-INR: ₹199
  - [ ] Pro-USD: $12
  - [ ] Kit-INR: ₹499
  - [ ] Kit-USD: $29
- [ ] Use one-time products with the correct tax category.
- [ ] Enable auto-issued license keys.
- [ ] Confirm all four product IDs are distinct.

### Test configuration

- [ ] Set Dodo test API key.
- [ ] Set Dodo test webhook secret.
- [ ] Set `DODO_PAYMENTS_ENVIRONMENT=test_mode`.
- [ ] Register webhook events:
  - [ ] `payment.processing`
  - [ ] `payment.succeeded`
  - [ ] `payment.failed`
  - [ ] `payment.cancelled`
  - [ ] `refund.succeeded`
  - [ ] `entitlement_grant.created`
  - [ ] `entitlement_grant.delivered`
  - [ ] `entitlement_grant.failed`
  - [ ] `entitlement_grant.revoked`

### Payment test matrix

- [ ] Pro India checkout.
- [ ] Pro International checkout.
- [ ] Kit India checkout.
- [ ] Kit International checkout.
- [ ] Successful payment → webhook → return page.
- [ ] Return before webhook arrives; confirm polling/reconciliation recovers.
- [ ] Failed checkout.
- [ ] Cancelled checkout.
- [ ] Retry after failed or cancelled checkout.
- [ ] Invalid webhook signature.
- [ ] Duplicate/replayed webhook.
- [ ] Full refund refunds order and revokes licence.
- [ ] Partial refund behaviour confirmed and documented.
- [ ] Restore licence in second browser.
- [ ] Restore invalid or revoked key.
- [ ] Double-click and browser-back checkout edge cases.

### Failure-mode testing

- [ ] Dodo API unavailable.
- [ ] Database unavailable.
- [ ] Webhook returns 500 and Dodo retries.
- [ ] Licence validation endpoint unavailable.

### Live-mode verification

- [ ] Publish legal/support pages before enabling live mode.
- [ ] Add live Dodo keys and live webhook URL.
- [ ] Make one low-value live purchase.
- [ ] Verify receipt, licence delivery, download, and restore.
- [ ] Issue one live refund and verify access is revoked.
- [ ] Review Dodo fees, FX, payout schedule, and settlement timing.

**Exit gate:** At least one successful live purchase and refund completed; all test cases pass or have accepted workarounds.

---

## Phase 4 — Frontend taste and conversion polish

Do not rebuild the app from scratch. Keep the architecture and renderers; reskin and simplify customer-facing surfaces.

### Set visual direction first

- [ ] Collect 3–5 reference sites or screenshots.
- [ ] Write 3–5 taste words, for example: editorial, warm paper, precise, playful, premium.
- [ ] Define typography, colors, spacing, radius, buttons, motion, and illustration rules.
- [ ] Build the landing hero or a single style tile first.
- [ ] Approve the style tile before propagating it.

Current direction: Qora purple glass system, Bricolage Grotesque + Inter, clean white canvas, and a QR-first Studio. Improve execution rather than changing styles repeatedly.

### Priority order

1. **Landing page**
   - [ ] Clear promise above the fold.
   - [ ] Live demo or strong before/after visual.
   - [ ] Real QR outputs, not abstract illustrations.
   - [ ] Explain ScanCheck in one sentence.
   - [ ] Show pricing and trust points.
   - [ ] Repeat primary CTA at key scroll points.
   - [ ] Mobile-first layout.

2. **Studio `/create`**
   - [ ] Preset-first experience; advanced controls behind progressive disclosure.
   - [ ] Clear ScanCheck status and fix guidance.
   - [ ] Obvious free-vs-paid export explanation.
   - [ ] Logo privacy note: “processed in your browser.”
   - [ ] Stronger mobile layout with preview always reachable.
   - [ ] Loading, empty, and error states.
   - [ ] Share-link feedback and copy confirmation.

3. **Pricing**
   - [ ] Three-column comparison with Pro recommended.
   - [ ] Clear “one-time, no subscription” language.
   - [ ] Explain what each plan includes and what is free.
   - [ ] Prominent restore-purchase link.
   - [ ] Dodo secure-checkout trust line.
   - [ ] Refund policy link.
   - [ ] FAQ covering refunds, restore, print quality, watermark, and currencies.

4. **Checkout return and licence restore**
   - [ ] Clear pending, success, invalid, and error states.
   - [ ] Explain how to restore on another browser.
   - [ ] Do not expose raw provider internals.

5. **Gallery and use-case pages**
   - [ ] Ensure previews are real outputs.
   - [ ] Make cards feel like sellable print products.
   - [ ] Keep SEO pages genuinely useful; avoid thin duplicate pages.

6. **Footer and trust**
   - [ ] Support email, Privacy, Terms, Refund Policy, Dodo disclosure.
   - [ ] Consistent brand name, domain, and contact details.

### Product cut

- [ ] Ship fewer things better.
- [ ] Six polished presets are enough initially.
- [ ] Three strongest print-kit use cases are enough initially.
- [ ] One primary CTA is better than competing buttons.
- [ ] No complex onboarding tour, account system, or AI teaser.

**Exit gate:** Five new users can complete QR creation and understand free vs paid without help; Lighthouse mobile is solid; zero broken mobile layouts.

---

## Phase 5 — Legal, support, analytics, and operations

### Legal pages

- [ ] Publish Privacy Policy.
- [ ] Publish Terms of Service.
- [ ] Publish Refund/Cancellation Policy.
- [ ] Publish Contact/Support page.
- [ ] Name Dodo Payments as Merchant of Record.
- [ ] Explain payment and tax handling through Dodo.
- [ ] Disclose stored data:
  - [ ] Order and licence records.
  - [ ] Hashed licence keys, not plaintext keys.
  - [ ] Browser-only QR payloads, logos, Wi-Fi credentials, and generated images.
- [ ] Include operator identity, support contact, grievance/contact details, and jurisdiction.
- [ ] Get professional review for Indian consumer/e-commerce and tax requirements before scaling paid ads.

### Support workflow

- [ ] Monitor `support@yourdomain`.
- [ ] Create reply templates for:
  - [ ] Payment succeeded but key missing.
  - [ ] Refund request.
  - [ ] Restore help.
  - [ ] Scan problem.
  - [ ] Print quality issue.
- [ ] Define refund process and expected response time.
- [ ] Confirm Dodo receipt emails and support links.

### Analytics

- [ ] Choose privacy-friendly analytics, e.g. Vercel Analytics or Plausible.
- [ ] Track aggregate events only:
  - [ ] Page views.
  - [ ] QR created.
  - [ ] ScanCheck passed/risky/failed.
  - [ ] Proof download clicked.
  - [ ] Pricing viewed.
  - [ ] Checkout started.
  - [ ] Purchase completed.
  - [ ] Licence restored.
  - [ ] Refund requested.
- [ ] Never send QR payloads, logos, Wi-Fi credentials, or scan history.

### Monitoring

- [ ] Uptime check for landing, pricing, and API health.
- [ ] Alert on webhook processing errors and checkout 5xx responses.
- [ ] Check Vercel logs and Neon usage weekly.
- [ ] Confirm database backup/restore works.

**Exit gate:** A real customer with a payment problem can contact you and get a documented resolution; purchase conversion and drop-off are visible.

---

## Phase 6 — Soft launch and feedback

Do not advertise broadly yet.

- [ ] Invite 15–30 people: local business owners, designers/creators, friends who print QR codes.
- [ ] Offer a free Pro licence or discount for honest feedback.
- [ ] Ask:
  - [ ] What did you think this product was?
  - [ ] Where did you get stuck?
  - [ ] Did the printed QR scan?
  - [ ] Would you pay ₹199/$12? Why or why not?
- [ ] Watch for checkout failures, support emails, scan complaints, and pricing confusion.
- [ ] Fix the top three repeated issues only.

**Exit gate:** At least a few paid or willing-to-pay users, no unresolved P0/P1 issues, and usable testimonials/screenshots.

---

## Phase 7 — Advertising-ready public launch

Only start public promotion when all of these are true:

- [ ] Production domain is live on HTTPS.
- [ ] Dodo live purchase and refund have been tested.
- [ ] Licence restore works in a second browser.
- [ ] Free proof vs paid exports is unambiguous.
- [ ] Print/phone QA passed on at least two devices.
- [ ] Privacy, Terms, Refund, and Contact pages are published and reviewed.
- [ ] Support email is monitored.
- [ ] Analytics and error monitoring are active.
- [ ] Database backup/restore has been rehearsed.
- [ ] No known P0/P1 bugs.
- [ ] Landing, pricing, studio, and checkout work on mobile.
- [ ] Commercial claims are honest and do not promise guaranteed scans or AI.

### Launch assets

- [ ] 5–10 screenshots of real QR designs and the studio.
- [ ] 20–30 second screen recording: create → ScanCheck → download → buy.
- [ ] Before/after comparison: basic QR vs styled QR.
- [ ] Demo for Restaurant Menu, UPI/Wi-Fi, Review Card.
- [ ] Clear pricing graphic.
- [ ] FAQ and refund explanation.
- [ ] Product Hunt/Reddit/X/LinkedIn launch copy.
- [ ] Support/refund canned replies.

### Launch order

- [ ] Soft launch to your network.
- [ ] Fix immediate blockers.
- [ ] Public launch on Product Hunt, X, LinkedIn, and relevant communities.
- [ ] Publish one useful use-case/SEO page per week.
- [ ] Track visitors, QR creations, downloads, checkout starts, purchases, refunds, and support themes.
- [ ] Do not run paid ads until soft-launch feedback shows people understand and buy the product.

---

## 4. Immediate next actions

1. Finalize launch scope and decide whether Business Print Kit is launch-ready.
2. Buy/confirm the domain and deploy staging with Neon + Vercel.
3. Run Dodo test-mode purchases and real-phone/print QA.
4. Do the frontend taste pass in order: landing → studio → pricing → checkout/restore → gallery/use cases.
5. Publish legal/support/analytics pages and run the soft launch.
6. Turn on live payments and begin public advertising only after the go/no-go checklist passes.

---

## 5. Open decisions

- [ ] Final domain choice and whether to also secure a `.com`.
- [ ] Business Print Kit at launch vs Pro-only launch.
- [ ] Final visual taste direction and reference set.
- [ ] Analytics provider choice.
- [ ] Support response-time commitment and refund policy wording.
- [ ] Dodo live onboarding, fee/FX review, and payout schedule.
- [ ] Whether any new template/use case should be added before launch or deferred to `BACKLOG.md`.

---

## 6. Launch rule

If a task does not make it easier to **create a scan-safe QR, understand the price, buy securely, download the right file, restore a licence, or get support**, it belongs in `BACKLOG.md`, not the launch critical path.
