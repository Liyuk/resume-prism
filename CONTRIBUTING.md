# Contributing to `resume-prism`

Thank you for helping improve `resume-prism`! Every contribution must preserve the project's core invariants and deterministic architecture.

## Non-Negotiable Principles

1. **Zero 0–100 Composite Score & Zero Hire Verdict:** Never collapse the 5 reader lenses (`HR/Screener`, `Fundamentals`, `Cross-Check`, `Direct HM`, `Skip-Level`) into a single grade or pass/fail badge.
2. **Zero 1-Click Ghostwriting:** Never add LLM-generated or template-rewritten bullets. All guidance must remain `Keep / Narrow / Cut` triage + human calibration prompts.
3. **100% Local / Zero Upload / Zero External CDN:** Browser features must execute strictly client-side with zero external network calls or telemetry. Vendored PDF runtime files live under `docs/vendor/pdfjs/`.
4. **Browser-Portable Core (`src/`):** Keep `src/**/*.ts` free of `node:*` imports and compatible with `erasableSyntaxOnly: true` so every file runs natively on Node 24 AND compiles cleanly to `docs/lib/` via `tsconfig.demo.json`.

## Local Development Workflow

Requires **Node.js >= 24.0.0**.

```bash
git clone https://github.com/Liyuk/resume-prism.git
cd resume-prism
npm ci

# Run the full verification gate
npm run typecheck
npm test
npm run build:demo
npm pack --dry-run
```

### Adding or Tuning Scanner Rules

1. Add or refine bilingual (`zh-CN` + `en`) deterministic rules in [`src/engine/scanner.ts`](./src/engine/scanner.ts) and [`src/parser.ts`](./src/parser.ts).
2. Avoid real candidate PII in fixtures or tests — use synthetic examples only.
3. Add a focused regression test in `tests/` (using `node:test`) covering both false-positive prevention and true-positive detection.
4. Run `npm run build:demo` so `docs/lib/` and `docs/data/seed-snapshot.json` stay in sync with `src/`.

### PDF Extraction & Workbench Changes

- Coordinate-based PDF reconstruction lives in [`src/pdf.ts`](./src/pdf.ts).
- Static browser ESM & worker assets (`pdf.min.mjs`, `pdf.worker.min.mjs`) are copied from `node_modules/pdfjs-dist/legacy/build/` into `docs/vendor/pdfjs/` by `npm run build:demo`.
- Do not add external font CDNs, analytics scripts, or third-party CSS frameworks to `docs/`.
- For UI changes, verify the static workbench locally (`npx http-server docs` or `python3 -m http.server`) in both `?lang=en` and `?lang=zh` with zero console errors.

## Pull Request Checklist

- [ ] `npm run typecheck` passes with zero errors
- [ ] `npm test` passes (100% passing)
- [ ] `npm run build:demo` has been run and updated `docs/lib/` / `docs/data/` / `docs/vendor/pdfjs/` artifacts are committed
- [ ] `npm pack --dry-run` succeeds cleanly with no test/screenshot/workflow leaks
- [ ] No PII, API keys, or external CDN references were added
