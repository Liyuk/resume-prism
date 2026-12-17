---
title: "Resume Prism：别再用 0–100 分和 AI 代写改简历了，先过一遍五类审阅视角和三层追问"
seoTitle: "Resume Prism：五视角简历诊断与三层追问校准"
description: "基于十年三四千份简历审阅经验做的零上传开源工作台：把同一份简历拆给 HR 与四类面试官分别检查，拦住无分母百分比、归因膨胀和 AI 套话，生成“视频播放器”三层追问，并直接连回 Interview Compass 练证据。"
createdAt: 2026-12-14
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/resume-prism
draft: true
tags: [interview, hiring, career-development, campus-recruitment, engineering-management, open-source, typescript, judgment]
primaryQuery: "简历五视角诊断与面试追问校准工具"
searchIntent: project
relatedQueries:
  - "AI 改简历为什么面试容易露馅"
  - "HR 和四类面试官看简历的区别"
  - "没有业务数据时简历量化指标怎么写"
  - "开源简历检查与 ATS 评分工具有什么差异"
translationKey: 2026/12/resume-prism
---

写完[《简历怎么改：看过三四千份简历后，从 HR 到面试官都在看什么》](/consulting/2026/12/how-to-revise-your-resume/)之后，我发现读者看懂道理和真正下手改手头那份简历之间，还是隔着一截路。来找我看简历的同事和咨询来访者里，最常见的情况不是“不知道 STAR 法则”，而是手里已经拿着一份 AI 帮着润色得非常工整的简历：每一条都写着“主导从 0 到 1 架构”“赋能团队效率提升 50%”，拿去跑一圈市面上常见的评分网站也能拿到高分；结果真坐进面试间，对方顺着其中一句“负责开发 Web 视频播放器”连问两句编解码格式、多开标签页内存怎么控、虚拟化容器怎么做垃圾回收，自己当场就接不住了。

问题出在两头都在简化同一件事。求职者习惯把收件人想象成一个模糊的“招聘方”，工具链又顺着这个想象把结果压成一个 **0–100 综合分** 或者干脆一键替你重写出一段高大上的话。但在真实招聘里，一份简历从投递到发 Offer 至少要过五关：**HR 初筛官、基础面面试官、交叉验证面试官、直接招聘主管（Direct HM）、跨级领导（Skip-Level）**。每一关想确认的事完全不同，而且校招、中高级和工程管理岗位之间，同一句话的加分项和扣分项甚至是反着来的。

