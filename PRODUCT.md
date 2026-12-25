# Qora product plan

Model: QR Dream's simplicity, layout and credits, with a wide style library like QRocodile's.
Where this differs from older docs, this wins. Copy ideas, never their artwork, text or template names.

## Business model
Free to make, paid to export big and use commercially. One-time credit packs, no auto-renewal.

| Pack | Price | Per credit | Label |
|---|---|---|---|
| 3 credits | $2.99 | $1.00 | Starter |
| 10 credits | $6.99 | $0.70 | Recommended |
| 30 credits | $14.99 | $0.50 | Shops and events |

Estimated amount kept (reported Dodo fee 4% + $0.40, plus 1.5% non-US; excludes tax, FX,
refunds, disputes, payouts; confirm before launch):

| Pack | US card | Non-US card |
|---|---|---|
| $2.99 | $2.47 | $2.43 |
| $6.99 | $6.31 | $6.21 |
| $14.99 | $13.99 | $13.77 |

- 1 credit unlocks one QR content. Restyle and re-download it at no extra cost.
- Buying makes you Pro for 180 days; buying again restarts the 180 days.
- Unused credits freeze after expiry until the next purchase. Unlocked content stays exportable.
- Refunds remove unused credits. A failed export caused by our bug costs nothing.

| | Free | Pro |
|---|---|---|
| All templates and styles to try | Yes | Yes |
| PNG | 256px, watermarked | up to 4096px, clean, transparent (1 credit) |
| SVG, PDF, commercial use | No | Yes (1 credit) |
| Logo, brand colour, A4 sheets, saved designs | No | Yes |

- Users: festivals, fan cards, profiles (free); shops, cafes, salons, events (paid).
- Acquisition: one page per template, use-case guides, watermarked free PNG with no sign-up.
- Measure (never record content or logos): visit to download, download to purchase,
  pack mix, repeat purchase, refunds, failed ScanChecks.
- Replaces Clean QR ($4.99) and Pro ($12). Any existing buyer keeps what they bought.

## Existing features (proposed, confirm before Phase 6)
- 17 illustrated frames: keep; clean export needs a credit.
- JPG export: keep; needs a credit.
- A4 print sheets: keep for Pro. Letter size is undecided.
- Collection ZIP and developer docs: drop for new buyers. Existing buyers keep them.

## Landing page (/)
1. Hero: headline, link input, live preview, 6 template thumbnails, "Download PNG", "Customize more".
2. Three steps. 3. Template grid with categories and colour filter. 4. Use cases.
5. Free basics banner. 6. FAQ. 7. Footer with guides.

## Studio (/create), the standalone app
Keep the current layout: controls left, sticky preview right. Mobile: preview first.
- Steps: Content, Template, Customize, Download.
- Content: Link, Text, Wi-Fi, Contact; all other existing types under "More".
- Preview (also on the landing page) is watermarked until a credit unlocks that content.
- Under preview: Shuffle, Undo, Redo. Draft saved in the browser (not Wi-Fi passwords).
- Customize: colours, dots, corner eyes, logo, frame.
- Download: ScanCheck runs automatically. No manual Check button.
  On failure: reason, "Improve scanning", "Use plain QR". Also "Share PNG".

## Templates (/templates)
Replaces /gallery (redirect it). Search, Free/Pro filter, colour filter, sort (newest, name),
favourites in the browser. Categories: Featured, All, Cute, Colorful, Simple, Seasonal, Cat.
`/templates/[slug]` is one page per template.

## Styles
A template is data: dot style + corner eye + palette + frame + optional centre art.
All drawing goes through `buildRenderPlan()`; a style ships only if it passes ScanCheck.

| Family | First styles to draw |
|---|---|
| Geometric | dots, diamond, hexagon, star |
| Organic | leaf, petal |
| Artistic | sketch, mosaic, ink |
| Playful | heart, paw, blocks |
| Technical | circuit |
| Icon sets | cafe, festival, winter, cat (original small SVG icons as modules) |

- Keep the three corner squares solid and clearly readable.
- No third-party brand logos or copied artwork.
- Launch: 24 templates, 10+ dot styles (existing ones count), 6 corner eyes. Add packs later.

## Pages
`/`, `/create`, `/templates`, `/templates/[slug]`, `/pricing`, `/guides/[use-case]`
(move the seven `/qr-code-for-*` pages and redirect), Terms, Privacy, Contact, Refunds.
Existing admin pages stay.

## Privacy and credits (server)
- Content and logos never reach the server, including through share URLs.
- Server stores key hash, balance, expiry and an HMAC of a browser-made SHA-256 of each content.
- Spending is one database transaction, safe to retry.
- Lost key: recover through the purchase email.
- Exports render in the browser, so the paywall can be bypassed by a technical user. Accepted for v1.

## Later
Accounts and "My page", more languages, photo codes. Not planned: API, MCP, animated QR.