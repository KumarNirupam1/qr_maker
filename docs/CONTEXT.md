# Repository Context

Audit scope: current code in this workspace. Claims include source paths; anything not supported by opened code is marked **unverified**.

## 1. Stack

| Area | Verified implementation |
|---|---|
| Product | Next.js App Router application named `qr_maker` / Qora; strict TypeScript. ([package.json](/C:/Users/hp/Desktop/Projects/qr_maker/package.json), [tsconfig.json](/C:/Users/hp/Desktop/Projects/qr_maker/tsconfig.json)) |
| Framework | Next.js `16.5.0`, React and React DOM `19.3.1`. ([package.json](/C:/Users/hp/Desktop/Projects/qr_maker/package.json)) |
| Styling | Tailwind CSS `4.3.3`, `tw-animate-css`, shadcn-style Base UI components, Lucide icons. ([package.json](/C:/Users/hp/Desktop/Projects/qr_maker/package.json), [app/globals.css](/C:/Users/hp/Desktop/Projects/qr_maker/app/globals.css)) |
| State | Zustand `5.1.0` for studio settings. ([lib/studio-store.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/studio-store.ts)) |
| QR and scan | `qrcode` `1.5.4` and `jsQR` `1.4.0`; ECC H is required in the studio UI. ([lib/qr.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/qr.ts), [components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx)) |
| Data/auth/payments | Neon Postgres through `pg` `8.23.1`, Better Auth `1.7.30`, Dodo Payments SDK `2.66.0`. ([lib/db.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/db.ts), [lib/auth.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/auth.ts), [lib/dodo/client.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/dodo/client.ts)) |

Installed top-level packages of note: `@base-ui/react` 1.9.0, `@neon/config` 1.16.0, `@neon/env` 2.1.27, `@vercel/functions` 4.0.1, `class-variance-authority` 0.7.1, `fflate` 0.8.4, `react-colorful` 5.9.0, `sonner` 2.0.8, `shiki` 4.6.0, `zustand` 5.1.0. ([package.json](/C:/Users/hp/Desktop/Projects/qr_maker/package.json); exact installed versions checked with `npm ls --depth=0`)

Scripts: `dev=next dev`, `build=next build`, `start=next start`, `lint=eslint`, `test=vitest run`, `db:migrate=node scripts/db-migrate.mjs`, `admin:provision=node scripts/provision-owner.mjs`. ([package.json](/C:/Users/hp/Desktop/Projects/qr_maker/package.json))

## 2. Structure

| Path | Purpose |
|---|---|
| [app/](/C:/Users/hp/Desktop/Projects/qr_maker/app) | Pages, layouts, metadata, API routes, and robots/sitemap. |
| [components/](/C:/Users/hp/Desktop/Projects/qr_maker/components) | Shared shell, landing, catalog, studio, pricing, checkout, admin, brand, and UI components. |
| [lib/](/C:/Users/hp/Desktop/Projects/qr_maker/lib) | Payload/build helpers, QR rendering, scan, state, entitlements, catalog, Dodo, database, and admin logic. |
| [lib/render/](/C:/Users/hp/Desktop/Projects/qr_maker/lib/render) | `buildRenderPlan`, canvas/SVG/PDF drawing, frames, export, and print kits. |
| [lib/dodo/](/C:/Users/hp/Desktop/Projects/qr_maker/lib/dodo) | Dodo checkout, webhook, reconciliation, validation, and PostgreSQL store. |
| [lib/admin/](/C:/Users/hp/Desktop/Projects/qr_maker/lib/admin) | Owner authorization, catalog service, audit, and public catalog merge. |
| [workers/](/C:/Users/hp/Desktop/Projects/qr_maker/workers) | Browser ScanCheck Web Worker. |
| [migrations/](/C:/Users/hp/Desktop/Projects/qr_maker/migrations) | SQL migrations for Better Auth/admin, catalog, Dodo payments, grants, and plans. |
| [tests/](/C:/Users/hp/Desktop/Projects/qr_maker/tests) | Vitest unit tests for payload, render, scan, entitlements, Dodo, admin, catalog, and URL state. |
| [scripts/](/C:/Users/hp/Desktop/Projects/qr_maker/scripts) | Database migration and owner provisioning scripts. |
| [public/](/C:/Users/hp/Desktop/Projects/qr_maker/public) | Static public assets; one verified brand mark is present. ([public/brand/qora-mark.png](/C:/Users/hp/Desktop/Projects/qr_maker/public/brand/qora-mark.png)) |
| [types/](/C:/Users/hp/Desktop/Projects/qr_maker/types) | Shared payload, settings, frame, and scan types. ([types/index.ts](/C:/Users/hp/Desktop/Projects/qr_maker/types/index.ts)) |
| [docs/](/C:/Users/hp/Desktop/Projects/qr_maker/docs) | Repository documentation; this audit is the new `CONTEXT.md`. |

