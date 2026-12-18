# QR Studio Owner Admin Console — Implementation Plan

**Status:** Catalog MVP implemented and locally verified on 2026-12-18 (see `DECISIONS.md` and `QR-STUDIO-ROADMAP.md`). Owner auth, catalog editor, versioning, audit history, cache invalidation, and public integration are complete. Product/price management, aggregate analytics, backup/restore rehearsal, full browser/mobile accessibility walkthrough, physical print/phone QA, and production credential handoff remain open.

**Placement:** New Step 14 in `QR-STUDIO-ROADMAP.md`, after the public catalog foundation (Step 12) and launch basics (Step 13), before AI and payments.  
**Purpose:** Let the product owner maintain catalog and business content through a secured dashboard instead of editing and redeploying source for routine changes.

## 1. Product decision and boundary

Build a private, owner-operated admin console, not a customer account system or a general-purpose CMS. The initial admin role is a single owner; the data model may allow additional named roles later, but do not build a role-management product until there is a real need.

The admin console may manage QR Studio's own:

- Built-in presets, catalog templates, and print-kit definitions.
- Public titles, descriptions, categories, CTA labels, SEO text, and product copy.
- Product and tier display configuration after the payment/entitlement model is implemented.
- Aggregate, privacy-safe business and operational metrics.

It must never manage or persist a customer's generated QR, payload, uploaded logo, Wi-Fi credentials, or per-code scan history. QR creation, rendering, logo processing, and ScanCheck remain in the browser. The customer flow stays anonymous and does not require an account.

**Storage change:** The current public studio needs no database. The admin feature requires durable storage for catalog and business configuration only. Select the database and authentication providers before implementation; this plan deliberately does not choose a vendor.

## 2. Scope: add vs. defer vs. exclude

| Priority | Include |
|---|---|
| Admin MVP | Private login; owner-only authorization; dashboard shell; searchable catalog and preset list; structured create/edit forms; draft, published, and archived states; preview using the existing renderer; required ScanCheck before publish; audit history; rollback to a prior published version. |
| Before taking payments | Structured product/tier copy and prices synchronized with the configured provider products; entitlement-safe updates; order/payment summaries and provider references after payment integration; no card or bank data in QR Studio. |
| After launch, only when useful | Aggregate conversion and usage trends, content editing for use-case pages, feedback triage, limited operational health indicators, and allowlisted feature switches. Establish privacy, retention, and consent rules first. |
| Explicitly exclude | Customer accounts and saved projects; customer QR/payload/logo management; QR scan analytics by code; dynamic redirects; arbitrary HTML/JavaScript; raw SQL or database-console access; unrestricted JSON editing; payment credentials/secrets in the UI; in-dashboard refunds until provider workflows are implemented and tested; bulk customer QR generation. |

Do not build a drag-and-drop page builder, a full CRM, staff invitations/permissions, or a marketing-automation system in the first admin release. Routine catalog and copy changes should be no-code; changes to renderer algorithms, security policy, payment verification, and entitlement rules remain code-reviewed engineering changes.

## 3. Admin information architecture

Keep admin routes separate from public navigation and the QR studio.

| Route | Responsibility | Release |
|---|---|---|
| `/admin/login` | Owner sign-in; no public sign-up or password-reset disclosure. | MVP |
| `/admin` | Summary of catalog status, recent changes, pending drafts, and privacy-safe operational health. | MVP |
| `/admin/catalog` | Search/filter built-in templates and presets by type, status, and use case. | MVP |
| `/admin/catalog/new` and `/admin/catalog/[id]` | Create/edit structured catalog entries, preview, scan-check, publish, archive, and restore versions. | MVP |
| `/admin/products` | Manage approved product descriptions and display prices; changes cannot unlock features. | Before payments |
| `/admin/analytics` | Aggregate funnels and scan-check totals only, if privacy-friendly analytics is approved. | Post-launch |
| `/admin/audit-log` | Search administrative changes and version history. | MVP |
| `/admin/settings` | Non-secret, allowlisted business settings and deployment health links. Never expose provider credentials. | Later |
| `/admin/orders` | Read-only order status, provider reference, amount, and timestamps after payment integration. | After payments |

### Main catalog editor flow

1. Choose a catalog entry type (preset, use-case template, or print kit).
2. Edit validated fields: name, slug, category, description, CTA, payload type/default example, `StyleSettings`, frame, and supported output/layout options.
3. Preview a representative, non-sensitive example in the browser using `buildRenderPlan()` and the existing renderers.
4. Run ScanCheck in the browser. Display contrast and full/50%/25%/blur results, and actionable remediation.
5. Save as draft, or publish only after validation passes. Archiving removes it from public listings but does not break already-downloaded static QR codes.
6. Record the change and retain the prior published version for rollback.

## 4. Data and application architecture

### Suggested records

