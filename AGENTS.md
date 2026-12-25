<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# Qora project rules

Follow the current phase in `ROADMAP.md`; do not start later phases. `docs/CONTEXT.md` is a dated code audit; if it disagrees with the code, trust the code. Read `PRODUCT.md` before any feature task and `DESIGN.md` before any UI task. Older planning docs are in `docs/archive/`;
do not follow their visual or layout instructions.

## Never break
- QR rendering, logo processing and ScanCheck run in the browser. Never upload payloads or logos, and never put payloads in URL query strings.
- Error correction level H. Quiet zone of at least 4 modules.
- All drawing goes through `buildRenderPlan()`; UI components never draw.
- The preview stays watermarked until that content is unlocked; the free export is a watermarked 256px PNG (applies from Phase 7).
- Keep existing ScanCheck thresholds; a failed check never downloads silently.
- Do not change payment, licence, entitlement, admin, database or env code in design tasks.

## How to work
- Act as a senior product designer and frontend engineer.
- One screen or component group per task. Plan first, wait for approval.
- Add missing shadcn components yourself (`npx shadcn@latest add <name>`). Ask before other packages.
- Before saying done: `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- Report what changed and what you did not test (phone scans, print).