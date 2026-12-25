# QR Studio: Strict Creative, Technical & Scan-Safety Rules

This document defines the **non-negotiable rules** for **QR Studio**—combining ISO/IEC 18004 QR fundamentals, creative & non-square shape constraints, brand/logo integration, static-vs-dynamic boundaries, and engineering guardrails.

> Use alongside [QR-STUDIO-SPEC.md](QR-STUDIO-SPEC.md) and [QR-STUDIO-ROADMAP.md](QR-STUDIO-ROADMAP.md). No visual feature, preset, or export option may violate these rules.

---

## 1. Core Product & Architecture Rules

1. **Static-First Guarantee (No Forwarding in v1):**
   - QR Studio generates **standalone Static QR codes** entirely in the user's browser.
   - Scanning a code goes **directly** to the encoded payload (URL, Wi-Fi, UPI, vCard, email, phone, text)—our server is never in the middle.
   - **Zero lock-in:** A downloaded QR code must work forever, even offline (for Wi-Fi/vCard/UPI) and regardless of whether the user ever pays again.
   - *Future Dynamic Option:* If URL-forwarding (editable destination / scan analytics) is ever added post-v1, it must be a clearly separated opt-in tier and must never expire or alter static codes.
2. **Privacy by Default:**
   - All QR generation, logo processing, grain/textures, and `ScanCheck` verification run **100% client-side**.
   - Never upload user payloads or brand logos to a server in v1.
3. **RenderPlan Separation:**
   - UI components must **never** draw directly onto `<canvas>` or build raw `<svg>` strings.
   - All visual features (modules, eyes, logos, outer shapes, frames, decorative fillers) must emit primitives through `buildRenderPlan()` (`lib/render/plan.ts`) and be consumed by target renderers (`canvas.ts`, `svg.ts`).
4. **Always Error Correction Level `H`:**
   - Every generated QR matrix must use `errorCorrectionLevel: "H"` (up to 30% Reed-Solomon recovery). This recovery budget is required to support center logos and stylized modules safely.

---

## 2. Non-Negotiable ISO/IEC 18004 Scan-Safety Rules

Every QR code—no matter how artistic—must preserve these five structural invariants:

1. **Finder Patterns ("Eyes") Are Protected:**
   - The three 7×7 corner finder patterns (top-left, top-right, bottom-left) must maintain a **1 : 1 : 3 : 1 : 1** dark-light-dark-light-dark cross-sectional ratio.
   - Each finder pattern must keep its **1-module light separator** isolating it from the data matrix.
   - Never crop, warp, hide behind graphics, or blur the finder patterns.
2. **Timing & Alignment Patterns Are Protected:**
   - Alternating 1:1 timing lines between finder patterns and 5×5 alignment patterns (Version 2+) must remain uncorrupted so cameras can correct perspective and surface curves.
3. **Mandatory Quiet Zone (`>= 4` Modules):**
   - Keep a clean, uninterrupted light-background margin of **at least 4 modules** on all four sides of the active square matrix.
   - No frame borders, CTA text, shadows, or decorative dots may enter the quiet zone.
4. **Contrast & Polarity Rules:**
   - **Dark foreground on light background** by default. Inverted (light-on-dark) codes are disallowed in presets and blocked/flagged if they fail `ScanCheck`.
   - Minimum contrast thresholds (foreground darkest representative color vs. background lightest color):
     - **`>= 4.0 : 1`** → Eligible for `Passed`
     - **`3.0 : 1` to `3.99 : 1`** → Forced to `Risky` (warn user)
     - **`< 3.0 : 1`** → Forced to `Failed` (block primary download)
   - For gradients, **even the lightest color stop** must maintain at least `3.0 : 1` contrast against the background.
5. **Payload Density Guardrail:**
   - Warn the user when encoded text exceeds **~300 characters** (dense grids shrink module size and reduce styling tolerance).

---

## 3. Non-Square & Shaped QR Rules (Circle, Diamond, Hexagon, Badge, Heart)

Standard QR decoders require a **square coordinate matrix** internally. You **cannot** literally crop a square QR into a circle or heart without destroying the corner finder eyes and data.

