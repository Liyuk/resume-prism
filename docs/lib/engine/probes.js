const DOMAIN_PACKS = [
    {
        id: 'video-player',
        label: { zh: '视频播放器与媒体链路深挖（Video Player Test）', en: 'Video Player & Media Pipeline' },
        pattern: /(?:\bvideo\b|\bplayer\b|\bcodecs?\b|h\.264|h\.265|\bmse\b|\bhls\b|\bffmpeg\b|\bpreload\w*\b|视频|播放器|编码流|硬解码|预加载|起播|完播)/i,
        l2Mechanism: (b) => ({
            zh: `围绕“${b.techTerms.slice(0, 4).join(' / ') || '播放器链路'}”追问底层机制：当时怎么做的技术选型？底层用什么编解码格式（H.264/H.265/硬解码与软解码兜底）？多标签页或软件多开时 CPU 与内存峰值怎么硬控？容器是虚拟化还是状态解耦，有没有滑动窗口与垃圾回收（GC）策略？`,
            en: `Mechanism probe on [${b.techTerms.slice(0, 4).join(', ') || 'playback pipeline'}]: How did you choose codecs and handle hardware vs. software decoding fallback? How did you cap CPU and memory across multiple browser tabs or app instances, handle prefetch/preload budgets, virtualize or decouple the container, and trigger sliding-window GC reclamation?`,
        }),
        l2Exposes: {
            zh: '拆穿“只调用过三方播放器 SDK 却写成自研性能调优”的空壳包装，检验前端链路与内存生命周期真功夫。',
            en: 'Separates real media/runtime engineering from thin SDK wrapper work by testing codecs, buffering windows, and GC lifecycle.',
        },
        l3Failure: () => ({
            zh: '线上出过什么播控故障（例如首帧黑屏、Seek 卡死、内存泄漏导致标签页 OOM 崩溃）？如果没拿到最终留存归因，你如何把“起播耗时与内存峰值”对齐到同类产品的稳定基线，又放弃了哪套复杂度更高的解码方案？',
            en: 'What failed in production (e.g., black first frame, seek deadlock, multi-tab OOM crash)? How did you isolate playback startup/memory stability from seasonal traffic shifts, and which higher-complexity buffering option did you reject?',
        }),
    },
    {
        id: 'payments-consistency',
        label: { zh: '支付一致性、幂等与对账链路', en: 'Consistency, Idempotency & Reconciliation' },
        pattern: /(?:\bidempoten\w*\b|\breconcil\w*\b|\bpayments?\b|\brefunds?\b|\bledgers?\b|\bqueues?\b|\bkafka\b|\bretr(?:y|ies)\b|\btimeouts?\b|幂等|对账|退款|支付|状态机|异步队列|资损|回滚)/i,
        l2Mechanism: (b) => ({
            zh: `围绕“${b.techTerms.slice(0, 4).join(' / ') || '一致性和超时处理'}”深挖：当外部支付/退款请求超时导致状态未知时，如何区分“查询状态”与“再次执行”的风险？幂等键、状态机版本校验与异步对账窗口怎么设，重放旧回调或并发重试怎么防止重复出款？`,
            en: `Mechanism probe on [${b.techTerms.slice(0, 4).join(', ') || 'consistency boundary'}]: When an external call times out in an unknown state, how do you separate status queries from side-effect retries? How are idempotency keys, version checks, and asynchronous reconciliation windows enforced against duplicate side effects?`,
        }),
        l2Exposes: {
            zh: '区分“背过幂等名词”与“真正想清楚授权失效、状态未知暂停、资金对账和异常恢复边界”。',
            en: 'Distinguishes repeating the word "idempotency" from handling unknown external states, auth expiry, and reconciliation recovery.',
        },
        l3Failure: () => ({
            zh: '如果对账系统本身延迟或下游消息乱序到达，这套设计最先在哪里坏掉？你为了零资损/零重复退款付出了多少延迟或人工复核队列代价？',
            en: 'Where does your design degrade first under delayed settlement files or out-of-order webhooks? What latency or manual review queue cost did you accept to keep unresolved duplicates at zero?',
        }),
    },
    {
        id: 'ai-rag-eval',
        label: { zh: 'AI / RAG 评估治理与边界', en: 'AI / RAG Evaluation & Governance' },
        pattern: /(?:\brag\b|\bllms?\b|\bagents?\b|\beval\w*\b|\bprompts?\b|\bretrieval\b|\bhallucinations?\b|\bbenchmarks?\b|\btokens?\b|大模型|智能体|召回|评估|幻觉|护栏|模型)/i,
        l2Mechanism: (b) => ({
            zh: `围绕“${b.techTerms.slice(0, 4).join(' / ') || 'AI 链路'}”追问：评估样本集（eval set）怎么抽样构造，样本量多大、怎么防止数据泄漏？检索排序与重排延迟预算怎么拆，当模型输出不确定或上下文越权时，如何触发拒答或人工接管，而不是盲目重试？`,
            en: `Mechanism probe on [${b.techTerms.slice(0, 4).join(', ') || 'AI system'}]: How was your evaluation dataset constructed, what was its sample size, and how did you prevent benchmark leakage? How did you enforce retrieval latency budgets, permission boundaries, and abstention/human fallback instead of blind retries?`,
        }),
        l2Exposes: {
            zh: '区分“套壳调用提示词”与“真正做过基线对照、成本控制、权限边界和失败降级”。',
            en: 'Separates prompt wrapping from rigorous baseline comparisons, cost/latency budgeting, permission boundaries, and failure containment.',
        },
        l3Failure: () => ({
            zh: '在哪些真实样本上模型还是翻了车（幻觉、旧文档未撤回、工具调用重复副作用）？除了“准确率”，你同时盯着哪几个反指标（延迟、Token 成本、误拦截率）？',
            en: 'On which failure modes did the model still break (stale docs, hallucinations, duplicate tool side effects)? Which counter-metrics (p95 latency, token cost, false abstention) tracked alongside accuracy?',
        }),
    },
    {
        id: 'frontend-runtime',
        label: { zh: '前端状态边界、虚拟化与渲染性能', en: 'Frontend State, Virtualization & Rendering' },
        pattern: /(?:\breact\b|\bvue\b|\bdom\b|\bvirtualiz\w*\b|\blcp\b|\bcls\b|\bcache\b|\bstate\b|\bfrontend\b|前端|虚拟化|渲染|组件|状态|缓存)/i,
        l2Mechanism: (b) => ({
            zh: `围绕“${b.techTerms.slice(0, 4).join(' / ') || '前端架构'}”追问：组件状态与持久化边界怎么划分，超长列表或高频交互下如何避免主线程长任务与重排抖动？浏览器端缓存失效和并发请求竞态怎么处理？`,
            en: `Mechanism probe on [${b.techTerms.slice(0, 4).join(', ') || 'frontend runtime'}]: How did you partition state boundaries, prevent main-thread long tasks or layout thrashing under dense updates, and guard against stale async responses or cache race conditions?`,
        }),
        l2Exposes: {
            zh: '验证是否真理解浏览器渲染管线、事件循环与状态一致性，而非停留在业务组件拼装。',
            en: 'Checks genuine understanding of browser rendering, scheduling, and async state races beyond wiring UI components.',
        },
        l3Failure: () => ({
            zh: '如果用户弱网、低端机或无障碍键盘导航场景下出问题，你的方案会先在哪里退化？实测指标是实验室 Lighthouse 还是线上 RUM 分位值？',
            en: 'Where does this degrade first on low-end devices, flaky networks, or keyboard/accessibility flows? Were numbers lab synthetic tests or field RUM percentiles?',
        }),
    },
    {
        id: 'em-resource-mobilization',
        label: { zh: '团队机制、席位配置与预算/算力博弈', en: 'Staffing, Budgets & Organizational Alignment' },
        pattern: /(?:\bbudgets?\b|\bheadcount\b|\bcompute\b|\bgpu\b|\bhardware\b|\bstaffing\b|\bdelegation\b|\bskip-level\b|\bmanagers?\b|\bteams?\b|人选|梯队|预算|算力|硬件|授权|席位|跨级|带队)/i,
        l2Mechanism: () => ({
            zh: '深挖“为什么做成”：当时把哪几类人放到了什么位置、为什么这样授权与留出升级边界？在争夺财务预算、机器/算力资源或跨部门席位时，你给跨级领导准备了哪些决策信息与放弃清单？',
            en: 'Probe WHY outcomes worked: How did you match specific people to critical seats, set delegation boundaries and escalation rules, and build the business case to defend budgets, headcount, or hardware/compute capacity to skip-level leaders?',
        }),
        l2Exposes: {
            zh: '区分“靠自己越级救火扛下来的伪管理”与“能通过人、预算、授权机制持续拿结果”的真管理者。',
            en: 'Distinguishes hero-IC firefighting in a manager title from repeatable organizational mechanisms, staffing judgment, and resource advocacy.',
        },
        l3Failure: () => ({
            zh: '如果核心骨干离职或业务目标突然收缩，这套团队机制还能不能按预期运转？当时你判断错了哪个人的适配度或资源投入，后来怎么纠偏并向团队交代？',
            en: 'If a key lead stepped away or budget tightened mid-quarter, would the mechanism hold? Which staffing or resource bet did you misjudge, and how did you course-correct?',
        }),
    },
];
function selectDomainPack(bullet, context) {
    for (const pack of DOMAIN_PACKS) {
        if (pack.id === 'em-resource-mobilization' && context.stage !== 'em' && !bullet.hasResourceMobilizationSignal) {
            continue;
        }
        if (pack.pattern.test(bullet.cleanText)) {
            return pack;
        }
    }
    if (context.stage === 'em') {
        return DOMAIN_PACKS.find((p) => p.id === 'em-resource-mobilization');
    }
    return {
        id: 'general-engineering',
        label: { zh: '工程边界与因果深挖', en: 'Engineering Constraints & Causality' },
        pattern: /.*/,
        l2Mechanism: (b) => ({
            zh: `围绕“${b.techTerms.slice(0, 4).join(' / ') || b.experienceTitle}”追问技术原理与取舍：当时约束条件（容量、延迟、兼容性、人力）是什么？还对比过哪套替代方案，为什么最终放弃了它？`,
            en: `Mechanism & trade-off probe on [${b.techTerms.slice(0, 4).join(', ') || b.experienceTitle}]: What were the hard constraints (capacity, latency, compatibility, staffing)? Which alternative design did you evaluate and reject, and at what cost?`,
        }),
        l2Exposes: {
            zh: '检验技术选型是真实权衡的结果，还是事后套用流行名词。',
            en: 'Verifies whether technical choices resulted from real constraint analysis rather than retroactive buzzwords.',
        },
        l3Failure: () => ({
            zh: '上线后出过什么非预期边界问题或故障？你如何证明结果改善归功于你的改动，而不是同期业务活动或他团队改造带来的？',
            en: 'What unexpected failure or edge case hit after launch? How do you isolate your change’s causality from parallel launches or traffic seasonality?',
        }),
    };
}
export function generateCascadingProbes(parsed, findings, triage, context, limit = 4) {
    const findingsByBullet = new Map();
    for (const f of findings) {
        const list = findingsByBullet.get(f.bulletId) ?? [];
        list.push(f);
        findingsByBullet.set(f.bulletId, list);
    }
    const triageByBullet = new Map();
    for (const t of triage)
        triageByBullet.set(t.bulletId, t);
    const bulletById = new Map();
    for (const b of parsed.bullets)
        bulletById.set(b.id, b);
    // Rank bullets: risky/load-bearing experience/project bullets first.
    const candidates = [...triage]
        .sort((a, b) => {
        const aCrit = (findingsByBullet.get(a.bulletId) ?? []).filter((f) => f.severity === 'critical').length;
        const bCrit = (findingsByBullet.get(b.bulletId) ?? []).filter((f) => f.severity === 'critical').length;
        if (bCrit !== aCrit)
            return bCrit - aCrit;
        if (b.loadBearingRank !== a.loadBearingRank)
            return b.loadBearingRank - a.loadBearingRank;
        return a.line - b.line;
    })
        .slice(0, limit);
    return candidates.map((item) => {
        const bullet = bulletById.get(item.bulletId);
        const bfs = findingsByBullet.get(item.bulletId) ?? [];
        const pack = selectDomainPack(bullet, context);
        const metricSpans = bullet.metrics.map((m) => m.raw);
        const hasMetricIssue = bfs.some((f) => f.ruleId === 'denominator-free-metric');
        const hasAttrIssue = bfs.some((f) => f.ruleId === 'attribution-inflation');
        const l1Question = {
            zh: [
                `当时你接手前系统/项目处于什么状态？团队一共几人、其他成员各自负责哪几块，哪一具体决策和实现边界是你本人独立承担的？`,
                hasMetricIssue
                    ? `针对你写的数字（${metricSpans.join('、')}）：改造前基线原值是多少、分母和统计窗口多大、同类行业正常基线在什么区间？`
                    : '',
            ]
                .filter(Boolean)
                .join(' '),
            en: [
                `What state was the system/project in before you touched it? How many engineers were on the team, what did teammates own, and which exact module or decision boundary did you personally own?`,
                hasMetricIssue
                    ? `Regarding your metric (${metricSpans.join(', ')}): what were the pre-change baseline, exact denominator, sample window, and industry norm?`
                    : '',
            ]
                .filter(Boolean)
                .join(' '),
        };
        const l1Probe = {
            tier: 'L1',
            tierLabel: { zh: 'L1 · 背景与个人归属（交叉面校验）', en: 'L1 · Context & Ownership (Cross-Check)' },
            lensOwner: { zh: '交叉验证面试官（Lens 3）', en: 'Cross-Check Interviewer (Lens 3)' },
            question: l1Question,
            whatItExposes: {
                zh: hasAttrIssue
                    ? '直接拆解“团队成果写成个人主导”的边界；如果讲不清同行做了什么，个人贡献可信度立刻归零。'
                    : '锁定项目起点与团队分工，避免后两轮追问陷入模糊归因。',
                en: hasAttrIssue
                    ? 'Directly separates team accomplishments from personal ownership; inability to name peer boundaries collapses credibility.'
                    : 'Establishes pre-existing state and peer boundaries before diving into mechanism depth.',
            },
            triggeredBy: [
                ...(bullet.authorityVerbs.length ? bullet.authorityVerbs : []),
                ...(metricSpans.length ? metricSpans : ['ownership-baseline']),
            ],
        };
        const l2Probe = {
            tier: 'L2',
            tierLabel: { zh: 'L2 · 约束条件与替代方案（基础面深挖）', en: 'L2 · Constraint & Alternative Considered (Fundamentals)' },
            lensOwner: { zh: '基础面面试官（Lens 2）', en: 'Fundamentals Interviewer (Lens 2)' },
            question: pack.l2Mechanism(bullet),
            whatItExposes: pack.l2Exposes,
            triggeredBy: bullet.techTerms.length ? bullet.techTerms.slice(0, 5) : [pack.id],
        };
        const l3Probe = {
            tier: 'L3',
            tierLabel: { zh: 'L3 · 失效模式与指标因果（主管与跨级面）', en: 'L3 · Failure Mode & Metric Causality (HM & Skip-Level)' },
            lensOwner: { zh: '直属主管 & 跨级领导（Lens 4 / 5）', en: 'Hiring Manager & Skip-Level (Lens 4 / 5)' },
            question: pack.l3Failure(bullet),
            whatItExposes: {
                zh: '检验你是否真正见过线上故障与业务反指标，还是只停留在纸面结果叙事。',
                en: 'Tests whether you faced real production edge cases and isolated causality along the business value chain.',
            },
            triggeredBy: bfs.length ? bfs.map((f) => f.ruleId) : ['value-chain-causality'],
        };
        return {
            bulletId: bullet.id,
            line: bullet.line,
            bulletText: bullet.cleanText,
            triageAction: item.action,
            domainPackId: pack.id,
            domainPackLabel: pack.label,
            probes: [l1Probe, l2Probe, l3Probe],
            defenseReminder: {
                zh: '视频播放器原则：上面这些选型细节、替代方案与故障取舍“不要硬塞满简历纸面”，简历只写干净可核验的结果钩子，把三层追问留到 90 秒现场拆解。',
                en: 'Video Player Rule: keep rejected alternatives and deep trade-offs OFF the resume page; plant a clean outcome hook and hold this 3-tier defense ready for a 90s live probe.',
            },
            selfCheckPrompt: {
                zh: item.action === 'keep'
                    ? '自检：能否不看稿在 90 秒内连续答穿 L1 -> L2 -> L3？如果 L2/L3 卡住，说明纸面表述仍需收窄。'
                    : '自检：先按上面三层追问口头答一遍；凡是答不上口径或细节的那半句，立即从简历删掉或收窄。',
                en: item.action === 'keep'
                    ? 'Self-test: can you defend L1 -> L2 -> L3 in 90s without notes? If L2/L3 stalls, narrow the claim on paper.'
                    : 'Self-test: answer L1 -> L2 -> L3 aloud first; any clause whose baseline or mechanism stalls must be narrowed or cut.',
            },
        };
    });
}