之前我做过下游的面试与晋升参考站 [Interview Compass](/projects/2026/10/interview-compass/)，用来对齐“进到面试以后怎么围绕岗位要求讲清证据”。但上游还缺一个**不打总分、不替人代写、专门赶在投递前做自我体检的校准工具**——这就是我做 [`resume-prism`](https://github.com/Liyuk/resume-prism) 的原因，项目配有一套零依赖的 Node 24 + TypeScript 诊断内核与 CLI/MCP 服务，以及可以直接在浏览器本地运行、绝不上传任何文本的[在线交互工作台](https://liyuk.github.io/resume-prism/)。

## 为什么不用现有的评分工具或 AI 改写流程

动工前我在 2026 年 12 月把市面上主流的开源方案和商业 SaaS 重新拉出来核对了一遍（完整调研记录见仓库 [`docs/COMPETITIVE_LANDSCAPE.md`](https://github.com/Liyuk/resume-prism/blob/main/docs/COMPETITIVE_LANDSCAPE.md)），发现几乎所有产品都站在**供给侧代写与打分**那一端：

| 方案 | 协议 / 价格（2026-12 核实） | 核心定位 | 这次未直接采用的工程与方法约束 |
| --- | --- | --- | --- |
| **Reactive Resume** | MIT（免费开源 / 46,601 ★） | 隐私优先的可视化简历编辑器与 PDF 检查 | 核心价值在 18 套模板排版和浏览器本地 `/ats-checker` 文本解析；检查项停在格式可读性与字面匹配，没有五视角分离、阶段校准或递进追问 |
| **Resume-Matcher** | Apache-2.0（免费开源 / 29,594 ★） | 本地 FastAPI + Next.js + Ollama JD 匹配与改写 | 围绕单一复合 ATS 分数做 JD 关键词对齐和 AI 改写，需要起 Python + SQLite + Playwright 服务，且依然鼓励贴着 JD 改写个人原本的话术 |
| **RenderCV** | MIT（免费开源 / 18,131 ★） | YAML + JSON Schema 编译 Typst PDF | 极好的“简历即代码”纯排版编译器，但刻意不做任何内容诊断、口径核查或面试准备 |
| **Resume Worded** | 商业 SaaS（Pro \$49/月、\$229/年） | 简历与 LinkedIn 逐条打分 + Magic Write | 用“冲刺 90+ 分”驱动人不断往句子里塞百分比，还提供 Cloud AI 一键润色，恰好容易制造“纸面 90 分、现场扛不住两轮”的假象 |
| **Jobscan** | 商业 SaaS（免费 5 次/月，\$49.95/月） | 单 JD 关键词对比与“80%+ 匹配率” | 真实 ATS 并不按它的复合匹配率淘汰人；仅支持英文，且过分引导字面复制 JD 词汇 |
| **Teal HQ** | 商业 SaaS（Teal+ ~\$29/30 天） | 职位看板 + 模板构建 + AI 改写要点 | 擅长批量跟踪求职管线与逐岗位微调关键词，缺乏归因核对、非连续履历交代和面试深挖检查 |

在设计方案上我本来有两个常规可选路径：要么做一套接上本地 Ollama 或云端 API 的智能改写器（像 `Resume-Matcher` 那样输入简历和 JD 直接吐出一版“优化稿”），要么像传统打分器那样算一个加权总分。两条路最后都被我放弃了，约束很具体：

1. **为什么不做“一键 AI 改写”和后端大模型服务**：一来我自己在咨询和带人时就坚持从来不替人代写简历、也不接管整体大纲；二来从工程部署和隐私边界看，一旦引入 Python 后端或必须填写 API Key 才能分析，很多非技术背景或对隐私敏感的候选人根本不敢把完整履历贴进去。纯 TypeScript 确定性规则编译进浏览器后，零上传、打开即算、毫秒出结果，还能把同一份逻辑直接复用到命令行和只读 MCP 工具里。
2. **为什么刻意拒绝 0–100 总分**：同一个候选人，把一段“负责组件开发、性能提升 50%”写进简历里，在 HR 关键词初筛眼里可能看着还算工整，在交叉验证面试官眼里却因为缺少原基线和个人切片直接亮红灯。用一个总分把这两种截然相反的信号平均掉，不仅丢失了最关键的动作提示，还会误导候选人去刷分数。

## 五束光谱、风险扫描与三层追问怎么串起来

整个引擎把同一份 Markdown 或 `resume.json` 简历输入拆成四条流水线处理，最后只输出人类判断线索和演练清单：

```mermaid
flowchart LR
    Input["Markdown or resume.json + Optional JD"] --> Parser["Deterministic Parser and Metric Tokenizer"]
    Parser --> Scanner["Anti-AI-Bloat, Attribution and Ceiling Scanner"]
    Scanner --> Triage["Keep / Narrow / Cut Triage"]
    Parser --> Lenses["Five Reader Spectra (No Composite Score)"]
    Scanner --> Lenses
    Triage --> Probes["3-Tier Cascading Probes (L1 -> L2 -> L3)"]
    Scanner --> Bridge["Interview Compass Bridge (Domains A-H)"]
    Probes --> Brief["Zero-Ghostwriting Defense Brief"]
    Bridge --> Brief
```

具体到代码层，核心结构分成四块：

**第一块是分阶段校验的“五束审阅光谱”（`src/engine/lenses.ts`）。** 引擎要求先选定目标阶段（`Intern`、`Campus / New Grad`、`Mid-Senior IC`、`Engineering Manager`），以及两个从实际咨询案例里抽出来的开关——**非连续/被动转岗经历**（检查是否客观说明了业务关停或平调背景，而不是硬拗虚假向上曲线）和**圈内爱好跨界**（注入商业模式、人的协作、KPI 考核、热爱与职责边界四问）。同一个词在不同阶段待遇不同：校招保留准确技术名词（编解码、MSE、GC、状态机）能帮 HR 和基础面确认基本盘；但到了中高级还在大段罗列技术栈却看不出业务价值链，或者管理岗通篇还在写“修 SQL 慢查询、写 15 个看板接口”，就会被直接标成阶段错位。

![五束审阅光谱诊断工作台](./docs/screenshots/hero.webp)

**第二块是反 AI 套话、归因边界与无分母数字扫描器（`src/engine/scanner.ts`）。** 规则库专门抓五类面试现场最容易翻车的写法：
- **归因膨胀（`attribution-inflation`）**：用“主导全栈 / 从 0 到 1 架构 / spearheaded company-wide”包装多团队或全平台成果，却不交代团队人数和个人切片；
- **无分母数字（`denominator-free-metric`）**：孤零零写着“提升 50% / 吞吐 3 倍”，没有基线原值、样本窗口或反指标护栏——这时候扫描器不怂恿你现编一个新数字，而是给出诚实的替代核验清单（比如落回“从偶发不可复现到可回放定位”，或“把起播耗时与客户端内存峰值压到同类产品的线上稳定水准”）；
- **执行流水账（`execution-log`）**：把“负责接口联调、完成前端页面”写满篇幅，且先剥离 AI 套话之后再检验是否真有“痛点 → 业务/留存/稳定性 → 技术指标”价值链条；
- **AI 套话与 20%–30% 改写上限（`ai-veneer-ceiling`）**：抓出跨公司跨岗位可互换的空洞大词，并统计越界声明比例——明确提示改简历只能释放约 20% 到 30% 的表达空间，强行包装只会把淘汰节点从初筛推迟到面到一半被拆穿；
- **逐条 `Keep / Narrow / Cut` 分诊**：每段经历按 Top 3 亮点原则压缩，多余的流水账直接建议裁剪（Cut），有真实底子但口径不清的建议收窄范围（Narrow）。

**第三块是“视频播放器测试”三层追问树（`src/engine/probes.ts`）。** 为筛选出的 3–4 条核心或高风险描述，按领域机制包（视频编解码/GC/多开内存、支付幂等与对账、AI 评估护栏、前端状态与渲染、EM 预算与算力调动）生成逐层加深的追问：`L1 背景归属与基线（交叉面） -> L2 约束条件与放弃的替代方案（基础面） -> L3 线上故障与因果界限（主管与跨级面）`。卡片底部都会附一句提醒：**这些选型代价与替代方案留到 90 秒口头回答里展开，不要硬塞满简历纸面**。

![分诊卡片与三层递进追问树](./docs/screenshots/probes-and-triage.webp)

**第四块是直连 `Liyuk/interview-compass` 的能力映射（`src/bridge/interview-compass.ts`）。** 凡是被标出归因越界、数字缺少基线或 AI 包装过满的条目，都会直接映射回 Interview Compass 已发布的 `A–H` 能力域（重点落在 `C` 指标与因果、`H` 贡献归属/诚信/边界），附带 `1–4` 档证据锚点对照和双语直达链接（如 `?profileRole=...&profileStage=...` 与对位真题），并支持一键导出遵循相同准则（只引原句、不编造、不给背诵示范稿）的联合校准提纲。

![Before vs After 校准前后实测对照](./docs/screenshots/before-after-diff.webp)

## 真实候选人的 15 分钟三步体检闭环（`v1.2.0`）

投递高意向岗位或进入年度晋升述职前，花 15 分钟在投递前跑完三步闭环，目的很直接：**把“本来会在一轮二轮被问穿的脆弱表达”，提前在无人的本地浏览器里拆掉并改实**。

1. **第 1 步 · 本地 PDF / Markdown 零上传入口（Self-Audit vs Case Studies）**：打开工作台直接停在 **“审我自己的 PDF / Markdown 简历”** 手稿红笔审阅流，支持直接拖入 `.pdf`、`.md`、`.txt` 或 `.json`（JSON Resume），或者一键载入 **“单条经历速检 (1–3 条)”** 与目标 JD。PDF 通过静态托管在 `docs/vendor/pdfjs/` 的 `pdfjs-dist` Worker 在浏览器本地完成按 `(y, x)` 坐标的阅读顺序与要点还原——零外部 CDN、零服务端存储。
2. **第 2 步 · 红笔逐条模拟拷打与当场改实（`Drill & Revise Bullet`）**：每条被红笔标出的经历旁都配有交互式三层追问步进器（`L1 个人归属 -> L2 约束与替代方案 -> L3 失效模式与指标因果`）与三项自检勾选（收窄到个人切片 / 删掉空洞声明 / 说清原基线与分母）。直接在工作台内就地修改这句原文时，确定性扫描器会在每次按键后立即重算——当场看到红笔警报转成森林绿 `within-ceiling (KEEP)`。改完后一键导出 **`revised-resume.md`**（修订后的 Markdown 简历）和 **`interview-defense-cheatsheet.md`**（上场前 90 秒三层防露馅与指标核对速查表）。
3. **第 3 步 · 下一步校准与人类 1v1 对齐**：把未彻底解决或最关键的弱点，直接点进匹配阶段与岗位的 **[Interview Compass](https://liyuk.github.io/interview-compass/zh/)**（重点训练 `Domain C` 指标因果与 `Domain H` 贡献归属/诚信）；需要找导师或同行做 1v1 简历与晋升校准时，一键点击 **“复制脱敏诊断摘要”**（自动掩码姓名、邮箱、电话、链接与公司名），带着五束光谱姿态与缺口清单去对齐，也可以顺手订阅 [`liyuk.com` FIELD NOTES](https://liyuk.com) 继续跟踪工程判断力笔记。

![逐条交互拷打与当场改实实时转绿](./docs/screenshots/interactive-drill.webp)

## 用四组合成基准案例实测了什么

为了验证规则在真实语境下不会误伤扎实写法、又能稳定拦住典型包装缺陷，我在仓库里固化了四组中英双语样本（校招前端视频播放器、含业务线关停平调的资深前端、资深电商清结算后端、工程管理者 EM），每组各写一版“过度包装 Before”和一版“证据落地 After”。运行 `npm test` 与 `npm run build:demo` 得到的确定性对照如下：

| 样本 | 阶段与方向 | 高危警报（`Before → After`） | 总警报（`Before → After`） | 五视角姿态与上限变化 |
| --- | --- | --- | --- | --- |
| **校招前端（视频播放器）** EN / ZH | `campus` / `frontend` | `4 → 0` / `3 → 0` | `9 → 0` / `9 → 0` | `exceeds-defensible-depth → within-ceiling`；后版全数转为 `grounded` |
| **资深前端（含关停转岗）** EN / ZH | `mid-senior` / `frontend` | `4 → 0` / `5 → 0` | `11 → 0` / `12 → 0` | 补充客观转岗背景与 90 天工单/P95 护栏后，五视角全部 `grounded` |
| **Staff 电商交易后端** EN / ZH | `mid-senior` / `backend` | `3 → 0` / `2 → 0` | `4 → 0` / `6 → 0` | 拆清个人退款状态机边界与 420 万笔零重复退款/PCI 合规审计证据 |
| **工程管理者（EM）** EN / ZH | `em` / `engineering` | `2 → 0` / `3 → 0` | `4 → 0` / `6 → 0` | 从编码流水账转为人选席位配置、28% GPU 算力预算博弈与零流失机制 |

当前仓库已进入 `v1.2.0` 可运行状态（`active`）：严格 `tsc --noEmit` 通过，`node --test` 共 **18/18** 项测试（覆盖反总分/反代写硬不变量、阶段与跨界校准、`pdfjs-dist` 坐标还原与真实 `.pdf` 样本解析、`resume.json` 与合规检查、`Seed=20261214` 回归、逐条当场改实重算、`revised-resume.md` 与 `interview-defense-cheatsheet.md` 导出、脱敏诊断摘要、CLI 与只读 stdio MCP 协议）与 `npm pack --dry-run` 全部通过；GitHub Pages 静态工作台在无头 Chromium `1440×900` 下验证真实 PDF 上传与中英双语视图零报错。

## 目前的局限与明确不做什么

这套实现刻意留了三处工程折中：第一，PDF 本地解析依赖文件自身包含可选中文字层（纯图片扫描件 PDF 会明确提示改贴纯文本或先在本地做 OCR），复杂多栏简历还原后也建议在左侧文本框快速目视扫一眼换行；第二，所有规则都是基于中英工程职场常见句式与语义模式写的确定性启发式规则，一定存在识别不到的委婉包装或行业专有黑话，必须由候选人或导师配合三层追问口头自查；第三，没有内置 LLM 自动接入，外部模型演练只提供可复制的零代写 Prompt。

最后把边界划死，以下事情 `resume-prism` **明确不做**：

- **不做排版设计器或 PDF 生成器**：请使用 [Reactive Resume](https://github.com/reactive-resume/reactive-resume) 或 [RenderCV](https://github.com/rendercv/rendercv)。
- **不做一键 AI 改写、润色或生成简历大纲**：这会直接制造它本来要拦截的“现场一问就垮”的脆弱包装。
- **不给 0–100 综合分或录用/淘汰建议**：诊断结论永远只落在“五类读者各自的怀疑点与缺口证据”，最终判断留给人。
- **不做 HR 批量筛选器或海投自动填表机**：它服务的对象是认真准备高意向岗位、愿意先在纸面上把吹过的牛收回来再练透事实的工程师与管理者。
