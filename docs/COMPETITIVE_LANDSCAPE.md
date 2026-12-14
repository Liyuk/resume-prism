# Competitive Landscape: `resume-prism`

> **Audit Date:** 2026-12-14  
> **Scope:** Pre-build competitive validation, differentiation architecture, and naming collision audit for Liyuk's Project #9 (`resume-prism`, evolved from initial working title `resume-lens`).  
> **Primary Sources:**
> - [`how-to-revise-your-resume`](https://liyuk.com/consulting/2026/12/how-to-revise-your-resume/)
> - [`Liyuk/interview-compass`](https://github.com/Liyuk/interview-compass)

---

## 1. Source Thesis & Non-Goals

Drawing on a decade of reading roughly **3,000–4,000 resumes** (1,000–2,000 in campus recruiting), interviewing ~**1,000 candidates**, coaching ~**300 people**, and training **200+ managers**, generic resume advice (STAR templates, AI bullet polishers, ATS keyword optimizers) stops halfway because it treats the recipient as one blurry "employer." In practice, a resume passes through **five distinct reader lenses** before an offer happens:

| # | Reader Lens | What They Screen For | Primary Failure Mode on Typical Resumes |
| --- | --- | --- | --- |
| 1 | **HR / Initial Screener** | Baseline keyword fit, career narrative logic (arc & move rationale), hard gates (stronger in intern/campus hiring; expanding scope/title at senior/management), calibrated to current team supply-and-demand. | Disconnected jumps, bloated irrelevant tasks, or forced artificial spin over involuntary/lateral transitions instead of plain objective context + 1–2 honest highlights. |
| 2 | **Fundamentals Interviewer** | Whether core technical/domain principles hold underneath resume terminology (causality, constraints, mechanism — not memorized labels). | Vague one-liners ("built a video player") or senior-sounding buzzwords stuffed by AI that collapse on the first mechanism probe (codecs, CPU/memory/multi-tab caps, virtualization, GC). |
| 3 | **Cross-Check Interviewer** | Foundation verification plus truthfulness, timeline consistency, and personal vs. team attribution. | Claiming a team project as solo ownership ("we" rewritten to "I") or inventing percentage gains without knowing baseline, denominator, or measurement window. |
| 4 | **Direct Hiring Manager** | Whether the candidate can take on the team's immediate problems today and solve what the role needs next; shifts from *execution checklist* to *business value chain → verifiable technical metric*. | Feature/task running logs ("integrated API, built UI") with no business conversion chain (revenue/retention/stability) and no alignment to target domain/compliance constraints. |
| 5 | **Skip-Level Leader** | Headroom, decision boundaries, business & organizational understanding, resource mobilization (people, budgets, hardware/compute at management levels). | Individual-contributor execution framing on a management application, or hobby/crossover applications missing commercial model, stakeholder execution, KPIs, and role-vs-passion boundaries. |

### Explicit Non-Goals (Hard Boundaries)

- **No Ghostwriting / 1-Click Rewrites:** Never auto-rewrites bullets or owns the candidate's outline (outsourced prose creates the exact live-probe fragility `resume-prism` diagnoses).
- **No Canned Scripts or Sample Answers:** Mirrors `interview-compass`'s strict non-scripting posture.
- **No Composite 0–100 Score or Hire/Reject Verdict:** Rejects black-box ATS scores; outputs are diagnostic prompts for human judgment.
- **No Server-Side Resume Harvesting:** 100% deterministic in-browser / local CLI execution.

---

## 2. Competitor Comparison Matrix (Verified 2026-12)

> All GitHub metrics queried via `gh api` on **2026-12-14**; commercial pricing, traction, and privacy policies verified across official vendor documentation.

| Tool & URL | License / Pricing | Verified 2026-12 Traction | Core Positioning | Architecture & Privacy Boundary | AI Integration | Real Strengths | Real Limitations vs. `resume-prism` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Reactive Resume**<br>[reactive-resume/reactive-resume](https://github.com/reactive-resume/reactive-resume) · [rxresu.me](https://rxresu.me) | **MIT** (Free; optional self-host & BYO API) | **46,601 ★**, 5,027 forks, TS, pushed `2026-12-13` (v6.1.2) | Privacy-first OSS visual resume/cover-letter builder & browser ATS PDF checker. | Hosted or Docker/CF Workers/Vercel (Postgres + Redis + SeaweedFS); public `/ats-checker` runs in-browser without account. | Optional BYO-key (OpenAI, Anthropic, Gemini, Ollama, LM Studio) for diffed edits. | Best OSS visual/PDF renderer (18 templates, JSON Resume import, MCP server), strong privacy posture. | Builder-first: checks stop at readability, keyword match, and ATS extraction; zero multi-interviewer lenses, stage calibration, or cascading follow-up probes. |
| **Resume-Matcher**<br>[srbhr/Resume-Matcher](https://github.com/srbhr/Resume-Matcher) · [resumematcher.fyi](https://resumematcher.fyi) | **Apache-2.0** (Free OSS; user LLM/Ollama costs) | **29,594 ★**, 5,178 forks, Python + Next.js, pushed `2026-12-14` (v1.4) | Local-first AI harness tailoring a master resume to each JD with deterministic ATS math. | FastAPI (Python) + Next.js + SQLite (`127.0.0.1`) + Playwright PDF + MCP; moderate setup friction. | LiteLLM (100+ cloud providers or 100% offline Ollama) with diff/fake-content guardrails. | Clean separation between deterministic `ats.py` checks and LLM rewriting; strong LaTeX/Deedy templates. | Optimizes for *JD rewriting + single ATS composite score*; still alters candidate voice and ignores stage calibration or interview collapse depth. |
| **career-ops**<br>[career-ops-hq/career-ops](https://github.com/career-ops-hq/career-ops) · [career-ops.org](https://career-ops.org) | **MIT** (Free OSS; requires AI CLI/LLM budget) | **88,328 ★**, 16,057 forks, JS, pushed `2026-12-14` (v1.41.0) | Agent-native local job-search OS: portal scanning, A–H job scoring, tailored PDFs & tracker. | Node 22+ + Playwright + Go TUI inside Claude Code / Codex / OpenCode; high CLI friction for non-devs. | Routes through user's coding CLI / OpenRouter / Ollama with PII scrub & `verify-cv-facts.mjs`. | Full agentic pipeline with human-gated apply and built-in CV fact-checking. | Built for high-throughput automated job hunting and generalized A–H job fit scoring rather than 5-reader-lens separation or zero-ghostwriting calibration. |
| **RenderCV**<br>[rendercv/rendercv](https://github.com/rendercv/rendercv) · [rendercv.com](https://rendercv.com) | **MIT** (Free OSS CLI & Python library) | **18,131 ★**, 1,402 forks, Python, pushed `2026-12-08` (v2.8) | "Resumes as code": YAML + JSON Schema compiled cleanly to Typst PDF. | Python 3.12+ CLI; 100% local rendering, zero DB/telemetry. | None built in (deliberate separation of content and layout). | Git-friendly versioned diffs, deterministic publication typography, zero vendor lock-in. | Pure typesetting compiler: offers zero content diagnostics, stage calibration, or interview follow-up readiness checks. |
| **Resume Worded**<br>[resumeworded.com](https://resumeworded.com) | **Proprietary SaaS**<br>Free partial score; Pro **$49/mo**, **$99/qtr**, **$229/yr** | **5M+** claimed users; **4.8/5** Trustpilot (~3,000 reviews) | Automated resume & LinkedIn bullet scorer with "Magic Write" rewrites. | Cloud SaaS requiring login; AWS/Vultr/DO hosting; policy permits anonymized aggregated data for engine tuning. | Cloud OpenAI/Gemini/Anthropic for "Magic Write" & cover letters. | Strong prose critic for catching missing metrics and weak action verbs; top commercial LinkedIn analyzer. | Single scalar score ("aim for 90+") pushes artificial metric chasing and generic AI rewrites; blind to career stage and live probe defensibility. |
| **Jobscan**<br>[jobscan.co](https://www.jobscan.co) | **Proprietary SaaS**<br>5 free scans/mo; Premium **$49.95/mo**, **$89.95/qtr** | **1M+** job seekers; ~1.2M monthly visits; **4.3/5** Trustpilot | Category-original ATS keyword & formatting match-rate scanner against one JD. | Cloud web app + Chrome extension; English-only; US-hosted; third-party AI subprocessors (OpenAI, Anthropic, Google Cloud AI). | "AI Optimize" bullet rewrites + Autopilot Auto Apply & AI Interview Practice. | High-visibility literal/semantic JD keyword gap breakdown; useful parser education (Greenhouse, Lever, Taleo). | Encourages chasing an opaque "80%+ Match Rate" (real ATS systems don't rank by Jobscan's %); English-only; invites keyword-mirroring that fails senior scrutiny. |
| **Teal HQ**<br>[tealhq.com](https://www.tealhq.com) | **Proprietary SaaS**<br>Free tracker + 5 AI credits; Teal+ **~$9–$13/wk**, **$29/30d**, **$79/90d** | **4M+** claimed users; **4.2–4.3/5** Trustpilot | All-in-one job tracker + modular ATS resume builder + JD keyword matcher. | Cloud SaaS + Chrome extension; explicit non-training AI policy (Nov 2026) while forwarding to third-party subprocessors. | AI bullet, summary, and cover-letter generation inside job tracker. | Clean single-column ATS templates; strong free job tracker; clear non-training commitment. | Optimizes application pipeline throughput and per-job keyword tweaking; generic AI bullets lack attribution audits or cascading probe stress tests. |
| **Kickresume**<br>[kickresume.com](https://www.kickresume.com) | **Proprietary SaaS**<br>Free 4 templates; Premium **$24/mo**, **$96/yr** | **9M+** job seekers, **12M+** resumes; **4.6/5** Trustpilot | Design-led AI resume/cover-letter builder with mobile apps and Career Map. | EU-based (Slovakia, GDPR); explicit non-training commitment; web + iOS/Android. | GPT Resume Writer from job title + 20,000+ canned phrases + ATS Checker. | Polished visual design, student access, strong GDPR posture. | ATS checker compares against past-resume database rather than target role bottlenecks; canned title-to-resume prose manufactures AI-veneer fragility. |

---

## 3. Whitespace & Five Architectural Differentiators Implemented in `resume-prism`

1. **Five Reader Spectra (`src/engine/lenses.ts`):** Splits evaluation across `HR/Screener`, `Fundamentals Interviewer`, `Cross-Check Interviewer`, `Direct Hiring Manager`, and `Skip-Level Leader` — explicitly calibrated by `Intern`, `Campus / New Grad`, `Mid-Senior IC`, `Engineering Manager`, plus `Non-Linear / Gap History` and `Hobby-to-Pro Crossover` contexts — with **zero 0–100 composite score**.
2. **Deterministic Anti-AI-Bloat, Attribution & Metric-Provenance Scanner (`src/engine/scanner.ts`):** Bilingual `zh-CN` + `en` rules catching solo-hero scope inflation ("we -> I"), denominator-free percentages (with Liyuk's honest qualitative/stability fallbacks), chronological execution logs, stage mismatches, AI clichés, and the **20%–30% Editing Ceiling** — producing `Keep / Narrow / Cut` triage with **zero ghostwriting**.
3. **3-Tier Cascading Probe Generator ("Video Player Test", `src/engine/probes.ts`):** Generates `L1 Context & Ownership -> L2 Constraint & Alternative Considered -> L3 Failure Mode & Metric Causality` trees per load-bearing bullet while explicitly instructing users to keep architectural trade-offs off the resume page.
4. **First-Class Static Bridge to `Liyuk/interview-compass` (`src/bridge/interview-compass.ts`):** Maps flagged gaps directly to verified `A–H` capability domains (especially Domain `C` `metrics-causality` & Domain `H` `attribution` / `integrity` / `boundaries`), renders `1–4` evidence anchor mirrors, builds bilingual live URLs, and exports a zero-ghostwriting Defense Brief.
5. **Zero-Upload Node 24 + Static Browser Architecture (`bin/resume-prism.mjs`, `docs/index.html`):** Same strict TypeScript core runs identically in CLI (`analyze`, `probes`, `compare`, `build-demo`, read-only stdio `mcp`), Node 24 test suites, and a zero-CDN static browser workbench.

---

## 4. "Who Should NOT Use This" Honesty Guide

| If Your Primary Need Is… | Use This Instead | Why `resume-prism` Refuses This Job |
| --- | --- | --- |
| **Visual resume layout, LaTeX typesetting, or PDF/DOCX export** | [**Reactive Resume**](https://github.com/reactive-resume/reactive-resume) (MIT) or [**RenderCV**](https://github.com/rendercv/rendercv) (MIT) | `resume-prism` is a diagnostic mirror and probe generator, not a visual layout renderer. |
| **1-click AI bullet rewriting or cover letters** | [**Resume-Matcher**](https://github.com/srbhr/Resume-Matcher), [**Teal HQ**](https://www.tealhq.com), or [**Kickresume**](https://www.kickresume.com) | `resume-prism` deliberately refuses to ghostwrite bullets; outsourced prose creates the interview fragility it exposes. |
| **High-volume job scraping, Kanban tracking, or form autofill** | [**career-ops**](https://github.com/career-ops-hq/career-ops) or [**Teal HQ**](https://www.tealhq.com) | `resume-prism` prepares depth and honesty on high-conviction applications, not submission throughput. |
| **Raw ATS PDF parsing or vendor-specific keyword % score** | **Reactive Resume `/ats-checker`** or [**Jobscan**](https://www.jobscan.co) | `resume-prism` treats keyword fit as one slice of Lens 1 (HR) and rejects single composite ATS percentages. |
| **Turning zero real project depth into a senior offer in 2 weeks** | Build real systems and rehearse in [**Interview Compass**](https://liyuk.github.io/interview-compass/) | Honors the **20%–30% editing ceiling**: resume edits cannot invent competence you never built. |
| **Bulk candidate ranking / automated HR elimination** | Structured human rubrics & dedicated ATS | Built for candidates, mentors, and interviewers preparing judgment — never automated candidate rejection. |

---

## 5. Naming Collision Audit (`resume-lens` → `resume-prism`)

Verified on **2026-12-14** across GitHub (`gh search repos`), web search, and npm/PyPI:
- **`resume-lens` retired due to severe collisions:** 10+ active SaaS properties (`resumelens.ai`, `.me`, `.in`, `.app`, `resumelensai.com`) and 20+ GitHub repositories including `mastodonsharkgirl/resume-lens-mcp` (pushed `2026-12-05`) and `KiranJITdesign/Resume-lens`.
- **`resume-prism` selected (0 active collisions):** 0 GitHub repos, 0 npm/PyPI packages, 0 active software checkers — and the optical metaphor (*one resume refracted through a prism into five distinct reader spectra*) communicates the thesis immediately while pairing naturally with `interview-compass`.