All non-square QR silhouettes must obey the **3-Layer Architecture Rule**:

1. **Layer 1 — Intact Core Matrix (Inner Safe Zone):**
   - Scale down the full square QR matrix (with ECC `H`) so it sits completely inside the safe interior of the outer silhouette.
2. **Layer 2 — Protected Quiet Zone Ring:**
   - Enforce the `>= 4`-module clean light buffer around the active square matrix.
3. **Layer 3 — Outer Silhouette & Inert Filler Modules:**
   - Fill the empty corner/edge pockets *strictly outside the quiet zone* (between the inner square and the outer Circle, Hexagon, Shield, Pill, or Heart border) with **inert decorative dots, fading halftone rings, or frame geometry**.
   - Scanners lock onto the intact inner square and ignore the outer decorative filler.

### Special Shape Rules
- **45° Rotated Diamond:** Rotating the square matrix 45° inside a diamond frame is natively valid (QR codes are 360°-rotation-invariant) as long as the 4-module quiet zone fits cleanly inside the diamond.
- **Shape Print-Size Rule ("Shape Penalty"):** Because inscribed circles/hearts shrink the scannable core inside a larger outer shape, every non-square style must still pass the **50% and 25% scale decode tests** in `ScanCheck` and advise slightly larger physical print sizing (e.g., 3–4 cm minimum).

---

## 4. Creative Customization Rules & Limits

### A. Data Module Styles
- **Allowed Core Styles:** `square`, `rounded` (corner radius ~35%), `dot` (diameter ~85% of cell), `pixel` (inset square with crisp gap).
- **Advanced Creative Styles (Must Pass `ScanCheck`):**
  - `liquid` / `fluid`: Adjacent dark modules may merge smoothly, provided light/dark cell boundaries remain optically distinct (do not over-bleed into adjacent empty cells).
  - `diamond` / `star`: Grid-centered geometric micro-shapes keeping high cell fill coverage.
  - `halftone`: Dot radius varies smoothly across the code, with a **hard minimum radius >= 38% of cell width** so modules remain readable.
  - `hatch` (engraved): Diagonal strokes inside each cell; **ship only if all presets using it pass `ScanCheck`** (otherwise drop and record in `DECISIONS.md`).

### B. Two-Part Finder ("Eye") Customization
- Outer eye frame (`square`, `rounded`, `circle`, `cut-corner`) and inner pupil (`square`, `circle`, `diamond`) may be styled independently.
- Optional separate brand accent color (`finderFill`) is allowed **only** if its contrast against the background meets the same `>= 4.0 : 1` / `>= 3.0 : 1` contrast rules.

### C. Colors, Gradients & Textures
- Linear and radial gradients (2–3 stops) are allowed on modules and eyes as long as every stop preserves contrast.
- **Texture / Grain Rule:** Paper grain (`feTurbulence` / noise) and subtle background halftones may apply **only to light background areas or outer frame margins**—never overlaid on dark modules in a way that lowers contrast or blurs edges.

### D. Brand & Logo Integration Rules
- **Size Cap:** Center logo bounding box (logo + padding) must **never exceed 25% of the QR matrix width** (15–20% recommended for highest reliability).
- **Clean Module Clearing:** Any QR module cell intersecting the centered logo box + padding must be **completely removed** (never half-clipped by the logo).
- **Mandatory Light Backing Plate:** Render a clean light backing shape (`square`, `rounded`, or `circle`) behind the logo so surrounding dark modules never touch the logo edges.
- **Client-Side Processing:** Accept PNG, JPG, or SVG; rasterize/resize in-browser to max **512px** in memory only. Warn users on tiny, low-res, or overly noisy logos.
- **Brand Kit Helpers:** Auto-extracting brand palette colors from an uploaded logo is encouraged, provided suggested palettes pass contrast and `ScanCheck` checks.

