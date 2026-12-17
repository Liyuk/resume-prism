# Repository Contract (`resume-prism`)

Bilingual (`zh-CN` / `en`), zero-upload, deterministic resume diagnostic engine, CLI, MCP server, and static GitHub Pages workbench.

## Architecture Map

| Module | Responsibility | Do Not Duplicate Or Violate |
| --- | --- | --- |
| `src/types.ts` | Canonical types for 5 lenses, scanner rules, triage, 3-tier probes, and `interview-compass` bridge | Never add `overallScore`, `hireVerdict`, or `rewrittenResume` fields |
| `src/catalog.ts` | Stage profiles (`intern`, `campus`, `mid-senior`, `em`), 6 `interview-compass` audience roles, exact `A–H` domain/leaf registry | Keep `compassStageId`, `roleId`, and domain/leaf IDs synchronized with `Liyuk/interview-compass` |
| `src/parser.ts` | Markdown/plaintext + `resume.json` parser, metric provenance token extractor, JD & compliance alignment | Keep browser-portable (zero `node:*` imports inside `src/`) |
| `src/pdf.ts` | Coordinate-based `(y, x)` PDF text & bullet reconstruction + local `pdfjs-dist` loader | Keep browser-portable; browser loads `./vendor/pdfjs/pdf.min.mjs`, Node loads `pdfjs-dist/legacy/build/pdf.mjs` |
| `src/engine/scanner.ts` | Deterministic bilingual detector for attribution inflation, denominator-free metrics, execution logs, stage mismatch, AI veneer, section bloat, non-linear & hobby checks, `Keep/Narrow/Cut` triage, and 20–30% ceiling | Never generate 1-click AI bullet rewrites |
| `src/engine/lenses.ts` | Five separate reader spectra (`HR`, `Fundamentals`, `Cross-Check`, `Direct HM`, `Skip-Level`) | Never collapse the 5 lenses into one composite number |
| `src/engine/probes.ts` | 3-tier cascading probes (`L1 Ownership -> L2 Mechanism/Alternative -> L3 Failure/Causality`) + domain mechanism packs | Remind users to keep trade-offs off the resume page |
| `src/bridge/interview-compass.ts` | Bilingual deep links (`zh/` vs EN root), `1–4` evidence anchor mirrors, Defense Brief builder | Verify all URLs match `Liyuk/interview-compass` `src/lib/routes.ts` and `taxonomy.ts` |
| `src/fixtures/seed-20261214.ts` | 4 synthetic engineering presets (`Seed=20261214`) with Before/After drafts | Keep deterministic across Node & browser |
| `bin/resume-prism.mjs` | Node 24 CLI (`analyze`, `probes`, `compare`, `build-demo`, read-only stdio `mcp`) with `.pdf` + `.md` + `.json` inputs | Maintain strict read-only behavior in `mcp` mode |
| `docs/` | Zero-CDN GitHub Pages workbench (`index.html`, `app.js`, `styles.css`, `lib/`, `vendor/pdfjs/`, `data/`, `screenshots/`, `.nojekyll`) | Track `docs/lib/`, `docs/vendor/pdfjs/`, and `docs/data/` so GitHub Pages on `main /docs` serves directly |

## Engineering Invariants

1. **Node 24 + Strict TypeScript (`erasableSyntaxOnly: true`):** Every `.ts` file inside `src/` must run natively in Node 24 AND compile cleanly to `docs/lib/` via `tsconfig.demo.json` with zero Node-specific dependencies.
2. **Zero External CDN / Local-Only PDF Runtime:** Only `pdfjs-dist` is declared in `"dependencies"`, and its static ESM (`pdf.min.mjs`) + worker (`pdf.worker.min.mjs`) are vendored directly under `docs/vendor/pdfjs/` so the workbench runs offline with zero external network requests.
3. **Zero Collection / Zero Upload:** The browser workbench runs 100% locally in client JS (`FileReader`/Web APIs + local `pdfjs-dist` worker).

## Verification Gate

Run before every commit or release:
```bash
npm run typecheck
npm test
npm run build:demo
npm pack --dry-run
```