The repository also contains workspace/archive assets such as `assests/`, `cat/`, `qr_sample/`, `archive/`, and generated `.next/`; their runtime role is **unverified** from the opened files.

## 3. Routes

### Pages

| Route | Purpose |
|---|---|
| `/` | Landing page with embedded studio, real example gallery, FAQ, header, and footer. ([app/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/page.tsx), [components/landing/example-gallery.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/landing/example-gallery.tsx)) |
| `/create` | Full studio page. ([app/create/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/create/page.tsx)) |
| `/gallery` | Filterable template gallery; replaces the old gallery concept with a public catalogue. ([app/gallery/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/gallery/page.tsx), [components/catalog/catalog-gallery.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/catalog/catalog-gallery.tsx)) |
| `/pricing` | Free/Clean QR/Pro tiers, comparison table, checkout and license restoration. ([app/pricing/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/pricing/page.tsx)) |
| `/checkout/return` | Purchase confirmation and license-key/payment-ID restore form. ([app/checkout/return/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/checkout/return/page.tsx)) |
| `/privacy`, `/terms` | Draft pre-launch privacy and terms. ([app/privacy/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/privacy/page.tsx), [app/terms/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/terms/page.tsx)) |
| `/qr-code-for-restaurant-menu` | Restaurant-menu SEO/use-case page embedding the studio. ([app/qr-code-for-restaurant-menu/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/qr-code-for-restaurant-menu/page.tsx), [components/catalog/use-case-page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/catalog/use-case-page.tsx)) |
| `/qr-code-for-google-reviews` | Google-review use-case page and studio preset. ([app/qr-code-for-google-reviews/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/qr-code-for-google-reviews/page.tsx)) |
| `/qr-code-for-upi-payment` | UPI payment use-case page and studio preset. ([app/qr-code-for-upi-payment/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/qr-code-for-upi-payment/page.tsx)) |
| `/qr-code-for-wifi` | Guest-Wi-Fi use-case page and studio preset. ([app/qr-code-for-wifi/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/qr-code-for-wifi/page.tsx)) |
| `/qr-code-for-company-logo` | Company-logo use-case page and studio preset. ([app/qr-code-for-company-logo/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/qr-code-for-company-logo/page.tsx)) |
| `/qr-code-for-wedding` | Wedding RSVP/photo use-case page and studio preset. ([app/qr-code-for-wedding/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/qr-code-for-wedding/page.tsx)) |
| `/qr-code-for-link-in-bio` | Link-in-bio use-case page and studio preset. ([app/qr-code-for-link-in-bio/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/qr-code-for-link-in-bio/page.tsx)) |
| `/admin/login` | Better Auth owner sign-in. ([app/admin/login/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/admin/login/page.tsx)) |
| `/admin`, `/admin/catalog`, `/admin/catalog/new`, `/admin/catalog/[id]`, `/admin/audit-log` | Protected owner overview, catalog list/editor/detail, and audit log. ([app/admin/(protected)/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/admin/(protected)/page.tsx)) |
| `/_not-found` | Custom 404 with studio/gallery actions and sad mascot. ([app/not-found.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/not-found.tsx)) |
| `/robots.txt`, `/sitemap.xml`, `/opengraph-image` | Crawl metadata and social image. ([app/robots.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/robots.ts), [app/sitemap.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/sitemap.ts), [app/opengraph-image.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/opengraph-image.tsx)) |