### E. Frames & CTA Badges
- Allowed frame styles: `none`, `card`, `ticket`, `stamp`, `pill`, `circle-ring` (including curved perimeter text).
- Editable CTA labels (*"Scan for menu"*, *"Scan to pay"*, *"Join Wi-Fi"*, *"Leave a review"*) must sit strictly outside the 4-module quiet zone.
- For **Payment / UPI** templates, display a clear reminder for the creator to verify the payee name and ID before printing.

---

## 5. ScanCheck & Quality Gate Rules

1. **Automated Multi-Pass Verification (`lib/scan.ts`):**
   - Run debounced (~300 ms) after every change on an offscreen canvas:
     1. Full-size `jsQR` decode
     2. **50% scale** `jsQR` decode (simulates small print / distance)
     3. **25% scale** `jsQR` decode (stress test)
     4. **1px blur** `jsQR` decode (simulates soft focus / ink bleed)
     5. Exact decoded-text equality check against the input payload
     6. Foreground-to-background contrast ratio check (`lib/contrast.ts`)
2. **Strict Status Mapping:**
   - **`Passed`:** All decode tests pass AND decoded text matches AND contrast `>= 4.0 : 1`.
   - **`Risky`:** Full-size decode passes & matches, but >= 1 reduced/blur test fails OR contrast is `3.0 : 1 – 3.99 : 1`.
   - **`Failed`:** Full-size decode fails, decoded text differs, OR contrast `< 3.0 : 1`.
3. **Honesty & Gating Rules:**
   - **Never** show `Passed` if decoding fails.
   - When `Failed`, **disable the primary Download button** (offer a clearly labeled secondary `"Download anyway"` with actionable fix tips: *"Make dots darker"*, *"Reduce logo size"*, *"Simplify content"*, *"Reduce texture"*).
   - Always remind users in the UI: *"Passed our check. Always test a printed copy with your phone."*
4. **Preset Shipping Rule:**
   - **Zero broken presets:** Every built-in preset and use-case template must pass `ScanCheck` with default payloads AND be physically scan-tested on **at least 2 real phones (iOS + Android)** across multiple print sizes before release.

---

## 6. Export & Monetization Guardrails

1. **Single Entitlements Gate:**
   - All Free vs. Pro checks (resolution caps, SVG/PDF export, watermark mark, premium shapes/frames/textures) must live in **one module** (`lib/entitlements.ts`)—never hardcoded inside renderers or UI components.
2. **Vector SVG Integrity:**
   - Vector `.svg` exports must output clean, editable vector paths grouped logically (background, modules, finder eyes, logo, frame) for Figma/Illustrator compatibility.
   - If a style uses raster-only grain/noise, either keep SVG clean without raster grain (with clear user notice) or disable pure-vector SVG with an explanatory tooltip.
3. **Free vs. Pro Boundaries:**
   - **Free:** Core presets & shapes, standard PNG (800px), subtle `"Made with QR Studio"` mark.
   - **Pro (One-time purchase):** High-res PNG (2048px+), clean Vector SVG, Print-ready PDF, no watermark, premium non-square silhouettes, liquid/halftone styles, brand-kit palettes, and advanced CTA frames.
4. **Refund & Legal Readiness:**
   - Never accept live payments until **Privacy Policy**, **Terms of Service**, and a tested **refund flow** are published.

---

## 7. Engineering & Workflow Rules

1. **One Phase at a Time:** Follow the build phases in [QR-STUDIO-SPEC.md](QR-STUDIO-SPEC.md) / [QR-STUDIO-ROADMAP.md](QR-STUDIO-ROADMAP.md). New creative ideas go into `BACKLOG.md`; architecture or scope changes go into `DECISIONS.md`.
2. **Strict TypeScript & Testing:**
   - `strict: true`, zero unapproved `any`.
   - Every logic module in `lib/` (payload builders + escaping, contrast math, `ScanCheck`, `RenderPlan`, `entitlements`) must have Vitest unit tests.
   - Run `npm run lint`, `npx tsc --noEmit`, and `npm test` before marking any task complete.
3. **Original Code-Generated Artwork Only:**
   - Never copy third-party copyrighted images, screenshots, or unlicensed fonts. All landing/footer/halftone/frame graphics must be generated in code (CSS / SVG / Canvas).