- **CatalogEntry:** stable ID, kind, slug, title, description, category, status, sort order, structured style/payload defaults, supported layouts, schema version, and created/updated timestamps.
- **CatalogVersion:** catalog entry ID, version number, immutable published snapshot, actor, timestamp, and scan-check evidence (tested sample, contrast, individual decode outcomes, renderer/schema version).
- **ProductOffer:** stable product key, public name/copy, currency/price, availability, and provider product identifiers once checkout is integrated. It must not be the authority for payment verification.
- **AdminIdentity:** provider identity and explicit admin role; provisioned privately, never self-registered.
- **AdminAuditEvent:** actor, action, entity type/ID, timestamp, request correlation ID, and a redacted before/after summary. Append-only.
- **AggregateMetric:** optional daily totals/funnel counts; no raw payload, generated image, logo, or per-QR identifier.

Use schema migrations and a managed durable store selected at implementation time. The server is the only layer allowed to read/write admin records. Public catalog reads can be cached; every publish/unpublish operation must invalidate the affected public route/data cache. Keep entitlement decisions in `lib/entitlements.ts` when it is implemented; the admin UI may edit allowlisted business data but must not replace entitlement logic.

### Proposed code layout

```text
app/
  admin/
    login/page.tsx
    layout.tsx
    page.tsx
    catalog/page.tsx
    catalog/new/page.tsx
    catalog/[id]/page.tsx
    products/page.tsx
    audit-log/page.tsx
    analytics/page.tsx          # only after privacy/analytics approval
    orders/page.tsx              # only after payment integration
components/
  admin/
    admin-nav.tsx
    catalog-table.tsx
    catalog-editor.tsx
    catalog-preview.tsx
    publish-checklist.tsx
lib/
  admin/
    auth.ts                     # server-only authorization
    catalog-schema.ts           # runtime validation for persisted records
    catalog-service.ts          # authenticated operations and versioning
    audit-service.ts
  server/
    db.ts                       # server-only database client
    repositories/                # server-only data access
tests/
  admin/                         # authorization, validation, version, publish tests
```

Treat this as a target structure, not a requirement to create every file at once. Follow the installed Next.js documentation and current project patterns before selecting Server Actions, Route Handlers, or the database/auth adapters.

## 5. Security, privacy, and scan-safety requirements

- Protect the admin layout **and every read/write operation** with server-side authorization. Hiding links or checking access only in client components is insufficient.
- No public admin registration. Provision the initial owner securely. Use secure, HTTP-only, same-site session cookies; rate-limit login attempts; require MFA if the selected provider supports it.
- Keep database/service credentials, AI keys, and payment secrets in server-side environment configuration or the hosting secret store. Never return them to the browser or store them as editable admin fields.
- Validate and authorize every mutation on the server. Use allowlisted fields and bounded text/slug/style values; reject unknown or invalid fields. Escape rendered content and never render admin-entered raw HTML.
- Keep audit events append-only and redact credentials, payloads, and other sensitive values. Do not log request bodies containing user QR content.
- Preview and ScanCheck use only a fixed, public, non-sensitive sample payload. Enforce the publish gate in the UI and record its evidence; the server must independently validate the saved schema and publishing state.
- Preserve the RenderPlan rule: every visual QR/template feature is rendered through `buildRenderPlan()` and the existing Canvas/SVG renderers, not custom drawing in admin components.
- A published preset/template must pass contrast >= 4:1 and decode at full, 50%, 25%, and 1px blur before publication. Physical phone/print QA is still required before shipping presets to customers.
- A database outage must not affect browser-only QR generation or existing downloaded QR codes. Define backups, restore procedure, and rollback before launch.
- Share-link handling must not be widened by admin work: never put credentials, user logos, or user payloads into admin records or logs.

## 6. Implementation phases and executable work

Do not start this work before Steps 11–13 are complete. Keep the work on a separate admin phase; do not combine it with AI or payments.

### Phase A — Decisions and foundations

- [ ] **A1.** Select the managed database, authentication provider, deployment-compatible connection strategy, and migration tool; document cost, backups, environment setup, and local development procedure. *(Neon Postgres + Better Auth selected; migrations and local setup are documented in `README.md`; backup/restore rehearsal and hosting-cost review remain open.)*
- [x] **A2.** Define the catalog record schema, version snapshots, allowed style values, publication states, admin identity provisioning, and audit event format.
- [x] **A3.** Add server-only database/auth modules and migration scripts; add tests proving no database credential is imported into client bundles. *(`server-only` modules plus a production build guard against client imports; authorization tests cover the admin boundary.)*

### Phase B — Admin access and shell

- [x] **B1.** Add `/admin/login` and the protected admin layout/navigation without exposing admin links in public navigation.
- [x] **B2.** Enforce owner authorization on every admin server operation; reject anonymous and non-admin access to pages and mutations.
- [x] **B3.** Add session expiration, logout, login rate limiting, safe errors, and audit events for successful/failed access as supported by the chosen auth provider. *(8-hour DB sessions, logout, sign-in rate limiting, and safe errors are verified; owner provisioning/reset is audited. Individual sign-in attempts are not written to `admin_audit_event`.)*