No `/templates` route exists; the implemented public route is `/gallery`. No public `/contact`, `/refunds`, `/guides/[use-case]`, or `/account` route exists. ([app/](/C:/Users/hp/Desktop/Projects/qr_maker/app), [lib/catalog.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/catalog.ts))

### API routes

| Route and method | Purpose |
|---|---|
| `GET/POST /api/auth/[...all]` | Better Auth handler for owner sign-in/sign-out. ([app/api/auth/[...all]/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/auth/[...all]/route.ts), [lib/auth.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/auth.ts)) |
| `GET /api/health/database` | Database connectivity health response. ([app/api/health/database/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/health/database/route.ts)) |
| `POST /api/payments/checkout` | Validates origin/JSON/plan/idempotency, creates a pending order, and returns a hosted Dodo checkout URL. ([app/api/payments/checkout/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/payments/checkout/route.ts)) |
| `POST /api/payments/license` | Validates/restores a license key and optionally reconciles a payment ID. ([app/api/payments/license/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/payments/license/route.ts)) |
| `POST /api/payments/webhook` | Verifies Dodo webhook headers/signature and processes payment, refund, and entitlement-grant events in a database transaction. ([app/api/payments/webhook/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/payments/webhook/route.ts), [lib/dodo/webhook.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/dodo/webhook.ts)) |

## 4. Architecture

1. The studio reads URL state or the catalog preset, then stores all settings in a Zustand store. `setPayload` builds payload text in [lib/payload.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/payload.ts); settings changes update the URL with `replaceState`. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx), [lib/studio-store.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/studio-store.ts), [lib/url-state.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/url-state.ts))
2. Empty text produces no QR. Invalid/too-long payload data yields an error. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx), [lib/qr.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/qr.ts))
3. `createQrCode()` creates a qrcode matrix with ECC H. ([lib/qr.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/qr.ts))
4. `buildRenderPlan()` adds the quiet zone, frame, QR primitives, logo, and optional watermark to a render-plan data structure; UI components do not directly draw QR modules. ([lib/render/plan.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/render/plan.ts))
5. `drawRenderPlan()` executes the plan on Canvas. Catalog previews use the same plan with Canvas/SVG. ([lib/render/canvas.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/render/canvas.ts), [components/catalog/catalog-qr-preview.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/catalog/catalog-qr-preview.tsx))
6. Preview is live Canvas output. Rendering state shows an overlay; missing content shows a curious cat; invalid content shows an alert. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx), [components/brand/cat-mascot.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/brand/cat-mascot.tsx))
7. ScanCheck is manual (`Check QR`) in the current UI. It draws a full-size canvas and tests full, 50%, 25%, and 1px blur decodes, plus contrast. The browser Web Worker runs it where available, with synchronous fallback. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx), [lib/scan.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/scan.ts), [lib/scan-client.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/scan-client.ts), [lib/scan-evaluation.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/scan-evaluation.ts))
8. Download unlocks only after a fresh passed or risky? Actually implementation: `canPrimaryDownload` rejects only failed; export re-run rejects any status not passed and contrast below 4. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx), [lib/render/export.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/render/export.ts))
9. Export rebuilds the plan, renders PNG/JPG/SVG/PDF/kit, reruns ScanCheck, and only then creates a browser download. Failed export ScanCheck throws and no download is initiated. ([lib/render/export.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/render/export.ts), [lib/render/kit-export.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/render/kit-export.ts))

State/storage:

- Studio settings are Zustand memory only. ([lib/studio-store.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/studio-store.ts))
- QR settings and payload text are mirrored into URL query parameters; logos are not serialized. ([lib/url-state.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/url-state.ts), [components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx))
- License key and paid plan are stored in `localStorage` under `qr-studio-license-v1`; license validity is rechecked through `/api/payments/license`. ([lib/license.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/license.ts), [lib/use-license-plan.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/use-license-plan.ts))
- Admin auth uses Better Auth database-backed sessions/cookies; exact cookie naming is library-managed and **unverified** here. ([lib/auth.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/auth.ts), [migrations/0001_admin_foundation.sql](/C:/Users/hp/Desktop/Projects/qr_maker/migrations/0001_admin_foundation.sql))
- No saved-design or account storage exists in the implementation; no IndexedDB usage was found.

