export const SYNTHETIC_SEED = 20261214;
export const SYNTHETIC_PRESETS = [
    {
        id: 'campus-new-grad',
        seed: SYNTHETIC_SEED,
        stage: 'campus',
        role: 'frontend',
        defaultNonLinearHistory: false,
        defaultHobbyCrossover: false,
        title: {
            zh: '校招 / 应届前端（视频播放器经典案例）',
            en: 'Campus / New-Grad Frontend (Video Player Test)',
        },
        personaSummary: {
            zh: '2026 届本科应届生，有 1 段视频团队实习和 1 个开源播放器课设；Before 版被 AI 包装成“从0到1主导全链路、性能提升50%”，After 版回到个人模块切片与同类产品稳定基线。',
            en: '2026 B.S. grad with one media internship and a course project; "Before" overpackages into solo full-stack leadership and +50% claims, while "After" narrows to personal module boundaries and comparable stability baselines.',
        },
        jdSample: {
            zh: '前端开发工程师（校招）：熟悉 TypeScript / React，理解浏览器渲染与媒体流播放原理，具备性能分析与内存泄漏排查基础，能在清晰边界内推进模块落地。',
            en: 'New-Grad Frontend Engineer: TypeScript / React fundamentals, browser rendering & media playback internals, memory profiling, reliable bounded delivery.',
        },
        before: {
            zh: `# 林舟 · 2026 届前端开发工程师（校招）

## 个人总结
- 具备丰富的大型项目架构经验，熟练运用 AI 赋能业务高质量发展，打造行业领先的 Web 多媒体底座。

## 实习经历
### 前端开发实习生 @ 星云互动（2025.07 - 2025.11）
- 主导 Web 端视频播放器从 0 到 1 架构设计，负责编码流接入、预加载及多开内存优化，性能提升 50%。
- 负责直播间弹幕与评论组件日常开发、接口联调及线上 Bug 修复，显著提升了团队效能与系统稳定性。
- 全面重构组件库构建流程，实现研发效率提升 3 倍，形成完整闭环。

## 项目经历
### 多标签页浏览器媒体引擎（校内项目）
- 独立搭建全链路前端播放框架，运用 React、TypeScript、WebGL、HLS、FFmpeg、Redis、Docker 等技术栈，解决全行业痛点。`,
            en: `# Lin Zhou · 2026 New-Grad Frontend Engineer

## Summary
- Seasoned frontend architect leveraging cutting-edge AI to drive operational excellence and build robust and scalable media platforms.

## Experience
### Frontend Intern @ Nebula Media (2025.07 - 2025.11)
- Spearheaded end-to-end architecture of the Web video player from scratch across the core platform, improving playback performance by 50%.
- Responsible for developing live comment UI widgets, integrating APIs, and fixing bugs, significantly improved team efficiency.
- Built from scratch a holistic component build workflow that delivered 3x developer productivity.

## Projects
### Multi-Tab Browser Media Engine (University Capstone)
- Single-handedly architected company-wide style media streaming framework using React, TypeScript, WebGL, HLS, FFmpeg, Docker, and Kubernetes.`,
        },
        after: {
            zh: `# 林舟 · 2026 届前端开发工程师（校招）

## 实习经历
### 前端开发实习生 @ 星云互动（6 人媒体播放小组，2025.07 - 2025.11）
- 针对高峰期卡顿和多标签页崩溃导致的播放流失，个人承担前端播放容器解耦与滑动窗口资源回收模块，将起播耗时与客户端内存峰值压到同类产品的线上稳定水准（压测样本 120 组 1080p 会话，多开 4 标签页无 OOM 崩溃）。
- 围绕 H.264/MSE 编码流接入中的首帧黑屏异常，补齐预加载取消令牌与错误回放日志，使该问题从偶发不可复现变为可回放、可定位。

## 项目经历
### 轻量浏览器媒体播放器实验（3 人课程项目，个人负责缓冲调度与 GC 清理）
- 基于 TypeScript、React、HLS 与 MSE 实现虚拟化播放列表与分片缓存上限控制，在 2GB 内存限制容器中验证持续播放 60 分钟无内存持续爬坡。`,
            en: `# Lin Zhou · 2026 New-Grad Frontend Engineer

## Experience
### Frontend Intern @ Nebula Media (6-person playback squad, 2025.07 - 2025.11)
- To reduce playback drop-off caused by peak-hour lag and multi-tab crashes, I personally owned container decoupling and sliding-window GC reclamation, bringing startup latency and peak client memory within the stability baseline of comparable products (verified across 120 1080p test sessions, 0 OOM crashes at 4 concurrent tabs).
- Added abort tokens for HLS/MSE prefetching and structured playback trace logs so black-first-frame defects shifted from irreproducible to deterministically replayable.

## Projects
### Browser Media Buffer Experiment (3-person team; my slice: prefetch scheduler & GC cap)
- Built virtualized media queue and segment cache eviction in TypeScript, React, MSE, and HLS; validated steady heap usage over 60-minute runs inside a 2GB container limit.`,
        },
    },
    {
        id: 'senior-frontend-fullstack',
        seed: SYNTHETIC_SEED,
        stage: 'mid-senior',
        role: 'frontend',
        defaultNonLinearHistory: true,
        defaultHobbyCrossover: false,
        title: {
            zh: '资深前端 / 全栈工程师（含业务线关停转岗履历）',
            en: 'Senior Frontend / Fullstack (with Non-Linear Pivot)',
        },
        personaSummary: {
            zh: '5 年全栈偏向前端工程，经历过原教育业务线关停后的被动平调；Before 版强拗虚假向上成长并堆砌泛化 %，After 版平实交代客观背景并把经历收敛为可验证稳定性与留存价值链。',
            en: '5-year frontend-leaning fullstack IC who navigated a business-line shutdown and lateral pivot; "Before" spins a fake upward leap and piles on buzzwords, while "After" states objective context plainly with grounded value chains.',
        },
        jdSample: {
            zh: '资深前端工程师：能主导复杂交互与状态架构升级，推进跨团队历史卡点落地，关注用户体验与留存价值链路，具备线上故障止损与质量保障意识。',
            en: 'Senior Frontend Engineer: own complex state and UX reliability upgrades, unblock stalled cross-team work, trace product retention/stability impact, uphold incident rollback discipline.',
        },
        before: {
            zh: `# 陈默 · 资深前端 / 全栈工程师

## 工作经历
### 技术专家 @ 云启教育（2023.04 - 2025.10）
- 跨级主动转型进入创新增长团队，赋能业务实现核心页面转化率提升 45%，打造行业领先的互动课堂底座。
- 负责课程工作台与后台管理系统开发，使用 React、Vue、TypeScript、Node.js、GraphQL、Redis、Kafka、Docker、K8s 等技术完成需求上线。
- 负责日常需求排期与代码评审。
- 负责老旧模块维护和样式调整。
- 协助后端完成数据导出接口联调。

### 前端开发 @ 远航科技（2021.05 - 2023.03）
- 全面重构公司级前端架构，性能大幅优化 60%，沉淀可复用方法论。`,
            en: `# Mo Chen · Senior Frontend / Fullstack Engineer

## Experience
### Lead Frontend Specialist @ CloudEd (2023.04 - 2025.10)
- Proactively elevated into the innovation growth group to drive transformative conversion gains of 45% across core classroom experiences.
- Responsible for developing course console and admin pages using React, Vue, TypeScript, Node.js, GraphQL, Redis, Kafka, Docker, and Kubernetes.
- Handled sprint planning tickets and routine code reviews.
- Worked on maintaining legacy widgets and CSS adjustments.
- Assisted backend team with CSV export endpoint testing.

### Frontend Engineer @ Voyage Tech (2021.05 - 2023.03)
- Architected company-wide frontend platform overhaul, significantly improved performance by 60% with robust and scalable solutions.`,
        },
        after: {
            zh: `# 陈默 · 资深前端 / 全栈工程师

## 工作经历
### 高级前端工程师 @ 云启教育（2023.04 - 2025.10）
- 客观背景：2024 年底原 K12 互动课业务线因组织调整关停，团队解散后平调至 B 端教务工作台组；过渡期间在兼顾历史工单收口的同时，挑起积压半年的大表单状态丢失与弱网回滚改造。
- 针对教师排课页弱网提交超时导致的重复建单与退课流失，与 2 名后端协同重构前端幂等草稿状态机与断网恢复队列，90 天内将客服反馈的“排课白屏丢单”工单从每周 28 起降至 2 起以内，同时保持提交 P95 延迟低于 320ms。
- 在 3 个业务前端仓库推行共享表单校验契约与 Playwright 关键路径回归门禁，把发布前人工冒烟耗时从 2 人日压缩到 25 分钟自动阻断，未再出现核心下单页阻塞级回滚。`,
            en: `# Mo Chen · Senior Frontend / Fullstack Engineer

## Experience
### Senior Frontend Engineer @ CloudEd (2023.04 - 2025.10)
- Context: In late 2024 the K12 interactive classroom line shut down and I took a lateral reassignment to the B2B scheduling console; while sunsetting legacy tickets, I picked up a six-month stalled reliability overhaul for offline draft recovery.
- To curb schedule-loss drop-offs during flaky-network timeouts, partnered with 2 backend engineers on a versioned local draft state machine and idempotent submit queue, cutting lost-form support tickets from 28/week to <=2/week over a 90-day window while keeping submit p95 under 320ms.
- Unified form validation contracts and Playwright smoke gates across 3 frontend repos, reducing pre-release manual regression from 2 engineer-days to a 25-minute automated check with zero checkout regressions across 14 releases.`,
        },
    },
    {
        id: 'staff-commerce-architect',
        seed: SYNTHETIC_SEED,
        stage: 'mid-senior',
        role: 'backend',
        defaultNonLinearHistory: false,
        defaultHobbyCrossover: false,
        title: {
            zh: '资深 / Staff 电商交易后端架构师（支付对账与合规）',
            en: 'Staff Commerce Backend Architect (Idempotency & Compliance)',
        },
        personaSummary: {
            zh: '7 年交易与清结算后端工程师；Before 版把多团队协同写成人均独揽、吞吐翻 3 倍无分母且缺失金融合规信号；After 版呈现业务价值链、真实 90 天对账护栏与合规隔离边界。',
            en: '7-year commerce/payments backend engineer; "Before" claims 3x throughput without baseline/counter-metrics and omits regulatory compliance; "After" grounds value chain, 90-day reconciliation guardrails, and compliance boundaries.',
        },
        jdSample: {
            zh: 'Staff Backend Engineer（金融电商清结算）：高并发订单与退款一致性设计、异步对账与资金合规审计（PCI / 资金风控），具备推进跨团队复杂技术债务的能力。',
            en: 'Staff Backend Engineer (Commerce Settlement): high-concurrency payment & refund consistency, async reconciliation, financial compliance & auditability, resolving cross-team technical bottlenecks.',
        },
        before: {
            zh: `# 陆衡 · 电商后端架构师

## 工作经历
### Staff 后端工程师 @ 聚市电商（2022.02 - 2026.08）
- 主导全公司核心交易与支付平台从 0 到 1 重构，系统吞吐量提升 3 倍，资损下降 99%。
- 负责订单退款接口开发、Kafka 队列接入与 Redis 缓存维护，降本增效成果显著。
- 负责跨部门技术对齐，打造高可用微服务中台。`,
            en: `# Heng Lu · Commerce Backend Architect

## Experience
### Staff Backend Engineer @ MarketGrid Commerce (2022.02 - 2026.08)
- Spearheaded company-wide core commerce & payment platform rebuild from scratch, achieving 3x throughput and 99% reduction in payment loss.
- Responsible for developing refund endpoints, Kafka queue consumers, and Redis caching, driving operational excellence.
- Built robust and scalable microservices and orchestrated cross-functional technical alignment.`,
        },
        after: {
            zh: `# 陆衡 · 电商交易后端工程师

## 工作经历
### 资深交易后端工程师 @ 聚市电商（8 人清结算组，个人负责退款状态机与日终对账边界，2022.02 - 2026.08）
- 针对大促峰值外部渠道超时重试引发的“状态未知重复退款”与商家纠纷，重新拆分“查询状态 vs 幂等执行退款”状态机并引入不可确认时的暂停人工对账队列，连续两个季度（总计 420 万笔退款）实现零未解决重复出款，同时退款 P99 响应稳定在 180ms 以内。
- 围绕银行合作方资金合规与 PCI 审计要求，将敏感卡号与清分凭证从业务宽表拆离为不可变审计流水账本（8 分片写入），推动 4 个上游业务团队迁移接口，在未增加业务端延迟的前提下通过年度外部合规抽检。`,
            en: `# Heng Lu · Commerce Backend Architect

## Experience
### Staff Backend Engineer @ MarketGrid Commerce (8-person settlement team; my slice: refund state machine & reconciliation boundary, 2022.02 - 2026.08)
- To eliminate duplicate-refund incidents during peak payment-gateway timeouts, separated status-probe vs. idempotent-refund execution paths and added a hold-and-reconcile review queue for unknown external states, achieving zero unresolved duplicate payouts across 4.2M refunds over two quarters while holding refund p99 under 180ms.
- To meet partner bank capital compliance and PCI audit requirements, decoupled sensitive settlement records into an immutable 8-shard audit ledger and guided 4 upstream teams through migration, passing external compliance inspection with zero added checkout latency.`,
        },
    },
    {
        id: 'engineering-manager',
        seed: SYNTHETIC_SEED,
        stage: 'em',
        role: 'engineering',
        defaultNonLinearHistory: false,
        defaultHobbyCrossover: false,
        title: {
            zh: '工程管理者（EM：脱离 IC 流水账，证明人/预算/算力调动）',
            en: 'Engineering Manager (Staffing, Budget & Compute Advocacy)',
        },
        personaSummary: {
            zh: '带过 12 人前端/基础架构团队的工程经理；Before 版通篇在写自己编码修 Bug 或空喊赋能；After 版讲清了“为什么做成”——人选配置、授权边界、GPU/算力预算争取和跨级协同。',
            en: 'EM leading 12 engineers across two pods; "Before" reads like an IC coding checklist mixed with AI fluff, while "After" proves why outcomes succeeded via seat placement, delegation, compute/budget defense, and skip-level alignment.',
        },
        jdSample: {
            zh: 'Engineering Manager：管理 10-20 人跨职能研发团队，负责梯队搭建与人才选拔、季度研发与算力预算规划、跨级协同及对业务交付结果负责。',
            en: 'Engineering Manager: lead 10-20 engineers across multiple pods, own hiring & succession, defend quarterly headcount and GPU/compute budgets, align skip-level leadership on business outcomes.',
        },
        before: {
            zh: `# 周予安 · 工程经理（Engineering Manager）

## 工作经历
### 工程经理 @ 智流云（2023.01 - 2026.10）
- 带领团队赋能业务实现 40% 增长，打造行业领先的 AI 工程效率平台。
- 编写核心微服务网关代码，实现了 15 个数据看板接口并修复了线上慢查询 Bug。
- 负责每周团队站会、需求排期和代码评审，显著提升了研发交付效率。`,
            en: `# Yu-an Zhou · Engineering Manager

## Experience
### Engineering Manager @ StreamFlow Cloud (2023.01 - 2026.10)
- Led team to drive 40% business growth and build transformative AI engineering productivity tooling.
- Wrote core microservice gateway endpoints, implemented 15 dashboard APIs, and fixed slow SQL bugs in production.
- Responsible for weekly standups, sprint planning, and code reviews, significantly improving delivery efficiency.`,
        },
        after: {
            zh: `# 周予安 · 工程经理（Engineering Manager）

## 工作经历
### 工程经理 @ 智流云（管理 12 人双小组：平台组 7 人 + 评估工具组 5 人，2023.01 - 2026.10）
- 解决“推理集群延迟飙升但各组各自扩机”的跨团队资源僵局：重构小组职责与授权边界（把 2 名资深工程师放在容量治理与发布门禁关键席位），建立负责人暂缺席仍可自动阻断灰度的值守机制，将季度重大回滚从 6 起降至 1 起，团队关键席位连续 4 个季度保持 0 流失。
- 围绕推理算力成本超支问题，向跨级 VP 与财务提交“基线评估样本 + 量化裁剪收益 + 放弃低 ROI 实验清单”的算力预算方案，在维持核心 SLA 达标前提下削减 28% 冗余 GPU 实例采购预算（由月均 42 万压缩至 30.2 万），并将节省出的算力席位转投高价值评估流水线。`,
            en: `# Yu-an Zhou · Engineering Manager

## Experience
### Engineering Manager @ StreamFlow Cloud (12 engineers across 2 pods: Platform 7 + Eval Tooling 5, 2023.01 - 2026.10)
- Resolved a cross-pod GPU over-provisioning deadlock by redefining pod boundaries and placing two senior engineers in capacity-governance and release-gate seats with explicit delegation limits, reducing quarterly Sev-1 rollbacks from 6 to 1 across 4 quarters with zero regrettable attrition in critical seats.
- Built the skip-level business case for VP & Finance combining baseline eval samples, stop-doing lists, and hardware trade-offs, cutting redundant GPU compute budget by 28% ($58k/mo -> $41.8k/mo over 2 quarters) while reallocating compute seats to customer-facing eval pipelines without SLA degradation.`,
        },
    },
];
export function getPresetById(id) {
    return SYNTHETIC_PRESETS.find((p) => p.id === id) ?? SYNTHETIC_PRESETS[0];
}
