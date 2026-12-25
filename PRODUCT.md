# Qora product plan

Model: QR Dream's simplicity and credits, plus selected QRocodile styling.
Where this differs from older docs, this wins. Copy ideas, never their artwork, text or template names.

## Core flow (/create)
1. Add content: link, text, Wi-Fi, contact. Keep other working types under "More".
2. Pick a template. Preview updates at once. A dice button shuffles.
3. Customize (optional): colours, dots, corner eyes, logo.
4. Download. ScanCheck runs automatically here. If it fails, say why and how to fix it.
No manual Check button.

## Pages
- `/` hero, 3 steps, template picks, use cases, free basics, footer
- `/templates` categories, colour filter, sort, favourites saved in the browser (move /gallery here)
- `/pricing` credit packs and a Free vs Pro table
- `/create` the studio
- `/guides/[use-case]` reuse the seven existing SEO pages and redirect old URLs
- Terms, Privacy, Contact, Refunds

## Styles
- Every style and template is free to try and customize. Payment unlocks export and business use.
- All artwork and style code is original, or from a library whose licence allows commercial use.
  Do not copy or reverse-engineer QRocodile or QR Dream styles or templates.
- First release: 24 templates, 10 dot styles, 6 corner eyes.
- Then grow in packs toward 30 dot styles: Geometric, Organic, Artistic, Playful, Technical, Motion.
- Each style draws through `buildRenderPlan()` and ships only if it passes ScanCheck.

## Credits
| Pack | Price |
|---|---|
| 2 credits | $1 |
| 10 credits | $3 |
| 50 credits | $10 |

- Buying makes you Pro for 180 days; buying again restarts the 180 days. No auto-renewal.
- 1 credit unlocks one QR content. Restyle and re-download it at no extra cost.
- Free: PNG up to 256px, personal use.
- Pro with a credit: up to 4096px, transparent, SVG, PDF, commercial use.
- Pro: logo upload, brand colour, A4 batch sheets, saved designs (browser only in v1).

## How credits work (v1, no customer accounts)
- Purchase issues a licence key, as now. The key holds the balance.
- Server stores: key hash, balance, expiry, keyed hash (HMAC) of each unlocked content.
- Raw content and logos never reach the server.
- Spending is one database transaction and safe to retry. Never double-charge.
- Refunds remove unused credits. Failed exports from our bug return the credit.
- Keep Dodo, webhook verification and licence restore.
- Existing Pro/Kit buyers keep what they bought.

## Later
Accounts and "My page" (saved designs across devices), photo codes, Japanese and Chinese.
API, MCP and animated QR: not planned.

## Build order
1. Audit code. 2. Design system and shell. 3. Studio flow. 4. Templates and styles.
5. Landing and guides. 6. Credits and pricing (test mode). 7. Phone and print tests, legal, launch.