## 5. UI/UX

| Screen/group | Verified layout and states |
|---|---|
| Header | Sticky 56px header, wordmark, Gallery/Pricing/GitHub desktop nav, right-side sheet menu on mobile. ([components/site-header.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/site-header.tsx)) |
| Landing | Studio first, h1 plus intro, real examples, FAQ, footer. ([app/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/page.tsx)) |
| Studio desktop | 420/440px controls left, sticky preview right; style/colour/logo/frame accordions below content. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx)) |
| Studio mobile | Preview follows content in source; preview-first is not globally true: source order is content, preview, design controls, with preview sticky only at `lg`. A fixed bottom bar appears while the studio intersects; it switches between Check QR and Download. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx)) |
| Studio states | Empty preview cat, invalid/too-dense notices, render loading overlay, ScanCheck idle/checking/passed/risky/failed/error, export and checkout errors. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx), [components/studio/scan-badge.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/scan-badge.tsx)) |
| Gallery | Heading, use-case filter pills, image-first 1/2/3-column cards by breakpoint, empty category state. ([components/catalog/catalog-gallery.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/catalog/catalog-gallery.tsx)) |
| Pricing | Three cards and grouped comparison table with horizontal overflow below 620px. Loading, cancellation, disabled checkout, and restore states exist. ([app/pricing/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/pricing/page.tsx), [components/pricing/checkout-action.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/pricing/checkout-action.tsx)) |
| Use-case pages | Breadcrumb, h1/intro, preset studio, three printing tips, template note, and related use-case links. ([components/catalog/use-case-page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/catalog/use-case-page.tsx)) |
| Admin | Protected shell, overview cards, catalog editor/table, audit table, loading and database-error states; login checks session. ([app/admin/(protected)/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/admin/(protected)/page.tsx), [components/admin/admin-page-states.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/admin/admin-page-states.tsx)) |
| 404/Footer | Sad cat 404; footer product/use-case/company/legal columns and about dialog. ([app/not-found.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/not-found.tsx), [components/site-footer.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/site-footer.tsx)) |

Design tokens: light-only background `oklch(1 0 0)`, foreground `oklch(0.145 0 0)`, primary `oklch(0.205 0 0)`, muted foreground `oklch(0.556 0 0)`, border `oklch(0.922 0 0)`, radius `0.625rem`, success `#137a4d`, warning `#9a5b00`, danger `#b3261e`, and Qora purple `#6d4aff/#5432d8/#f3f0ff`. ([app/globals.css](/C:/Users/hp/Desktop/Projects/qr_maker/app/globals.css))

Fonts: Next `Geist`/`Geist_Mono` are loaded and aliased to sans/mono CSS variables, not `goeist`. ([app/layout.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/layout.tsx), [app/globals.css](/C:/Users/hp/Desktop/Projects/qr_maker/app/globals.css))

Leftover/old-style evidence: a radial-gradient background remains on admin login, and gradient-fill support remains in catalog editor/template data. Dialog/popover/select components contain motion/zoom/fade utilities, while the design states no decorative animation. ([app/admin/login/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/admin/login/page.tsx), [components/admin/catalog-editor.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/admin/catalog-editor.tsx), [lib/catalog.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/catalog.ts), [app/globals.css](/C:/Users/hp/Desktop/Projects/qr_maker/app/globals.css))

## 6. Features

