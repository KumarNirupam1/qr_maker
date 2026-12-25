# Qora design

This replaces every earlier visual and layout plan (Studio Mono, glass, gradients, 3D, wizard).

## Feel
Calm, precise, friendly. A white workspace where the QR code is the most colourful thing.
Style reference: https://github.com/shadcn-labs/editorcn (look only, not content or branding).

## Tokens
- Light only. No dark tokens or `dark:` classes.
- Font: `Geist` (Sans; Mono for hex values and sizes).
- Background oklch(1 0 0), text oklch(0.145 0 0), primary oklch(0.205 0 0),
  muted text oklch(0.556 0 0), border oklch(0.922 0 0), radius 0.625rem.
- Purple (sampled from the logo): logo, selected state, QR colour option. Nowhere else.
- Spacing in steps of 4px. Body 15-16px. One h1 per page.
- No gradients, glass, glows or heavy shadows. No decorative animation.

## The cat
The mascot appears only where it helps: empty preview, scan check, 404, checkout done,
Cat templates, and the optional centre badge or paw dot style (rules in `ROADMAP.md`).

## Pages
Page list and flow are in `PRODUCT.md`.
- Take QR Dream's layout and simplicity, not its colours, fonts, mascot or card style.
- Header: logo, Templates, Pricing, Create button. Footer: guides, legal, contact.
- Landing: headline left, quick maker right; on mobile the maker follows the headline.
- Studio: keep the current two-column layout; four steps above the controls.
  Mobile puts the preview first and keeps Download at the bottom.
- Templates: image-first grid (2 columns on mobile, 4 on desktop), filters above.
  QR artwork may be colourful; the interface around it stays neutral.

## Cat art
Moods live in `public/mascot/` (happy, curious, checking, sad, wink): SVG, one square viewBox,
transparent, no text labels. Extend `components/brand/cat-mascot.tsx`.
Sad needs drooping brows or a downturned mouth, so it does not look asleep.

| Mood | Place | Size |
|---|---|---|
| curious | empty preview | 160px |
| checking | ScanCheck running | 64px |
| happy | check passed | 64px |
| sad | check failed (with the fix) / 404 | 64px / 200px |
| wink | checkout complete | 160px |

QR art (path data in `lib/render/cat-art.ts`, sizes relative to QR width):
ears above the code 60%; paws at bottom corners 14% each; whiskers left and right 12% each;
optional centre face without the purple brackets 20%, never above 25%.
Ears, paws and whiskers stay outside the 4-module quiet zone. Never cover the corner squares.


shadcn/ui: button, input, textarea, tabs, accordion, slider, toggle-group,
popover, dialog, sheet, tooltip, badge, sonner. Colour picker: react-colorful.

## Every screen is done when
- It works at 360px, 768px and 1440px with no sideways scroll.
- Empty, loading, error, disabled and focus states exist.
- Keyboard works and text contrast meets WCAG AA.