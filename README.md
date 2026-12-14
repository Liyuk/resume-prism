# resume-prism

> **One resume, five distinct reader spectra — zero 0–100 scores, zero hire/reject verdicts, zero ghostwriting.**  
> Bilingual (`zh-CN` / `en`), zero-upload diagnostic engine, CLI, read-only MCP server, and static GitHub Pages workbench built on Node 24 + strict TypeScript.

[![CI](https://github.com/Liyuk/resume-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/Liyuk/resume-prism/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)](./LICENSE)

**[Live Workbench (GitHub Pages)](https://liyuk.github.io/resume-prism/)** · **[中文说明](./README.zh-CN.md)** · **[Competitive Landscape](./docs/COMPETITIVE_LANDSCAPE.md)** · **[Upstream Reference: Interview Compass](https://liyuk.github.io/interview-compass/)**

---

## Why `resume-prism` Exists

Most resume tools optimize for a single blurry "employer" — returning an opaque **0–100 ATS score** or auto-rewriting bullets with AI prose. In real engineering hiring, a resume passes through **five separate reader lenses** before an offer happens:

1. **HR / Initial Screener** — baseline keyword fit, career move rationale, and team supply-and-demand calibration.
2. **Fundamentals Interviewer** — whether mechanisms hold underneath resume keywords (the *"Video Player Test"*: codecs, multi-tab CPU/memory limits, virtualization, GC).
3. **Cross-Check Interviewer** — timeline integrity, *"We vs. I"* personal attribution, and metric baselines/denominators.
4. **Direct Hiring Manager** — immediate bottleneck fit and shifting from *Jira execution logs* to *Business Value Chain → Verifiable Tech Metric*.
5. **Skip-Level Leader** — headroom, decision boundaries, EM resource mobilization (people, budgets, hardware/compute), and crossover reality checks.

AI-rewritten resumes routinely pass an automated scorer while collapsing two follow-up questions deep in live interviews. `resume-prism` acts as an **adversarial pre-application mirror** that surfaces fragility before you apply and connects weak spots straight into [`Liyuk/interview-compass`](https://liyuk.github.io/interview-compass/).

![Resume Prism Five Reader Spectra Workbench](./docs/screenshots/hero.png)

---

## Architecture

```mermaid
flowchart LR
    Input["Markdown / resume.json + Optional JD"] --> Parser["Deterministic Parser & Metric Tokenizer"]
    Parser --> Scanner["Anti-AI-Bloat, Attribution & Ceiling Scanner"]
    Scanner --> Triage["Keep / Narrow / Cut Triage"]
    Parser --> Lenses["5 Reader Spectra (Zero Composite Score)"]
    Scanner --> Lenses
    Triage --> Probes["3-Tier Cascading Probes (L1 -> L2 -> L3)"]
    Scanner --> Bridge["Static Interview Compass Bridge (Domains A-H)"]
    Probes --> Brief["Zero-Ghostwriting Defense Brief"]
    Bridge --> Brief
```

### Core Capabilities

- **Five Reader Spectra Diagnostic Engine ([`src/engine/lenses.ts`](./src/engine/lenses.ts)):** Evaluates every resume separately for `HR/Screener`, `Fundamentals`, `Cross-Check`, `Direct Hiring Manager`, and `Skip-Level Leader` — calibrated by target stage (`Intern`, `Campus / New Grad`, `Mid-Senior IC`, `Engineering Manager`) plus toggles for `Non-Linear / Gap History` and `Hobby-to-Pro Crossover`.
- **Deterministic Anti-AI-Bloat & Metric-Provenance Scanner ([`src/engine/scanner.ts`](./src/engine/scanner.ts)):** Bilingual `zh-CN` + `en` rules catching solo-hero scope inflation, denominator-free `%` / multipliers (with honest stability/reproducibility fallbacks), chronological execution logs, stage mismatches, AI clichés, section bloat, and the **20%–30% Editing Ceiling**. Never offers 1-click AI bullet rewrites.
- **3-Tier Cascading Probe Generator ([`src/engine/probes.ts`](./src/engine/probes.ts)):** Generates progressive `L1 Context & Ownership -> L2 Constraint & Alternative Considered -> L3 Failure Mode & Metric Causality` trees for top load-bearing bullets while keeping architectural trade-offs off the resume page.
- **Static `interview-compass` Bridge ([`src/bridge/interview-compass.ts`](./src/bridge/interview-compass.ts)):** Maps gaps to verified `Liyuk/interview-compass` `A–H` capability domains (highlighting Domain `C` metrics causality and Domain `H` attribution/integrity/boundaries), `1–4` evidence anchor mirrors, live bilingual URLs, and a copyable Defense Brief.
- **Zero-Upload Browser Workbench ([`docs/index.html`](./docs/index.html)):** Runs the compiled TypeScript engine 100% locally in-browser (`FileReader` only, zero CDN deps, instant `?lang=zh` / `?lang=en` switcher, 4 `Seed=20261214` Before/After presets).

![3-Tier Cascading Probes and Triage](./docs/screenshots/probes-and-triage.png)

---

## Quick Start (Node 24+ CLI & MCP)

Zero runtime dependencies required (`typescript` and `@types/node` are dev-only).

```bash
git clone https://github.com/Liyuk/resume-prism.git
cd resume-prism
npm ci

# Run typecheck, unit/CLI/MCP tests, and static workbench build
npm run typecheck
npm test
npm run build:demo
```

### CLI Commands

```bash
# Analyze a local Markdown or resume.json draft calibrated for Campus Frontend
node ./bin/resume-prism.mjs analyze \
  --file ./my-resume.md \
  --stage campus \
  --role frontend \
  --jd ./target-jd.txt \
  --lang en

# Generate 3-tier "Video Player Test" follow-up probes
node ./bin/resume-prism.mjs probes --preset campus-new-grad --lang zh-CN

# Compare Over-Packaged "Before" vs Evidence-Grounded "After" (Seed=20261214)
node ./bin/resume-prism.mjs compare --preset senior-frontend-fullstack --lang en

# Start read-only stdio MCP server (analyze_resume, generate_probes, compare_revisions, bridge_interview_compass)
node ./bin/resume-prism.mjs mcp
```

### Synthetic Benchmark Summary (`Seed = 20261214`)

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

## Portable Agent Skill

Equip coding agents with [`skills/resume-prism/SKILL.md`](./skills/resume-prism/SKILL.md) to enforce zero-score, zero-ghostwriting resume auditing and `interview-compass` routing in any workspace.

## License

[MIT](./LICENSE) © 2026 Liyuk
