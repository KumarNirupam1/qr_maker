# QR Studio — Architecture & Product Decisions

Log every meaningful product, business, or technical decision here with date and reasoning.

---

## 2026-12-13 — Root Directory Structure (`app/`, `components/`, `lib/`, `types/`)
- **Decision:** Keep Next.js App Router source folders at the repository root (`app/`, `components/`, `lib/`, `types/`) with `@/*` mapped to `./*` in `tsconfig.json`, rather than moving everything into `src/`.
- **Why:** Matches the existing bootstrapped scaffold and `components.json` without breaking imports.

## 2026-12-15 — Business Direction: One-Time Design & Print-Kit Studio + AI Style Copilot (Option A + C)
- **Decision:** Focus v1 on **Static-First, One-Time Payment** QR codes + a **Print-Ready Design Catalog** (`/gallery` templates & print kits) + an **AI Style Copilot**, rather than building a dynamic redirect/analytics SaaS or B2B supply-chain/DPP tool.
- **Why:**
  - Zero ongoing redirect/database hosting liability and zero "subscription hostage" friction—codes work forever.
  - Design catalog & print kits (menus, review cards, Wi-Fi signs, UPI standees, stickers) increase perceived value for a one-time purchase.
- **AI Guardrail:** AI will act strictly as a **Style & Setup Copilot** (translating user prompts or uploaded logos into validated `StyleSettings` JSON rendered through `RenderPlan` and verified by `ScanCheck`). Diffusion/ControlNet image-generated QRs remain out of scope for v1 to protect scan reliability and unit economics.
- **Locked Business Decisions (2026-12-15):**
  - **Domain & Brand:** `QR Studio` on a `.in` domain (e.g., `qrstudio.in`), serving both India and global users.
  - **Geo-Pricing (PPP One-Time):**
    - **Free:** Core presets, live `ScanCheck`, 800px PNG with small `"Made with QR Studio"` mark, 2 AI Copilot tries.
    - **Pro Pack (One-Time):** **₹199** (India) / **$7** (International) — 2048px+ PNG, clean Vector SVG, print PDF, no mark, full texture/frame catalog, 40 AI Copilot prompts.
    - **Business Print Kit (One-Time):** **₹499** (India) / **$15** (International) — Everything in Pro + multi-layout print kits (menu tent, review card, UPI/Wi-Fi sign, sticker sheets) + 100 AI Copilot prompts.
  - **Payment Providers:** **Razorpay** for India (INR / UPI / local cards) + **Gumroad** for International (USD + Merchant of Record global tax handling). Geo-detected pricing & checkout routing via country headers (`x-vercel-ip-country`) with manual currency toggle fallback.
  - **AI Copilot Model:** **OpenAI mini model** (e.g. `gpt-4o-mini` / configurable env var) outputting strict validated `StyleSettings` JSON; capped per tier (2 free / 40 Pro / 100 Kit) + free client-side logo color extraction.
  - **SVG Export with Raster Grain:** Export clean vector SVG (omitting raster noise/grain) with a clear UI notice so outputs stay editable in Figma/Illustrator.
  - **First 3 Print-Kit Priorities:** 1) Restaurant Menu, 2) Google Review Counter Card, 3) UPI Payment & Guest Wi-Fi Sign.