| PRODUCT.md item | Status | Evidence |
|---|---|---|
| Add link, text, Wi-Fi, contact; other types under “More” | **Working** | 12 payload tabs include URL, text, Wi-Fi, UPI, email, phone, vCard, PDF/file fields, multi-url, socials, app. ([components/studio/payload-form.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/payload-form.tsx), [lib/payload.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/payload.ts)) |
| Pick template; instant preview; dice shuffle | **Partial** | Seven built-in templates and live previews exist; no dice/shuffle control was found. ([lib/catalog.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/catalog.ts), [components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx)) |
| Colors, dots, corner eyes, logo | **Working** | Shape, artistic, fill/finder/background, round dots, quiet zone, logo shape/scale/padding controls exist. ([components/studio/style-controls.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/style-controls.tsx), [components/studio/logo-uploader.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/logo-uploader.tsx), [lib/presets.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/presets.ts)) |
| ScanCheck automatic on download with failure guidance; no manual Check | **Partial/broken vs product** | A manual “Check QR” exists and export reruns a strict check; failure blocks export and shows notes. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx), [lib/render/export.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/render/export.ts)) |
| Landing hero/steps/template/use cases/free basics/footer | **Partial** | Studio and example gallery, FAQ, footer exist; no explicit 3-step block or free-basics section was verified. ([app/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/page.tsx), [components/landing/faq-section.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/landing/faq-section.tsx)) |
| `/templates` categories/filter/sort/favourites | **Missing/different** | Implemented `/gallery` with use-case filter and no favourites or sort. ([app/gallery/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/gallery/page.tsx), [components/catalog/catalog-gallery.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/catalog/catalog-gallery.tsx)) |
| Pricing packs and Free vs Pro table | **Partial/different** | Free/Clean QR/Pro tiers and comparison table exist; no credit packs or Free vs Pro-only table. ([app/pricing/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/pricing/page.tsx), [lib/entitlements.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/entitlements.ts)) |
| Seven guides and old-URL redirects | **Partial** | Seven use-case pages exist; no old-URL redirect mappings or `/guides/[use-case]` routes were found. ([lib/catalog.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/catalog.ts), [app/](/C:/Users/hp/Desktop/Projects/qr_maker/app)) |
| Terms, Privacy, Contact, Refunds | **Partial** | Terms and Privacy exist; no Contact or separate Refunds page found. ([app/privacy/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/privacy/page.tsx), [app/terms/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/terms/page.tsx)) |
| 24 templates / 10 dot styles / 6 corner eyes | **Partial** | Seven built-in catalog templates, five standard shapes, three artistic styles, and classic/collection frames exist. ([lib/catalog.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/catalog.ts), [lib/presets.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/presets.ts), [lib/frame-kinds.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/frame-kinds.ts)) |
| Cat/print kit | **Partial** | Cat mascot variants are neutral/happy/sad, not five moods; one 404 and preview/scan usage exist. Print-kit ZIP and 17-frame collection are implemented. ([components/brand/cat-mascot.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/brand/cat-mascot.tsx), [lib/render/kit-export.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/render/kit-export.ts), [lib/frame-collection.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/frame-collection.ts)) |
| Free/paid export rights and formats | **Working/different** | Free 100/200/1000px watermarked PNG; Clean QR PNG/JPG/SVG, custom up to 4096; Pro adds PDF, artistic styles, premium frames and kit ZIP. ([lib/entitlements.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/entitlements.ts), [components/studio/export-dialog.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/export-dialog.tsx)) |
| Credit packs/180-day balance/one-key unlock | **Missing/different** | Current model is one-time Clean QR/Pro licences, not credit packs or 180-day credit expiry. ([lib/entitlements.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/entitlements.ts), [app/pricing/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/pricing/page.tsx)) |
| Browser-only saved designs in v1 | **Missing** | No saved-design UI or browser design collection found; URL sharing exists. ([components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx)) |
| Later accounts/photo/Japanese/Chinese/API/MCP/animated QR | **Missing** | No implementation was found for these later items. |

## 7. Payments and data

