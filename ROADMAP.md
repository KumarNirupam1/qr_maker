# Qora roadmap

Read with PRODUCT.md, DESIGN.md and AGENTS.md. The code audit is in docs/CONTEXT.md.
One phase at a time. Tick only after its Check passes.

## How to run a phase
1. New branch from an up-to-date main.
2. Ask the agent to plan only and list the files it will touch. Approve, then build.
3. Run `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`.
4. Do the Check yourself, commit, merge. If it fails twice, go back and ask for a smaller step.

## Phases
- [ ] 0. Stabilise. Review and commit the current worktree. Fix the timed-out test in
      `tests/scan.test.ts` without changing ScanCheck thresholds. Stop content going into URL
      query strings (share links may carry style settings only). Fix the content tabs overflowing their card.
      Check: all four commands pass; a Wi-Fi password never appears in the URL.
- [ ] 1. Studio app. `/create` with the current layout, four steps, "More" types,
      automatic ScanCheck, Shuffle, Undo/Redo, draft.
      Check: link, text, Wi-Fi, contact codes scan on a phone; 360, 768, 1440px.
- [ ] 2. Style engine. Template data format; add dot styles and corner eyes two at a time.
      Check: each passes ScanCheck and a phone scan.
- [ ] 3. Templates. `/templates` and detail pages; 6 templates first, then 24; remove gallery.
      Check: print at 2 cm and 4 cm, scan on Android and iPhone; /gallery redirects.
- [ ] 4. Cat kit. Five SVG moods and ears, paws, whiskers frame art (sizes in DESIGN.md).
      Art goes through `buildRenderPlan()` for Canvas, SVG and PDF.
      Check: recognisably your logo; reduced motion respected; cat QR codes scan on a phone.
- [ ] 5. Landing and guides. New landing page; move use-case pages to /guides.
      Check: a friend makes a code without help; old URLs redirect.
- [ ] 6. Credits in test mode. New migration, spend, unlock, expiry, refund, including
      partial refunds (the webhook ignores them today).
      Check tests: buy, spend, same content free, double click, no credits, expired,
      renewed, full and partial refund, old licence.
- [ ] 7. Pricing page and studio paywall. New packs, key recovery, free export becomes a watermarked 256px PNG.
      Check: buy to download with Dodo test mode, plus a refund.
- [ ] 8. Launch. Terms, privacy, refunds, contact, site URL setting, backup,
      one real purchase and refund, invite 10 people.

## Do not
- Touch payment or database code before Phase 6, or go live before Phase 8.
- Run migrations on the live database without a backup.
- Commit `.env` or paste keys into an agent chat.