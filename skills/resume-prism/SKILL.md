---
name: resume-prism
description: Use when auditing a resume draft before applying or rehearsing interviews: refracts the draft through 5 reader lenses (HR + 4 interviewers), exposes AI polish fragility, attribution inflation, denominator-free metrics, and stage mismatch, generates 3-tier cascading follow-up probes (Video Player Test), and routes weak spots to Liyuk/interview-compass. Never assigns a 0-100 score, hire/reject verdict, or 1-click rewritten bullets.
---

# `resume-prism` Agent Skill

Diagnostic calibration skill grounded in `how-to-revise-your-resume` and paired upstream with [`Liyuk/interview-compass`](https://github.com/Liyuk/interview-compass).

## Hard Non-Negotiables

1. **Zero 0–100 score & zero hire/reject verdict:** Never compress five distinct human readers into one scalar grade or pass/fail badge.
2. **Zero ghostwriting or 1-click bullet rewriting:** Do not fabricate bullets, invent metrics, or output polished scripts that exceed the candidate's real ceiling. Return `Keep / Narrow / Cut` triage + human calibration prompts (`Goal / Boundary / Choice / Verification`).
3. **Honor the 20%–30% editing ceiling:** Resume calibration releases ~20%–30% clarity upside within lived experience; over-polishing shifts failure from initial screening into Round 1–2 live probing.
4. **Video Player Rule:** Do not cram architectural trade-offs and rejected alternatives onto the resume page. Keep a clean, verifiable outcome hook on paper and prepare the 3-tier cascading defense (`L1 Context & Ownership -> L2 Constraint & Mechanism -> L3 Failure Mode & Causality`) orally.
5. **Local-only / zero upload:** Run `resume-prism` locally via CLI or read-only stdio MCP; never send candidate resumes to unrequested external APIs.

## Workflow

1. **Run diagnostic (`analyze` or MCP `analyze_resume`):**
   ```bash
   node ./bin/resume-prism.mjs analyze --file <resume.md|resume.json> --stage <intern|campus|mid-senior|em> --role <engineering|frontend|backend|mobile|ai-engineer|data> [--jd <jd.txt>] [--non-linear] [--hobby] --lang <zh-CN|en>
   ```
2. **Inspect the Five Reader Spectra separately:**
   - **Lens 1 (HR / Screener):** Baseline keyword fit, career move rationale, supply-and-demand calibration, plain objective framing for non-linear/gap periods.
   - **Lens 2 (Fundamentals Interviewer):** Whether mechanisms hold underneath buzzwords (codecs, GC, virtualization, idempotency, eval baselines).
   - **Lens 3 (Cross-Check Interviewer):** "We vs. I" attribution boundaries, timeline coherence, and metric denominators/windows/counter-metrics.
   - **Lens 4 (Direct Hiring Manager):** Immediate problem fit and shift from Jira execution logs to Business Value Chain -> Verifiable Tech Metric.
   - **Lens 5 (Skip-Level Leader):** Headroom, decision boundaries, EM resource mobilization (people, budgets, hardware/compute), and the 4 Hobby-to-Pro reality checks when crossing over.
3. **Apply `Keep / Narrow / Cut` triage:**
   - **Cut** pure AI filler, low-leverage chore logs, and section bloat beyond 3 highlights per stage.
   - **Narrow** real work wrapped in solo-hero verbs or missing baselines (use verifiable stability/reproducibility fallbacks instead of inventing `%`).
   - **Keep** grounded outcome hooks ready for oral depth.
4. **Run 3-Tier Cascading Probes (`probes` or MCP `generate_probes`):**
   Walk the candidate through `L1 -> L2 -> L3` on their top 3–4 load-bearing bullets before touching wording. Any clause where `L1` or `L2` stalls must be narrowed or cut on the resume.
5. **Bridge to `Liyuk/interview-compass` (`bridge_interview_compass`):**
   Follow the mapped Domain `A`–`H` capability links (especially Domain `C` `metrics-causality` and Domain `H` `attribution` / `integrity` / `boundaries`), calibrate against `1–4` evidence anchors, and export the zero-ghostwriting Defense Brief.

## Read-Only MCP Server

Start via stdio:
```bash
node ./bin/resume-prism.mjs mcp
```
Tools exposed (strictly read-only): `analyze_resume`, `generate_probes`, `compare_revisions`, `bridge_interview_compass`.