- Entitlements are client-usable configuration with Free/Clean QR/Pro, and server/API routes also validate plans and licence state. ([lib/entitlements.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/entitlements.ts), [app/api/payments/license/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/payments/license/route.ts))
- Dodo checkout returns a hosted URL; pending orders and idempotency keys are stored in Neon; return URL does not itself grant access. ([app/api/payments/checkout/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/payments/checkout/route.ts), [lib/dodo/store.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/dodo/store.ts))
- License key is SHA-256-hashed by the server code and only the hash is queried/stored for delivery records; raw key is retained in browser localStorage. ([lib/dodo/license-key-hash.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/dodo/license-key-hash.ts), [lib/license.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/license.ts), [migrations/0002_dodo_payments.sql](/C:/Users/hp/Desktop/Projects/qr_maker/migrations/0002_dodo_payments.sql))
- Neon tables include orders, refunds, license grants, webhook events, plus Better Auth/admin/catalog/audit tables. ([migrations/0001_admin_foundation.sql](/C:/Users/hp/Desktop/Projects/qr_maker/migrations/0001_admin_foundation.sql), [migrations/0002_dodo_payments.sql](/C:/Users/hp/Desktop/Projects/qr_maker/migrations/0002_dodo_payments.sql))
- The signed webhook transaction claims each event by webhook ID, updates payment/refund status, and mirrors/revokes grants. ([app/api/payments/webhook/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/payments/webhook/route.ts), [lib/dodo/webhook.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/dodo/webhook.ts))
- Full/partial refunds: full refund events revoke grants; partial refund webhooks are ignored. ([lib/dodo/webhook.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/dodo/webhook.ts), [lib/dodo/reconcile.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/dodo/reconcile.ts))
- QR payload text, logos, generated images and scan history do not go through QR/payment application APIs. They remain in memory/browser except that payload text is placed in URL state and in share-link requests/opened URLs. ([components/studio/logo-uploader.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/logo-uploader.tsx), [lib/url-state.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/url-state.ts), [app/privacy/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/privacy/page.tsx))
- Payment checkout sends plan/idempotency/order metadata to Dodo, and license restore sends the raw licence key plus optional payment ID to Qora’s license API. ([app/api/payments/checkout/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/payments/checkout/route.ts), [app/api/payments/license/route.ts](/C:/Users/hp/Desktop/Projects/qr_maker/app/api/payments/license/route.ts))
- Dodo receives licence and payment data via the provider SDK/webhook; exact provider payload fields beyond opened code are **unverified**.

## 8. Conflicts

| Conflict | Evidence |
|---|---|
| Manual vs automatic ScanCheck | PRODUCT says no manual Check and automatic at download; code exposes Check QR and also reruns export check. ([PRODUCT.md](/C:/Users/hp/Desktop/Projects/qr_maker/PRODUCT.md), [components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx)) |
| `/templates` vs `/gallery` | PRODUCT specifies `/templates`; code implements `/gallery` and no redirect. ([PRODUCT.md](/C:/Users/hp/Desktop/Projects/qr_maker/PRODUCT.md), [app/gallery/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/gallery/page.tsx)) |
| Credits vs paid licence tiers | PRODUCT specifies credit packs, expiry and unlock-by-content; code has paid plans and local licence keys. ([PRODUCT.md](/C:/Users/hp/Desktop/Projects/qr_maker/PRODUCT.md), [lib/entitlements.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/entitlements.ts)) |
| Font `goeist` vs `Geist` | DESIGN specifies `goeist`; code loads Next Geist and Geist Mono. ([DESIGN.md](/C:/Users/hp/Desktop/Projects/qr_maker/DESIGN.md), [app/layout.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/layout.tsx)) |
| No gradients/decoration vs leftovers | DESIGN forbids gradients and decorative animation; admin login uses radial gradients and UI/editor support has gradient utilities. ([DESIGN.md](/C:/Users/hp/Desktop/Projects/qr_maker/DESIGN.md), [app/admin/login/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/admin/login/page.tsx), [components/admin/catalog-editor.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/admin/catalog-editor.tsx)) |
| Mobile preview-first vs source order | DESIGN says mobile preview first; studio source order is content, preview, then controls, though fixed download/check bar is mobile-specific. ([DESIGN.md](/C:/Users/hp/Desktop/Projects/qr_maker/DESIGN.md), [components/studio/create-studio.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/studio/create-studio.tsx)) |
| Five cat moods vs 3 variants | ROADMAP specifies neutral curious, happy, checking, sad, wink; implemented SVG variants are neutral/happy/sad. ([ROADMAP.md](/C:/Users/hp/Desktop/Projects/qr_maker/ROADMAP.md), [components/brand/cat-mascot.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/components/brand/cat-mascot.tsx)) |
| Product counts vs implementation counts | PRODUCT targets 24 templates, 10 dot styles, 6 eyes, 30 future styles; code has 7 templates, 5 shapes and 3 artistic styles. ([PRODUCT.md](/C:/Users/hp/Desktop/Projects/qr_maker/PRODUCT.md), [lib/catalog.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/catalog.ts), [lib/presets.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/presets.ts)) |
| Page names/guide routes | PRODUCT expects `/guides/[use-case]`, redirect old URLs, Contact and Refunds; code has direct `/qr-code-for-*` pages and no redirects/contact/refunds. ([PRODUCT.md](/C:/Users/hp/Desktop/Projects/qr_maker/PRODUCT.md), [lib/catalog.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/catalog.ts), [app/](/C:/Users/hp/Desktop/Projects/qr_maker/app)) |

