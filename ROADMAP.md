# Qora roadmap

Read with PRODUCT.md (what), DESIGN.md (look) and AGENTS.md (rules).
Do one phase at a time, in order. Tick a phase only after its "Check" passes.

## How to run every phase
1. `git checkout -b phase-N` from an up-to-date main.
2. New opencode session, Plan mode (Tab). Say: "Read AGENTS.md and ROADMAP.md.
   Plan Phase N only. List files you will touch. Do not edit."
3. Read the plan. Approve it, switch to Build mode.
4. Do the Check yourself. Fix, commit, merge, tick.
If it goes wrong twice, stop, return to the last commit and ask for a smaller step.

## Target structure (adapt to the existing code; do not move files just to match)
    app/                 pages: /, /create, /templates, /pricing, /guides
    components/studio/   content, templates, customize, download
    components/mascot/   the cat and its moods
    components/ui/       shadcn
    lib/render/          plan, canvas, svg, frames, styles
    lib/templates/       one data entry per template
    lib/credits/         balance, spend, unlock
    lib/entitlements.ts  the only place for Free vs Pro
    public/mascot/       cat SVGs

## The cat
| Use | What | Rule |
|---|---|---|
| Moods | happy, curious, checking, sad, wink | SVG; respect reduced motion |
| Empty preview | curious cat | with "Paste a link to begin" |
| Scan check | checking, then happy or sad | sad says how to fix |
| 404, checkout done | sad, wink | no other decoration |
| Templates | "Cat" category: ears, paws, whiskers frame | outside the 4-module quiet zone |
| Dot style | paw print | only if it passes ScanCheck |
| Centre badge | cat face, optional | at most 25% of QR width |
Never replace or cover the three corner squares with cat art.

## Phases
- [ ] 0. Finish the current UI redesign. No new features.
      Check: build passes; all pages look right at phone and desktop width; merged.
- [ ] 1. Audit. Report each PRODUCT.md feature as working, partial, broken or missing.
      Check: every line has a file path. No code changed.
- [ ] 2. Cat kit. `components/mascot` with five moods; place them per the table.
      Check: cat is recognisably your logo in every mood.
- [ ] 3. Studio flow. Content, template, customize, download; check runs at download.
      Check: make link, text, Wi-Fi and contact codes; scan each with a phone.
- [ ] 4. Templates. Data format plus 6 templates, 2 of them cat ones.
      Check: print at 2 cm and 4 cm, scan on Android and iPhone. Then grow to 24.
- [ ] 5. Styles. 10 dot styles, 6 corner eyes, added in pairs.
      Check: each passes ScanCheck and a phone scan.
- [ ] 6. Pages. Landing, templates, pricing, guides; redirect old URLs.
      Check: no broken links; a friend can make a code without help.
- [ ] 7. Credits, server side, test mode only. Tables, spend, unlock, expiry, refund.
      Check tests: buy, spend, same content again (free), double click (one charge),
      no credits, expired, refund, old Pro licence still works.
- [ ] 8. Connect credits to the studio and pricing page. Dodo test purchases.
      Check: whole buy-to-download journey, plus a refund.
- [ ] 9. Launch. Terms, privacy, refunds, contact, backups, one real live purchase
      and refund, then invite 10 people.

## Do not
- Change payments before Phase 7, or go live before Phase 9.
- Run database migrations on the live database without a backup.
- Paste secret keys into the agent chat or commit `.env`.
