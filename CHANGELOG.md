# Changelog

All notable changes to `resume-prism` are documented in this file.

## [1.0.0] - 2026-12-14

### Added
- **Five Reader Spectra Diagnostic Engine (`src/engine/lenses.ts`):** Refracts Markdown, plaintext, and `resume.json` drafts across `HR / Initial Screener`, `Fundamentals Interviewer`, `Cross-Check Interviewer`, `Direct Hiring Manager`, and `Skip-Level Leader` — with zero composite 0–100 score and zero hire/reject verdict.
- **Stage & Context Calibration (`src/catalog.ts`):** Full support for `Intern`, `Campus / New Grad`, `Mid-Senior IC`, and `Engineering Manager`, plus explicit `Non-Linear / Gap History` and `Hobby-to-Pro Crossover` reality-check modes.
- **Deterministic Anti-AI-Bloat & Metric-Provenance Scanner (`src/engine/scanner.ts`):** Bilingual `zh-CN` / `en` rules catching solo-hero attribution inflation ("we -> I"), denominator-free metrics (with honest qualitative/stability fallbacks), execution logs vs. business value chains, stage mismatches, AI clichés, section bloat, `Keep / Narrow / Cut` triage, and the 20%–30% editing ceiling.
- **3-Tier Cascading Probe Generator ("Video Player Test", `src/engine/probes.ts`):** Generates progressive `L1 Context & Ownership -> L2 Constraint & Alternative Considered -> L3 Failure Mode & Metric Causality` trees with domain mechanism packs while reminding authors to keep deep trade-offs off the resume page.
- **Static `interview-compass` Bridge (`src/bridge/interview-compass.ts`):** Maps findings directly to verified `Liyuk/interview-compass` `A–H` capability domains (highlighting Domain `C` metrics causality and Domain `H` attribution/integrity/boundaries), `1–4` evidence anchor mirrors, live bilingual URLs, and an exportable Defense Brief.
- **CLI & Read-Only MCP Server (`bin/resume-prism.mjs`):** `analyze`, `probes`, `compare`, `build-demo`, and stdio JSON-RPC `mcp` mode (`initialize`, `tools/list`, `tools/call`), plus portable agent skill `skills/resume-prism/SKILL.md`.
- **Zero-Upload Bilingual Browser Workbench (`docs/`):** Static GitHub Pages workbench with instant `中文 / EN` toggle, 4 `Seed=20261214` presets with Before/After diff mode, local `FileReader` loading, and live client-side diagnostics.
