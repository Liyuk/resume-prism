# resume-prism

> **One resume, five distinct reader spectra — zero 0–100 scores, zero hire/reject verdicts, zero ghostwriting.**  
> Bilingual (`zh-CN` / `en`), 100% browser-local PDF & Markdown zero-upload diagnostic engine, Manuscript & Red-Pen editorial drill workbench, CLI, read-only MCP server, and static GitHub Pages app built on Node 24 + strict TypeScript.

[![CI](https://github.com/Liyuk/resume-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/Liyuk/resume-prism/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2d6a4f.svg)](./LICENSE)

**[Live Workbench (GitHub Pages)](https://liyuk.github.io/resume-prism/)** · **[中文工作台](https://liyuk.github.io/resume-prism/?lang=zh)** · **[中文说明](./README.zh-CN.md)** · **[Competitive Landscape](./docs/COMPETITIVE_LANDSCAPE.md)** · **[Upstream Reference: Interview Compass](https://liyuk.github.io/interview-compass/)**

---

## Why `resume-prism` Exists (15-Minute Red-Pen Pre-Flight Check)

Most resume tools optimize for a single blurry "employer" — returning an opaque **0–100 ATS score** or auto-rewriting bullets with AI prose. In real engineering hiring or promotion reviews, a resume passes through **five separate reader lenses** before an offer happens:

1. **HR / Initial Screener** — baseline keyword fit, career move rationale, and team supply-and-demand calibration.
2. **Fundamentals Interviewer** — whether mechanisms hold underneath resume keywords (the *"Video Player Test"*: codecs, multi-tab CPU/memory limits, virtualization, GC).
3. **Cross-Check Interviewer** — timeline integrity, *"We vs. I"* personal attribution, and metric baselines/denominators.
4. **Direct Hiring Manager** — immediate bottleneck fit and shifting from *Jira execution logs* to *Business Value Chain → Verifiable Tech Metric*.
5. **Skip-Level Leader** — headroom, decision boundaries, EM resource mobilization (people, budgets, hardware/compute), and crossover reality checks.

AI-rewritten resumes routinely pass an automated scorer while collapsing two follow-up questions deep in live interviews. `resume-prism` is designed as a **15-minute pre-application / pre-promo-review red-pen desk**: drop your local `.pdf` or `.md` resume, surface fragility before you send, drill your own bullets aloud, narrow ungrounded claims inline inside the **20%–30% editing ceiling**, and take the surviving claims straight into [`Liyuk/interview-compass`](https://liyuk.github.io/interview-compass/).

![Resume Prism Manuscript & Red-Pen Editorial Review Workbench](./docs/screenshots/hero.png)

---

## The 3-Step Real Job-Seeker Journey (`v1.2.0`)

1. **Step 1 · 100% Browser-Local PDF & Markdown Drop (`Audit My Own PDF / Markdown Resume`)**
   - Drag and drop **`.pdf`**, `.md`, `.txt`, or `.json` (JSON Resume), paste a full resume, or click **Quick 1–3 Bullet Check** + optional **Target JD**.
   - PDFs are parsed **100% locally in your browser** via self-hosted `pdfjs-dist` (`docs/vendor/pdfjs/`) with zero external CDNs and zero server uploads; coordinate-based `(y, x)` reconstruction restores reading order, section headers, and wrapped bullets before running the 5-lens scanner.
2. **Step 2 · Red-Pen Bullet Interrogation (`Drill & Revise Bullet`) & 1-Click Exports**
   - On every red-pen flagged bullet, step interactively through `L1 Ownership -> L2 Constraint & Trade-off -> L3 Failure Mode & Metric Causality` with proof checkboxes (*"I narrowed scope to my exact slice"*, *"Cut ungrounded claim"*, *"I can state the denominator & baseline"*).
   - **Edit that exact bullet inline**: the deterministic scanner re-runs live on every edit so red-pen flags visibly turn forest green (`within-ceiling`) without leaving the page.
   - Export **`revised-resume.md`** (your inline-edited Markdown resume) and **`interview-defense-cheatsheet.md`** (pre-call L1–L3 probes + baselines/denominators to verify before dialing in) in 1 click.
3. **Step 3 · Next Steps & Calibration**
   - Jump straight to matched deep-link drills in **[Interview Compass](https://liyuk.github.io/interview-compass/)** (`Domain C` metrics causality, `Domain H` attribution & integrity, matched stage/role).
   - **Copy Sanitized Diagnostic Packet** (PII stripped) for a human mentor or 1v1 Resume/Promo Calibration review.
   - Follow **[FIELD NOTES (`liyuk.com`)](https://liyuk.com)** and [*How to Revise Your Resume*](https://liyuk.com/consulting/2026/12/how-to-revise-your-resume/).

![Interactive Red-Pen Bullet Drill & Inline Revision Turning Forest Green](./docs/screenshots/interactive-drill.png)

---

## Architecture

```mermaid
flowchart LR
    Input["PDF (Local pdfjs-dist) / Markdown / resume.json + JD"] --> PdfHelper["(y, x) Reading-Order & Bullet Reconstruction"]
    PdfHelper --> Parser["Deterministic Parser & Metric Tokenizer"]
    Parser --> Scanner["Anti-AI-Bloat, Attribution & Ceiling Scanner"]
    Scanner --> Triage["Keep / Narrow / Cut Triage"]
    Parser --> Lenses["5 Reader Spectra (Zero Composite Score)"]
    Scanner --> Lenses
    Triage --> Probes["3-Tier Cascading Probes (L1 -> L2 -> L3)"]
    Probes --> Inline["Red-Pen Bullet Drill & Live Inline Revision"]
    Inline --> Exports["revised-resume.md + interview-defense-cheatsheet.md"]
    Scanner --> Bridge["Static Interview Compass Bridge (Domains A-H)"]
    Bridge --> Packet["Sanitized 1v1 Diagnostic Packet"]
```

### Core Capabilities

- **100% Browser-Local PDF Text & Bullet Reconstruction ([`src/pdf.ts`](./src/pdf.ts)):** Reconstructs reading order by `(y, x)` coordinates from `pdfjs-dist` text items, normalizes bullet glyphs (`•`, `*`, `-`) and wrapped lines, detects section headers, and rejects image-only PDFs with clear localized guidance — with zero server upload and zero external CDN (`docs/vendor/pdfjs/`).
- **Five Reader Spectra Diagnostic Engine ([`src/engine/lenses.ts`](./src/engine/lenses.ts)):** Evaluates every resume separately for `HR/Screener`, `Fundamentals`, `Cross-Check`, `Direct Hiring Manager`, and `Skip-Level Leader` — calibrated by target stage (`Intern`, `Campus / New Grad`, `Mid-Senior IC`, `Engineering Manager`) plus toggles for `Non-Linear / Gap History` and `Hobby-to-Pro Crossover`.
- **Deterministic Anti-AI-Bloat & Metric-Provenance Scanner ([`src/engine/scanner.ts`](./src/engine/scanner.ts)):** Bilingual `zh-CN` + `en` rules catching solo-hero scope inflation, denominator-free `%` / multipliers (with honest stability/reproducibility fallbacks), chronological execution logs, stage mismatches, AI clichés, section bloat, and the **20%–30% Editing Ceiling**. Never offers 1-click AI bullet rewrites.
- **Interactive Drill, Live Inline Revision & Local Exports ([`src/workbench.ts`](./src/workbench.ts), [`src/engine/probes.ts`](./src/engine/probes.ts)):** Generates `L1 -> L2 -> L3` probe trees for every flagged bullet, supports live per-bullet re-scoring during inline editing (`applyInlineBulletRevision`, `inspectSingleBullet`), and builds `revised-resume.md`, `interview-defense-cheatsheet.md`, and PII-sanitized mentor diagnostic packets.
- **Static `interview-compass` Bridge ([`src/bridge/interview-compass.ts`](./src/bridge/interview-compass.ts)):** Maps gaps to verified `Liyuk/interview-compass` `A–H` capability domains (highlighting Domain `C` metrics causality and Domain `H` attribution/integrity/boundaries), `1–4` evidence anchor mirrors, live bilingual URLs, and a copyable Defense Brief.

---

## Quick Start (Node 24+ CLI & MCP)

Only `pdfjs-dist` is required at runtime for local PDF parsing (with static ESM & worker files vendored under `docs/vendor/pdfjs/`).

```bash
git clone https://github.com/Liyuk/resume-prism.git
cd resume-prism
npm ci

# Run typecheck, unit/PDF/CLI/MCP tests (18/18 passing), static workbench build, and npm pack check
npm run typecheck
npm test
npm run build:demo
npm pack --dry-run
```

### CLI Commands

```bash
# Analyze a local PDF, Markdown, or resume.json draft calibrated for Mid-Senior Frontend
node ./bin/resume-prism.mjs analyze \
  --file ./tests/fixtures/sample-resume.pdf \
  --stage mid-senior \
  --role frontend \
  --jd ./target-jd.txt \
  --lang en

# Generate 3-tier "Video Player Test" follow-up probes
node ./bin/resume-prism.mjs probes --preset campus-new-grad --lang zh-CN

# Compare Over-Packaged "Before" vs Evidence-Grounded "After"
node ./bin/resume-prism.mjs compare --preset senior-frontend-fullstack --lang en

# Start read-only stdio MCP server (analyze_resume, generate_probes, compare_revisions, bridge_interview_compass)
node ./bin/resume-prism.mjs mcp
```

### Synthetic Benchmark Summary (`4 Case Studies`)

| Preset | Stage / Role | Critical Flags (`Before → After`) | Total Flags (`Before → After`) | Editing Ceiling Shift |
| --- | --- | --- | --- | --- |
| `campus-new-grad` (EN) | `campus` / `frontend` | `4 → 0` | `9 → 0` | `exceeds-defensible-depth → within-ceiling` |
| `campus-new-grad` (ZH) | `campus` / `frontend` | `3 → 0` | `9 → 0` | `exceeds-defensible-depth → within-ceiling` |
| `senior-frontend-fullstack` (EN) | `mid-senior` / `frontend` (non-linear) | `4 → 0` | `11 → 0` | `exceeds-defensible-depth → within-ceiling` |
| `senior-frontend-fullstack` (ZH) | `mid-senior` / `frontend` (non-linear) | `5 → 0` | `12 → 0` | `exceeds-defensible-depth → within-ceiling` |
| `staff-commerce-architect` (EN) | `mid-senior` / `backend` | `3 → 0` | `4 → 0` | `exceeds-defensible-depth → within-ceiling` |
| `engineering-manager` (EN) | `em` / `engineering` | `2 → 0` | `4 → 0` | `exceeds-defensible-depth → within-ceiling` |

![Before vs After Calibration Diff](./docs/screenshots/before-after-diff.png)

---

## Who Should NOT Use This

| If Your Primary Need Is… | Use This Instead | Why |
| --- | --- | --- |
| **Visual resume layout or Typst/PDF typesetting** | [Reactive Resume](https://github.com/reactive-resume/reactive-resume) or [RenderCV](https://github.com/rendercv/rendercv) | `resume-prism` is a diagnostic mirror, not a document designer. |
| **1-click AI bullet rewriting or cover letters** | [Resume-Matcher](https://github.com/srbhr/Resume-Matcher), [Teal HQ](https://www.tealhq.com), or [Kickresume](https://www.kickresume.com) | `resume-prism` refuses to ghostwrite; outsourced prose causes live probe failure. |
| **High-volume job scraping or autofill tracking** | [career-ops](https://github.com/career-ops-hq/career-ops) or [Teal HQ](https://www.tealhq.com) | Built for depth calibration on high-conviction roles, not application volume. |
| **Literal vendor ATS PDF match percentage** | Reactive Resume `/ats-checker` or [Jobscan](https://www.jobscan.co) | Rejects composite 0–100 scores; checks keywords only as one piece of Lens 1 (HR). |
| **Turning zero project depth into a senior offer quickly** | Build real projects & practice via [Interview Compass](https://liyuk.github.io/interview-compass/) | Honors the **20%–30% editing ceiling**; calibration cannot invent experience. |

---

## Portable Agent Skill & Community

- Equip coding agents with [`skills/resume-prism/SKILL.md`](./skills/resume-prism/SKILL.md) to enforce zero-score, zero-ghostwriting resume auditing and `interview-compass` routing in any workspace.
- See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for rule calibration & local build guidelines, [`SECURITY.md`](./SECURITY.md) for our zero-upload privacy model, and our [Issue Templates](./.github/ISSUE_TEMPLATE) for reporting false-positive rules or PDF parsing bugs.

## License

[MIT](./LICENSE) © 2026 Liyuk
