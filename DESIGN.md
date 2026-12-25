# Qora design

This replaces every earlier visual and layout plan (Studio Mono, glass, gradients, 3D, wizard).

## Feel
Calm, precise, friendly. A white workspace where the QR code is the most colourful thing.
Style reference: https://github.com/shadcn-labs/editorcn (look only, not content or branding).

## Tokens
- Light only. No dark tokens or `dark:` classes.
- Font: `goeist` (Sans; Mono for hex values and sizes).
- Background oklch(1 0 0), text oklch(0.145 0 0), primary oklch(0.205 0 0),
  muted text oklch(0.556 0 0), border oklch(0.922 0 0), radius 0.625rem.
- Purple (sampled from the logo): logo, selected state, QR colour option. Nowhere else.
- Spacing in steps of 4px. Body 15-16px. One h1 per page.
- No gradients, glass, glows or heavy shadows. No decorative animation.

## The cat
The mascot appears only where it helps: empty preview, scan passed, scan failed, 404.

## Pages
Page list and flow are in `PRODUCT.md`.
- Header: logo, Templates, Pricing, Create button. Footer: guides, legal, contact.
- Landing: short and friendly. One headline, one button, a row of real templates, three steps.
- Studio: desktop has controls left and a sticky preview right; mobile puts the preview first
  and keeps Download at the bottom.
- Templates: image-first grid with filters above.

## Components
shadcn/ui: button, input, textarea, tabs, accordion, slider, toggle-group,
popover, dialog, sheet, tooltip, badge, sonner. Colour picker: react-colorful.

## Every screen is done when
- It works at 360px, 768px and 1440px with no sideways scroll.
- Empty, loading, error, disabled and focus states exist.
- Keyboard works and text contrast meets WCAG AA.
