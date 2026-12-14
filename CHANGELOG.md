# Changelog

All notable changes to `resume-prism` are documented in this file.

## [1.1.0] - 2026-12-14

### Added
- **Step 1 · 15-Minute Zero-Upload Self-Audit Entry (`docs/index.html`, `docs/app.js`):** Added a prominent top-level mode switcher (`Audit My Own Resume (Zero Upload)` vs `Explore 4 Before/After Demos`), drag-and-drop `.md` / `.txt` / `.json` (JSON Resume) dropzone, `Quick 1–3 Bullet Check` and `Full Resume Template` starter loaders, optional Target JD box, and explicit `100% client-side in your browser — zero server storage` privacy indicator.
- **Step 2 · Interactive Per-Bullet Interrogation & Live Rewrite Workbench (`src/workbench.ts`, `src/engine/probes.ts`, `docs/app.js`):**
  - Added **"Drill & Revise Bullet / 开始模拟拷打 & 当场改实"** on every flagged bullet with an interactive 3-tier probe stepper (`L1 Ownership -> L2 Constraint & Trade-off -> L3 Failure Mode & Metric Causality`) and proof checkboxes (*"I narrowed scope to my exact slice"*, *"Cut ungrounded claim"*, *"I can state the denominator & baseline"*).
  - Added live inline bullet editing (`applyInlineBulletRevision` & `inspectSingleBullet`) that re-runs the deterministic scanner as you type so red risk flags visibly turn green (`within-ceiling`) without leaving the workbench or losing focus.
  - Added 1-click local exports + live preview for **`revised-resume.md`** (`exportRevisedResumeMarkdown`) and **`interview-defense-cheatsheet.md`** (`buildInterviewDefenseCheatsheet`).
- **Step 3 · Post-Audit Next Steps & Calibration Card (`src/workbench.ts`, `docs/app.js`):** Added direct deep-link drills into `Interview Compass` (`Domain C` metrics causality, `Domain H` attribution & integrity, matched role + stage), 1-click **"Copy Sanitized Diagnostic Packet / 复制脱敏诊断摘要"** (`buildSanitizedDiagnosticPacket` with PII redaction for 1v1 human mentor / promo calibration reviews), and `https://liyuk.com` FIELD NOTES & methodology links.
- **Tests & Bilingual Verification (`tests/workbench-and-exports.test.ts`):** Added unit tests covering inline revision re-scoring, Markdown/JSON Resume editing, `revised-resume.md` export, `interview-defense-cheatsheet.md` generation, and PII-sanitized packet output across `zh-CN` and `en` (15/15 passing).

## [1.0.0] - 2026-12-14

### Added
- **Five Reader Spectra Diagnostic Engine (`src/engine/lenses.ts`):** Refracts Markdown, plaintext, and `resume.json` drafts across `HR / Initial Screener`, `Fundamentals Interviewer`, `Cross-Check Interviewer`, `Direct Hiring Manager`, and `Skip-Level Leader` — with zero composite 0–100 score and zero hire/reject verdict.
- **Stage & Context Calibration (`src/catalog.ts`):** Full support for `Intern`, `Campus / New Grad`, `Mid-Senior IC`, and `Engineering Manager`, plus explicit `Non-Linear / Gap History` and `Hobby-to-Pro Crossover` reality-check modes.
- **Deterministic Anti-AI-Bloat & Metric-Provenance Scanner (`src/engine/scanner.ts`):** Bilingual `zh-CN` / `en` rules catching solo-hero attribution inflation ("we -> I"), denominator-free metrics (with honest qualitative/stability fallbacks), execution logs vs. business value chains, stage mismatches, AI clichés, section bloat, `Keep / Narrow / Cut` triage, and the 20%–30% editing ceiling.
- **3-Tier Cascading Probe Generator ("Video Player Test", `src/engine/probes.ts`):** Generates progressive `L1 Context & Ownership -> L2 Constraint & Alternative Considered -> L3 Failure Mode & Metric Causality` trees with domain mechanism packs while reminding authors to keep deep trade-offs off the resume page.
- **Static `interview-compass` Bridge (`src/bridge/interview-compass.ts`):** Maps findings directly to verified `Liyuk/interview-compass` `A–H` capability domains (highlighting Domain `C` metrics causality and Domain `H` attribution/integrity/boundaries), `1–4` evidence anchor mirrors, live bilingual URLs, and an exportable Defense Brief.
- **CLI & Read-Only MCP Server (`bin/resume-prism.mjs`):** `analyze`, `probes`, `compare`, `build-demo`, and stdio JSON-RPC `mcp` mode (`initialize`, `tools/list`, `tools/call`), plus portable agent skill `skills/resume-prism/SKILL.md`.
- **Zero-Upload Bilingual Browser Workbench (`docs/`):** Static GitHub Pages workbench with instant `中文 / EN` toggle, 4 `Seed=20261214` presets with Before/After diff mode, local `FileReader` loading, and live client-side diagnostics.
