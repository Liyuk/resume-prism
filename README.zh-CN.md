# resume-prism

> **一份简历，五束审阅光谱 —— 不打 0–100 总分，不下录用结论，不代写润色。**  
> 中英双语（`zh-CN` / `en`）、100% 浏览器本地 PDF & Markdown 零上传诊断引擎、手稿红笔批注交互改实工作台、CLI、只读 MCP 服务与 GitHub Pages 在线应用（Node 24 + 严格 TypeScript）。

[![CI](https://github.com/Liyuk/resume-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/Liyuk/resume-prism/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2d6a4f.svg)](./LICENSE)

**[中文在线工作台 (GitHub Pages)](https://liyuk.github.io/resume-prism/?lang=zh)** · **[English Workbench](https://liyuk.github.io/resume-prism/?lang=en)** · **[English README](./README.md)** · **[竞品调研与差异化](./docs/COMPETITIVE_LANDSCAPE.md)** · **[下游能力参考：Interview Compass](https://liyuk.github.io/interview-compass/zh/)**

---

## 为什么做 `resume-prism`（投递/晋升前 15 分钟红笔体检）

市面上大多数简历工具都把招聘方压缩成了一个模糊的“雇主”，给你一个黑盒 **0–100 ATS 分数**，再附带一键 AI 改写。但一份简历从投递到拿 Offer，至少要依次经过**五束完全不同的审阅光谱**：

1. **HR / 初筛官**：关键词基本盘、经历切换叙事逻辑，以及受用人部门供需影响的松紧门槛。
2. **基础面面试官**：技术名词底下有没有真原理（**“视频播放器测试”**：编解码、多开 CPU/内存压测、容器虚拟化、GC 回收）。
3. **交叉验证面试官**：时间线一致性、“我们”写成“我”的归因边界、百分比的基线与分母口径。
4. **直接招聘主管（Direct HM）**：进组能不能接住当前和下一阶段难题；是否从“流水账”倒转成“业务价值链 → 留存/稳定性 → 技术指标”。
5. **跨级领导（Skip-Level）**：成长上限、决定权边界、管理岗的人/预算/算力调动能力，以及爱好跨界时的四项现实检验。

AI 改写出来的“完美简历”往往在评分工具里拿到高分，一进面试被追问两层就原形毕露。`resume-prism` 的定位是**投递与晋升评审前 15 分钟的手稿红笔自检台**：直接拖入本地 `.pdf` 或 `.md` 简历，在本地把风险找出来，逐条过一遍 L1–L3 拷打并当场收窄改实，再带着扎实证据走进 [`Liyuk/interview-compass`](https://liyuk.github.io/interview-compass/zh/) 练透表达。

![五束审阅光谱与手稿红笔批注自检工作台](./docs/screenshots/hero-zh.png)

---

## 真实求职者 3 步使用闭环（`v1.2.0`）

1. **第 1 步 · 100% 浏览器本地 PDF / Markdown 载入（`审我自己的 PDF / Markdown 简历`）**
   - 支持直接拖放 **`.pdf`**、`.md`、`.txt` 或 `.json`（JSON Resume）、粘贴完整简历，或一键加载 **单条经历速检 (1–3 条)** 与可选 **目标 JD**。
   - PDF 通过内置在仓库 `docs/vendor/pdfjs/` 的 `pdfjs-dist` 静态 ESM + Worker **100% 在当前浏览器本地解析**（零外部 CDN、零服务端上传），并按 `(y, x)` 坐标还原阅读顺序、章节标题与跨行要点，直接送入五束光谱扫描。
2. **第 2 步 · 红笔逐条模拟拷打（`开始模拟拷打 & 当场改实`）与一键导出**
   - 对每一条被红笔标出的经历点击 **开始模拟拷打 & 当场改实**，交互式走完 `L1 个人归属 -> L2 约束与替代方案 -> L3 失效模式与指标因果` 三层追问并勾选核验项（*“我已将职责范围收窄到本人独立承担的那一刀”*、*“已删掉无法当场自圆其说的空洞/越界声明”*、*“我能说清该指标的原基线、分母与统计窗口”*）。
   - **当场改实该条经历**：输入时实时重跑确定性扫描器，亲眼看到红笔风险警报就地转成森林绿（`within-ceiling`）。
   - 一键下载两个实用本地产物：**`revised-resume.md`**（应用当场改实后的 Markdown 简历）与 **`interview-defense-cheatsheet.md`**（上场前防露馅速查表：每条保留经历对应的 L1–L3 预期追问与必核对口径）。
3. **第 3 步 · 下一步行动与校准**
   - 直达匹配目标阶段与风险项的 **[Interview Compass](https://liyuk.github.io/interview-compass/zh/)** 能力域深练（重点对位 `Domain C` 指标与因果、`Domain H` 贡献归属与诚信）。
   - 一键 **复制脱敏诊断摘要**（自动剥离姓名、邮箱、电话、链接与公司名），方便用于人类导师或 1v1 简历/晋升校准。
   - 订阅 **[FIELD NOTES（`liyuk.com`）](https://liyuk.com)** 与阅读方法论原文[《简历怎么改》](https://liyuk.com/consulting/2026/12/how-to-revise-your-resume/)。

![逐条交互拷打与当场改实实时转绿](./docs/screenshots/interactive-drill.png)

---

## 系统架构与核心能力

```mermaid
flowchart LR
    Input["PDF (本地 pdfjs-dist) / Markdown / resume.json + JD"] --> PdfHelper["(y, x) 阅读顺序与要点跨行还原"]
    PdfHelper --> Parser["Deterministic Parser & Metric Tokenizer"]
    Parser --> Scanner["Anti-AI-Bloat, Attribution & Ceiling Scanner"]
    Scanner --> Triage["Keep / Narrow / Cut Triage"]
    Parser --> Lenses["5 Reader Spectra (Zero Composite Score)"]
    Scanner --> Lenses
    Triage --> Probes["3-Tier Cascading Probes (L1 -> L2 -> L3)"]
    Probes --> Inline["Interactive Bullet Drill & Live Inline Revision"]
    Inline --> Exports["revised-resume.md + interview-defense-cheatsheet.md"]
    Scanner --> Bridge["Static Interview Compass Bridge (Domains A-H)"]
    Bridge --> Packet["Sanitized 1v1 Diagnostic Packet"]
```

- **100% 浏览器本地 PDF 坐标解析与要点还原（[`src/pdf.ts`](./src/pdf.ts)）**：基于 `(y, x)` 坐标还原多行文本阅读顺序，统一 `•` / `*` / `-` 列表符、合并跨行折行、识别章节标题，并对无文字层的纯扫描件 PDF 给出清晰提示；静态脚本打包在 `docs/vendor/pdfjs/`，离线与 GitHub Pages 均可直接运行。
- **五束审阅光谱引擎（[`src/engine/lenses.ts`](./src/engine/lenses.ts)）**：针对 `Intern`、`Campus / New Grad`、`Mid-Senior IC`、`Engineering Manager` 四个阶段校准，并显式支持 **非连续/被动转岗经历** 与 **圈内爱好跨界（商业模式/人际协作/KPI/热爱边界四问）**。
- **确定性反 AI 套话、归因与指标溯源扫描器（[`src/engine/scanner.ts`](./src/engine/scanner.ts)）**：中英双语规则捕捉“主导全栈”个人切片缺失、无基线/无分母百分比（附带《简历怎么改》的诚实稳定性替代方案）、任务流水账、阶段错位、AI 套话、单段条数膨胀、`Keep / Narrow / Cut` 分诊，以及 **20%–30% 修改上限** 提醒。
- **逐条拷打、当场改实与本地产物导出（[`src/workbench.ts`](./src/workbench.ts)、[`src/engine/probes.ts`](./src/engine/probes.ts)）**：为每条高风险或保留经历生成 `L1 -> L2 -> L3` 三层追问树，支持当场改实与单条实时重算（`applyInlineBulletRevision`、`inspectSingleBullet`），并本地生成 `revised-resume.md`、`interview-defense-cheatsheet.md` 与脱敏诊断摘要。
- **静态直连 `interview-compass`（[`src/bridge/interview-compass.ts`](./src/bridge/interview-compass.ts)）**：精确对齐 `Liyuk/interview-compass` 的 `A–H` 能力域（重点对位 `C` 指标因果与 `H` 贡献归属/诚信/边界）及 `1–4` 证据锚点对照镜。

---

## 本地运行与 CLI / MCP

```bash
git clone https://github.com/Liyuk/resume-prism.git
cd resume-prism
npm ci

npm run typecheck
npm test
npm run build:demo
npm pack --dry-run
```

### 常用命令

```bash
# 分析本地 PDF、Markdown 或 resume.json 简历
node ./bin/resume-prism.mjs analyze --file ./tests/fixtures/sample-resume.pdf --stage mid-senior --role frontend --jd ./jd.txt --lang en

# 生成视频播放器案例三层追问树
node ./bin/resume-prism.mjs probes --preset campus-new-grad --lang zh-CN

# 对比过度包装 Before 与证据落地 After
node ./bin/resume-prism.mjs compare --preset senior-frontend-fullstack --lang zh-CN

# 启动只读 stdio MCP 服务
node ./bin/resume-prism.mjs mcp
```

![Before vs After 校准前后对照](./docs/screenshots/before-after-diff.png)

---

## 谁不应该使用这个工具

| 如果你最需要的是…… | 请直接用这些替代工具 | 原因 |
| --- | --- | --- |
| **精美排版、LaTeX/Typst 导出 PDF** | [Reactive Resume](https://github.com/reactive-resume/reactive-resume) 或 [RenderCV](https://github.com/rendercv/rendercv) | `resume-prism` 是审阅与排雷工具，不做简历排版编辑器。 |
| **一键 AI 改写、润色或生成求职信** | [Resume-Matcher](https://github.com/srbhr/Resume-Matcher)、[Teal HQ](https://www.tealhq.com) 或 [Kickresume](https://www.kickresume.com) | `resume-prism` 刻意拒绝代写，避免把简历包装到你现场扛不住的深度。 |
| **批量海投爬取、看板管理或自动填表** | [career-ops](https://github.com/career-ops-hq/career-ops) 或 [Teal HQ](https://www.tealhq.com) | 本工具面向高意向岗位的事前校准，不做投递流水线自动化。 |
| **模拟商业 ATS 解析或拿 80%+ 匹配徽章** | Reactive Resume `/ats-checker` 或 [Jobscan](https://www.jobscan.co) | 拒绝单一复合打分，关键词仅作为 HR 视角的基础盘之一。 |
| **没有真实项目沉淀却想两周包装成资深** | 扎实做项目并在 [Interview Compass](https://liyuk.github.io/interview-compass/zh/) 系统备考 | 尊重 **20%–30% 改写上限**：工具不能凭空合成从未做过的经验。 |

---

## 参与贡献与安全边界

- 贡献规范与规则调优流程见 [`CONTRIBUTING.md`](./CONTRIBUTING.md)；零上传安全模型与漏洞报告方式见 [`SECURITY.md`](./SECURITY.md)；误报规则反馈请使用 [Issue Templates](./.github/ISSUE_TEMPLATE)。

## 开源协议

[MIT](./LICENSE) © 2026 Liyuk
