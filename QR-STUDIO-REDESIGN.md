# QR Studio — Redesign Road‑Map

## 1. Core business decisions (confirmed)

| Decision | Detail |
|----------|--------|
| **USD‑only website pricing** | Free $0, Pro Pack $12, Business Print Kit $29. No ₹/INR toggle, no country detection. |
| **Dodo Adaptive Currency** | Base product price stays USD; Dodo converts/presents the customer’s local currency at live rates at checkout. |
| **Three‑tier matrix** (benefits, no fake usage limits) | • **Free $0** – full studio preview, all styles, ScanCheck, share links, watermarked 800 px proof.<br>• **Pro $12** – clean 1024/2048 px PNG, editable SVG, single‑code 300 DPI PDF, no watermark, commercial use, re‑download.<br>• **Kit $29** – everything in Pro **plus** multi‑up print sheets/presets, 300 DPI PDF with guides/margins/labels, business‑print layouts.<br>• **Pro → Kit upgrade** $17 extra; server validates a genuine Pro licence before issuing a new Kit licence; refunds revoke the Kit licence only; original Pro stays valid; upgrade tied to a hashed source Pro licence to limit reuse. |
| **Fees Inclusive** | Off – the 2‑4 % conversion fee will appear at checkout. |
| **Studio Mono canvas colour** | Warm `#F7F5F0` (recommended); pure white `#FFFFFF` still unconfirmed. Light‑only theme; dark limited to nav/footer/selected feature cards. |
| **Critical billing fix** | `doesPaymentMatchOrder` now matches by **product‑ID** and **quantity**, not exact currency equality. New DB columns `payment_currency` & `settlement_currency` added; legacy INR rows remain readable. |
| **Product‑map** | Only `usd` product‑ID env‑names kept; added `kit_upgrade` env (`DODO_PRODUCT_KIT_UPGRADE_USD`). All `inr` entries removed. |
| **Entitlements** | `PlanPricing` now has only `usd: number`. `fullCatalog` set to `false` for every plan. `getPrice` always returns the USD price. |
| **Checkout API** | Removed `currency` from request body; product ID always resolved as USD (`getDodoProductId(plan, "usd")`). |

---

## 2. UI/UX redesign (what the final page will look like)

| Page / Route | Core components (already in repo) | New/adjusted UI pieces |
|--------------|-----------------------------------|------------------------|
| `/` (landing) | `SiteHeader`, `Hero`, `StyleGallery`, `HowItWorks`, `PricingTeaser`, `SiteFooter` | • **Hero**: headline + sub‑headline + three‑tier price strip (USD only).<br>• **StyleGallery**: Embla carousel of style cards; hover overlay lists tier‑specific exports.<br>• **PricingTeaser**: now just “Free preview” – no currency toggle.<br>• **Footer**: same links but Studio Mono colours; add note “Prices in USD – Dodo converts locally”. |
| `/create` (studio) | `SiteHeader`, `CreateStudio` (colour control, frame picker, QR preview), `SiteFooter` | • Canvas background set to `--canvas #F7F5F0`.<br>• Top “⌥” reminder badge.<br>• Export buttons disabled/invisible for Free users; enabled for Pro/Kit per entitlements. |
| `/pricing` | `SiteHeader`, `PricingPage` (three USD‑only cards), `SiteFooter` | • Cards: <br> • **Free** – gray outline, badge “Free”, list of free features.<br>• **Pro** – primary button “Upgrade – $12”, badge “One‑time”, list of clean PNG/SVG/PDF, no watermark.<br>• **Kit** – primary button “Upgrade – $29”, badge “One‑time”, list of everything in Pro **plus** print‑sheet perks.<br>• Below the cards an accordion “What’s included” lists every export format and print‑sheet perk (mirrors Luma Ring’s full feature list).<br>• “Upgrade to Kit for $17” CTA on the Pro card (validates Pro licence then redirects to Dodo upgrade product). |
| `/checkout/return` | `SiteHeader`, `CheckoutReturnPage`, `SiteFooter` | Unchanged – validates licence, offers “Return to your design”. |
| `/faq` (new page or section) | `SiteHeader`, `FaqSection`, `SiteFooter` | Q&A pulled from the analysis (Mac compatibility, no subscription, Adaptive Currency, tier benefits, refund, permissions). |
| `/testimonials` (optional) | `SiteHeader`, `TestimonialWall`, `SiteFooter` | 3‑column X‑quote grid with avatars and handles – static placeholders until real user feedback. |

---

## 3. Visual style tokens (to be added to `app/globals.css`)

```css
:root {
  --canvas: #F7F5F0;          /* recommended warm paper */
  --ink: #111111;
  --muted: #6B6862;
  --border: #E5E0D6;
  --chrome: #0B0B0B;
  --chrome-text: #F7F4EC;
  --chrome-muted: #B8B2A7;
  --accent: #B5431A;          /* terracotta */
  --accent-soft: #F3E3DA;
  --cobalt: #1F3FFF;
  --sand: #F2D98A;
  --success: #167A4B;
  --warning: #9A5B00;
  --danger: #B3261E;
  --background: var(--canvas);
  --foreground: var(--ink);
  --primary: var(--ink);
  --primary-foreground: var(--canvas);
  --secondary: #E5E0D6;
  --secondary-foreground: var(--ink);
  --muted-foreground: var(--muted);
  --accent-foreground: var(--chrome-text);
}
```