### Phase C — Catalog management

- [x] **C1.** Add catalog list/search/filter and structured create/edit forms for presets, templates, and print-kit entries.
- [x] **C2.** Add browser preview through `buildRenderPlan()` and the existing renderers, using only fixed public test payloads.
- [x] **C3.** Add the ScanCheck publish checklist; block publication on invalid schema, contrast below 4:1, or any required decode failure.
- [x] **C4.** Add draft/published/archived states, immutable published snapshots, audit history, rollback, and cache invalidation.
- [x] **C5.** Replace hard-coded public catalog/preset reads with the catalog service while preserving a safe public read path and browser-only QR generation.

### Phase D — Business operations and release gates

- [x] **D1.** Add the overview and audit log with catalog counts, draft/publish health, and recent admin changes; do not display customer QR data.
- [ ] **D2.** After the Dodo payment/entitlement phase defines product IDs and price display, add structured product/price display management. Keep provider verification and entitlement enforcement in server code.
- [ ] **D3.** After analytics privacy/consent decisions, add aggregate metrics only; verify that no payload, logo, QR image, or per-code scan event is collected.
- [ ] **D4.** Add database backup/restore and migration rollback runbooks; complete authorization, input-validation, audit-redaction, and publish-gate tests. *(Test coverage is complete; backup/restore and rollback runbooks remain pending.)*
- [ ] **D5.** Perform admin browser/mobile accessibility checks, production-like auth tests, published-template phone/print QA, and an owner walkthrough before enabling the console in production. *(Production-like auth and full lifecycle runtime smoke tests pass; browser/mobile walkthrough, physical print QA, and owner walkthrough remain pending.)*

### Dependencies

1. Step 12 establishes the catalog fields and public template types.
2. Step 13 establishes deployment, privacy/legal basics, and launch operations.
3. Phase A blocks all persisted admin features.
4. Phase B blocks catalog mutations.
5. Phase C creates the data needed by Phase D.
6. Payment product administration depends on the later payment and entitlement phase. Orders/refunds remain provider-managed until dedicated integrations are tested.

## 7. Acceptance criteria

- An unauthenticated visitor cannot access admin data or invoke admin mutations; no public sign-up path exists.
- The owner can create, edit, preview, publish, unpublish/archive, and restore a built-in catalog entry without source edits or redeploying the app.
- The public gallery reflects published changes and never exposes drafts; publish/unpublish cache behavior is verified.
- A schema-invalid, low-contrast, or undecodable entry cannot be published through the normal admin workflow. The editor shows failed checks and corrective guidance.
- Every mutation creates an audit record and retains enough prior version data for rollback.
- The admin can change approved product copy/configuration without changing entitlement code or granting access by editing client-side state.
- No admin route or record contains a customer's QR payload, logo, generated image, or credentials. Verify with tests and an inspection of logs/network requests.
- Admin database/auth failures do not break public static QR creation or already-downloaded codes.
- Tests cover authorization, validation, state transitions, publication gate, version rollback, cache invalidation, and audit redaction. Run the project-required test, type-check, lint, and build commands.
- Before customer launch: database restore is rehearsed; admin access and recovery are documented; published designs pass automated and real-device scan checks.

## 8. Requirement mapping

| Requirement | Plan coverage | Evidence when implemented |
|---|---|---|
| ADM-REQ-001 Private access | Phases A-B; acceptance 1 | Admin auth module, protected routes/actions, auth tests |
| ADM-REQ-002 No-code catalog operations | Phase C; acceptance 2-3 | Admin catalog pages/forms and public catalog reads |
| ADM-REQ-003 Scan-safe publishing | C2-C3; acceptance 4 | Browser preview, ScanCheck gate, publish tests |
| ADM-REQ-004 Safe content states | C4; acceptance 3 and 5 | Versioned catalog records, audit history, rollback tests |
| ADM-REQ-005 Business configuration | D2; acceptance 6 | Product admin UI; server-owned prices and entitlements |
| ADM-REQ-006 Privacy-safe operations | D1 and D3; acceptance 7-8 | Aggregate-only dashboard and privacy/data-flow tests |
| ADM-REQ-007 Accountability | B3, C4, D1; acceptance 5 | Append-only audit records and redaction tests |
| ADM-REQ-008 Structured editing only | A2, C1, D4; acceptance 4 and 7 | Runtime schemas, bounded form inputs, validation tests |

## 9. Decisions to resolve before implementation

- Database and auth provider, backup/restore facilities, and production/local environment strategy.
- Whether a second admin user is needed; default is one owner account and no staff roles.
- Which aggregate analytics provider and consent policy, if any; default is no analytics until approved.
- When product prices become editable and how admin changes stay synchronized with Dodo Payments product identifiers (the four fixed INR/USD Pro/Kit products).
- Whether feedback submissions belong in this console; default is to keep feedback out until retention and privacy requirements are defined.