## 9. Quality

| Check | Result |
|---|---|
| `npm test` | **Failed**: 26 files passed, 1 failed; 177 tests passed, 1 failed. Failure: `tests/scan.test.ts` “decodes all shape and artistic styles…” timed out after 5000ms. ([tests/scan.test.ts](/C:/Users/hp/Desktop/Projects/qr_maker/tests/scan.test.ts)) |
| `npx tsc --noEmit` | **Passed**: exit 0, no diagnostics. |
| `npm run lint` | **Passed with warnings**: exit 0, 4 unused-variable warnings in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; no lint errors. |
| `npm run build` | **Passed**: Next.js 16.5.0 compiled and generated 31 static pages/routes; metadataBase warning used localhost fallback. ([next.config.ts](/C:/Users/hp/Desktop/Projects/qr_maker/next.config.ts)) |

Physical phone scans and print QA are **unverified**.

## 10. Risks and open questions

- `npm test` has a real timeout in the broad all-style ScanCheck test, not a code assertion failure; rerun/test isolation behavior is **unverified** beyond this audit run. ([tests/scan.test.ts](/C:/Users/hp/Desktop/Projects/qr_maker/tests/scan.test.ts))
- Build passes but reports metadataBase fallback to `localhost:3000`; public SEO/social metadata needs `NEXT_PUBLIC_SITE_URL`/hosting configuration. ([app/layout.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/layout.tsx), [.env.example](/C:/Users/hp/Desktop/Projects/qr_maker/.env.example))
- Privacy, terms and refund behavior are explicitly draft/pre-launch; operator contact and hosting-provider notice details are missing. ([app/privacy/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/privacy/page.tsx), [app/terms/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/terms/page.tsx))
- Shared design URLs expose payload text to the web server/request history and recipients; logos stay local. ([app/privacy/page.tsx](/C:/Users/hp/Desktop/Projects/qr_maker/app/privacy/page.tsx), [lib/url-state.ts](/C:/Users/hp/Desktop/Projects/qr_maker/lib/url-state.ts))
- Live Dodo configuration, real refunds, upgrade/refund edge cases, double-charge behavior, Dodo entitlement delivery, and database migration on live data are **unverified**.
- The worktree is already heavily modified/deleted; this audit created only [docs/CONTEXT.md](/C:/Users/hp/Desktop/Projects/qr_maker/docs/CONTEXT.md). Reverting or distinguishing baseline changes was outside scope.
- README references removed planning docs and older product/currency details; it is stale relative to the current `PRODUCT.md`/`ROADMAP.md` hierarchy. ([README.md](/C:/Users/hp/Desktop/Projects/qr_maker/README.md), [PRODUCT.md](/C:/Users/hp/Desktop/Projects/qr_maker/PRODUCT.md))
- 360px/768px/1440px visual QA, keyboard WCAG AA audit, and phone/print ScanCheck are **unverified**.