*Remove the `@media (prefers-color-scheme: dark)` block that currently forces a dark theme – the new design is light‑only.*

---

## 4. Library / framework status (no new installs required)

| Library | Current status | Usage |
|---------|----------------|-------|
| Next.js 16.x (App Router) | ✅ in place | Pages, SSR, data fetching via `searchParams`. |
| React 19.x | ✅ | UI components. |
| Tailwind CSS 4.3.3 | ✅ | Utility‑first styling; all design tokens defined via `--*` CSS vars. |
| shadcn‑ui / Radix | ✅ | Accessible primitives (dialogs, toggles, scrollarea). |
| Embla carousel | ✅ | Existing swipe carousel for style gallery – no replacement needed. |
| lucide-react | ✅ | Icon set (arrows, checkmarks, etc.). |
| motion (Framer‑Motion – optional) | ⏳ *planned* | Subtle hover‑scale on pricing cards / nav; install after plan approval. |
| three.js (r152) | ⏳ *planned* | One‑off decorative hero dot‑field; lazy‑loaded via `next/dynamic`, paused off‑screen, reduced‑motion fallback. |
| dodopayments SDK | ✅ | Already integrated; no new install needed. |

---

## 5. Implementation checklist (what will be done after plan‑mode)

| # | Task | Rough effort |
|---|------|--------------|
| 1 | Add CSS tokens (see block) to `app/globals.css`; update `app/page.tsx`/`components/landing/hero.tsx` to use them. | 0.5 day |
| 2 | Remove INR currency selector from `app/pricing/page.tsx` and `components/landing/pricing-teaser.tsx`; replace with static USD prices `$0 / $12 / $29`. | 0.5 day |
| 3 | Update PricingPage cards – add “What’s included” accordion, upgrade CTA on Pro ($12) that triggers the $17 upgrade flow (already coded). | 1 day |
| 4 | StyleGallery / StyleCards – Embla carousel, hover overlay with benefit list, set canvas token. | 1 day |
| 5 | Hero rewrite – headline + price strip (Free $0, Pro $12, Kit $29) + “Enter Studio” CTA. | 0.5 day |
| 6 | Footer refresh – strip dark‑mode CSS, keep pill nav, ink footer with correct colours; add “Prices in USD – Dodo converts locally” note. | 0.5 day |
| 7 | Testimonial wall – add a static section with a few quotes (or placeholders). | 0.25 day |
| 8 | FAQ page/section – copy concise Q‑style from Luma Ring, adapt to QR Studio (subscription, Adaptive Currency, tier benefits). | 0.5 day |
| 9 | (Optional) Install `motion` and `three.js` for subtle hover‑scale on cards and the decorative hero (lazy‑loaded). | 0.5 day |
|10 | Run tests & lint – `npm test`, `npx tsc --noEmit`, `npm run lint`; verify ScanCheck passes. | 0.5 day |
|11 | Build & deploy – `npm run build` → Vercel; verify live pricing, upgrade flow, Adaptive Currency checkout. | 0.5 day |

*Total estimated effort ≈ **6 – 7 person‑days** for a full, production‑ready redesign.*

---

## 6. Quick “what‑you‑get” summary

| Feature | How it will look / work |
|---------|------------------------|
| **Hero** | Warm `#F7F5F0` background, headline “Create perfect QR codes – forever”, three tier prices ($0 / $12 / $29) in **USD only**, CTA “Enter Studio”. |
| **Style gallery** | Embla carousel of style cards; hover overlay lists the exports available for each tier (PNG/SVG/PDF + print‑sheets for Kit). |
| **Pricing page** | Three columns (mobile‑stackable) with badge, price, short feature list, “Buy / Upgrade” button. Pro card shows “Upgrade to Kit for $17”. Under the cards an accordion lists every export format and print‑sheet perk. |
| **FAQ** | 6‑question accordion (Mac compatibility, no subscription, Adaptive Currency, tier benefits, refund, permissions). |
| **Testimonial wall** | 3‑column X‑quote grid with avatars – builds trust. |
| **Footer** | Light `#0B0B0B` background, white text, quick links (Home, Create, Pricing, ScanCheck, FAQ, Support, Privacy / Terms). Small copyright + platform badges (TryMacApps, MacPip, MacBase). |
| **Studio canvas** | `--canvas #F7F5F0` throughout; accent colours from the token set for buttons, highlights, and the “⌥” reminder. |
| **Adaptive Currency** | No UI currency selector – prices stay USD; Dodo automatically converts/presents the visitor’s local currency at checkout and adds taxes. |
| **Pro → Kit upgrade** | “Upgrade to Kit for $17” appears on the Pro card; server validates a genuine Pro licence before issuing the new Kit licence. Refunds revoke only the Kit licence. |
| **Accessibility** | All text meets ≥ 4.5:1 contrast against `#F7F5F0`; focus rings use `#B5431A`; skip‑link at top; Embla carousel is keyboard‑navigable. |
| **Performance** | No heavy dark‑mode CSS, assets are SVG / canvas‑based, lazy‑load `three.js` only for the hero, Embla carousel is pure JS – keeps First‑Contentful‑Paint < 1 s on typical 3G. |

---

*This file is the single source of truth for the upcoming front‑end redesign. It was created in plan‑mode as a read‑only deliverable; you can now review it and decide whether to proceed with the implementation steps listed in section 5.*
