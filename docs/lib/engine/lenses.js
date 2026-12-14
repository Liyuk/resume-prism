import { ROLE_PROFILES, STAGE_PROFILES } from "../catalog.js";
function pickCitations(findings, parsed, limit = 3) {
    const seen = new Set();
    const citations = [];
    for (const f of findings) {
        const snippet = `L${f.line}: "${f.bulletText.slice(0, 72)}${f.bulletText.length > 72 ? '...' : ''}"`;
        if (!seen.has(snippet)) {
            seen.add(snippet);
            citations.push(snippet);
        }
        if (citations.length >= limit)
            return citations;
    }
    for (const b of parsed.bullets) {
        const snippet = `L${b.line}: "${b.cleanText.slice(0, 72)}${b.cleanText.length > 72 ? '...' : ''}"`;
        if (!seen.has(snippet)) {
            seen.add(snippet);
            citations.push(snippet);
        }
        if (citations.length >= limit)
            break;
    }
    return citations;
}
function postureFromFindings(relevant) {
    if (relevant.some((f) => f.severity === 'critical'))
        return 'probe-heavy';
    if (relevant.length > 0)
        return 'needs-calibration';
    return 'grounded';
}
export function diagnoseFiveLenses(parsed, scan, jd, context) {
    const stageProfile = STAGE_PROFILES[context.stage];
    const roleProfile = ROLE_PROFILES[context.role];
    const { findings, triage } = scan;
    const isEntry = context.stage === 'intern' || context.stage === 'campus';
    // -------------------------------------------------------------------------
    // Lens 1: HR / Initial Screener
    // -------------------------------------------------------------------------
    const hrFindings = findings.filter((f) => f.ruleId === 'non-linear-narrative' ||
        f.ruleId === 'stage-mismatch' ||
        f.ruleId === 'section-bloat' ||
        f.ruleId === 'ai-veneer-ceiling');
    const hrObs = [
        {
            zh: `当前校准阶段为【${stageProfile.label.zh}】：${isEntry ? 'HR 在实习/校招阶段更关注学历、基础栈关键词与完整交付意愿；' : '到了资深与管理阶段，硬条件门禁相对放松，HR 主要看职级/职责边界是否呈扩大趋势；'}同时记住筛选松紧永远受用人部门当下供需影响。`,
            en: `Calibrated for [${stageProfile.label.en}]: ${isEntry ? 'HR enforces baseline stack keywords and hard eligibility gates early;' : 'HR screens less on rigid upfront credentials and more on whether title and capability scope expanded;'} screening flexibility tracks team supply-and-demand.`,
        },
        {
            zh: `全篇识别到 ${parsed.allTechTerms.length} 个技术锚点，时间段标记 ${parsed.dateRanges.length} 处，核心经历块 ${parsed.experienceCount} 段。`,
            en: `Detected ${parsed.allTechTerms.length} technical anchors, ${parsed.dateRanges.length} date range(s), and ${parsed.experienceCount} core experience block(s).`,
        },
    ];
    if (jd.provided) {
        hrObs.push(...jd.observations);
    }
    if (context.nonLinearHistory || parsed.hasGapOrTransitionSignals) {
        hrObs.push({
            zh: parsed.hasPlainContextStatement
                ? '非连续/转岗经历已带有客观背景交代；HR 会重点结合当下团队缺口判断你进来后能接什么活。'
                : '存在非连续/转岗特征但缺少客观一句话交代；别硬拗“每一步都在涨薪晋升”，把客观背景和 1–2 个亮点写实即可。',
            en: parsed.hasPlainContextStatement
                ? 'Non-linear transition includes objective context; HR will assess alignment with immediate team demand.'
                : 'Transition/gap signals lack a plain objective context sentence; avoid forced upward spin and pair plain facts with 1-2 honest highlights.',
        });
    }
    const hrLens = {
        lensId: 'hr-screener',
        order: 1,
        readerTitle: { zh: '1. HR / 初筛官视角', en: '1. HR / Initial Screener' },
        coreQuestion: {
            zh: '岗位基本盘对不对得上？每段移动背后的选择逻辑与叙事弧线是否通顺？',
            en: 'Do baseline keywords fit, and does the career narrative show a coherent arc and move rationale?',
        },
        posture: postureFromFindings(hrFindings),
        observations: hrObs,
        failureRisks: hrFindings.length
            ? hrFindings.slice(0, 3).map((f) => f.whyItBreaks)
            : [
                {
                    zh: '初筛过关后真正的淘汰点往往在后面四类面试官；如果为了过 HR 强行塞入未掌握的 JD 词，会把问题推迟到第一轮被拆穿。',
                    en: 'Clearing HR is rarely the true bottleneck for real experience; stuffing unowned JD keywords only defers failure to Round 1.',
                },
            ],
        calibrationPrompts: [
            {
                zh: '用两句话说清每次换岗/选项目的决定原因：什么吸引你、学到了什么、为什么离开（或受什么客观业务变化影响）。',
                en: 'Explain the move rationale between entries plainly: what drew you, what changed in scope, and why you moved (or objective business shifts).',
            },
            {
                zh: stageProfile.keywordStrategy.zh,
                en: stageProfile.keywordStrategy.en,
            },
        ],
        evidenceCitations: pickCitations(hrFindings, parsed),
    };
    // -------------------------------------------------------------------------
    // Lens 2: Fundamentals Interviewer
    // -------------------------------------------------------------------------
    const fundFindings = findings.filter((f) => f.ruleId === 'ai-veneer-ceiling' || f.ruleId === 'stage-mismatch');
    const valueBullets = parsed.bullets.filter((b) => b.techTerms.length > 0).length;
    const fundObs = [
        {
            zh: `共有 ${valueBullets}/${Math.max(1, parsed.bullets.length)} 条要点带有可追问的技术机制词（如 ${parsed.allTechTerms.slice(0, 6).join('、') || '暂无明确技术锚点'}）。基础面试官会直接顺着名词往下挖原理、边界与异常情况。`,
            en: `${valueBullets}/${Math.max(1, parsed.bullets.length)} bullets anchor verifiable technical terms (${parsed.allTechTerms.slice(0, 6).join(', ') || 'none detected yet'}). Fundamentals interviewers probe mechanisms, constraints, and failure paths directly underneath these terms.`,
        },
        {
            zh: isEntry
                ? '校招/实习阶段，清晰准确的底层机制关键词有助于证明你真的懂这门技术（而不是只用过套壳脚手架）。'
                : '中高级阶段，基础面不再满足于“调通 API”，而是把你的技术选型、内存/并发/一致性代价放进“视频播放器测试”里逐层追问。',
            en: isEntry
                ? 'At intern/campus stage, crisp stack keywords help establish baseline literacy — provided every term holds up two layers deep.'
                : 'At Senior/EM stages, fundamentals probing checks whether you understand mechanism trade-offs (latency, memory, GC, consistency, eval rigor) underneath high-level claims.',
        },
    ];
    if (parsed.allTechTerms.length < 2) {
        fundObs.push({
            zh: '当前文本缺少明确的技术机制抓手，基础面试官可能只能拿通用八股题盲测，无法围绕你做过的项目展开。',
            en: 'Few concrete mechanism anchors found; fundamentals interviewers may fall back to generic trivia instead of probing your actual work.',
        });
    }
    const fundLens = {
        lensId: 'fundamentals',
        order: 2,
        readerTitle: { zh: '2. 基础面面试官视角', en: '2. Fundamentals Interviewer' },
        coreQuestion: {
            zh: '简历技术词底下的真实原理、约束与边界条件，到底扎不扎实？',
            en: 'Do core domain principles, constraints, and failure mechanics actually hold underneath the resume terms?',
        },
        posture: parsed.allTechTerms.length < 2 ? 'needs-calibration' : postureFromFindings(fundFindings),
        observations: fundObs,
        failureRisks: [
            ...(fundFindings.slice(0, 2).map((f) => f.whyItBreaks)),
            {
                zh: '典型“视频播放器测试”陷阱：简历写了一句“开发视频播放器/优化内存”，却答不出编解码格式、多开资源控制、虚拟化或垃圾回收机制。',
                en: 'Classic "Video Player Test" failure: writing "built video player / optimized memory" without being able to unpack codecs, multi-tab limits, virtualization, or GC.',
            },
        ],
        calibrationPrompts: [
            {
                zh: '指着自己最亮眼的一条项目描述：如果面试官连追 3 层原理与异常分支，哪一层自己会开始打结？',
                en: 'Pick your proudest technical claim: if probed 3 layers deep on mechanism and edge cases, where does your certainty stop?',
            },
            {
                zh: roleProfile.evidenceFocus.zh,
                en: roleProfile.evidenceFocus.en,
            },
        ],
        evidenceCitations: pickCitations(fundFindings, parsed),
    };
    // -------------------------------------------------------------------------
    // Lens 3: Cross-Check Interviewer
    // -------------------------------------------------------------------------
    const crossFindings = findings.filter((f) => f.ruleId === 'attribution-inflation' || f.ruleId === 'denominator-free-metric');
    const metricCount = parsed.bullets.reduce((acc, b) => acc + b.metrics.length, 0);
    const crossObs = [
        {
            zh: `共检测到 ${metricCount} 个量化数字信号；触发归因夸大预警 ${findings.filter((f) => f.ruleId === 'attribution-inflation').length} 处、无基线/无分母数字预警 ${findings.filter((f) => f.ruleId === 'denominator-free-metric').length} 处。`,
            en: `Detected ${metricCount} metric token(s); flagged ${findings.filter((f) => f.ruleId === 'attribution-inflation').length} attribution-inflation issue(s) and ${findings.filter((f) => f.ruleId === 'denominator-free-metric').length} denominator-free metric(s).`,
        },
        {
            zh: '交叉面不仅核对基础功，更专门校验“我们”是不是被改写成了“我”、百分比有没有行业正常基线与统计口径、以及项目时间线是否一致。',
            en: 'Cross-checkers verify timeline consistency, separate team accomplishments from your personal contribution ("we -> I"), and test whether metrics have real baselines and denominators.',
        },
    ];
    const crossLens = {
        lensId: 'cross-check',
        order: 3,
        readerTitle: { zh: '3. 交叉验证面试官视角', en: '3. Cross-Check Interviewer' },
        coreQuestion: {
            zh: '哪部分是团队一起做的、哪一刀是你本人干的？数字口径和过程细节经不经得起核验？',
            en: 'What was team delivery vs. your personal slice, and do timelines and metric definitions survive verification?',
        },
        posture: postureFromFindings(crossFindings),
        observations: crossObs,
        failureRisks: crossFindings.length
            ? crossFindings.slice(0, 3).map((f) => f.whyItBreaks)
            : [
                {
                    zh: '即使纸面没有明显高危词，交叉面仍会随机抽查一条结果的反指标与事故/瑕疵处理（“当时出了什么问题、你的边界在哪”）。',
                    en: 'Even on clean drafts, cross-checkers probe what went wrong in that project and where your authority boundary ended.',
                },
            ],
        calibrationPrompts: [
            {
                zh: '把所有“主导/全权/提升XX%”逐一过一遍：团队一共几个人？别人做了什么？原值是多少、样本窗口多大？',
                en: 'Audit every authority verb and %: how many people were on the team, what did peers own, what was the baseline, and over what sample window?',
            },
            {
                zh: '提前在心里标出每段项目里“翻过车/做得不够好”的地方——真正做过的人一定讲得出具体边界与教训。',
                en: 'Identify one real flaw or failure mode inside each project — genuine builders always know where the cracks were.',
            },
        ],
        evidenceCitations: pickCitations(crossFindings, parsed),
    };
    // -------------------------------------------------------------------------
    // Lens 4: Direct Hiring Manager
    // -------------------------------------------------------------------------
    const hmFindings = findings.filter((f) => f.ruleId === 'execution-log' || f.ruleId === 'stage-mismatch' || f.ruleId === 'section-bloat');
    const valueChainBullets = parsed.bullets.filter((b) => b.hasValueChainSignal).length;
    const hmObs = [
        {
            zh: `业务价值链锚点检查：${valueChainBullets}/${Math.max(1, parsed.bullets.length)} 条要点体现了“痛点 → 业务/留存/稳定性变化 → 技术指标”；其余条目偏向功能交付或任务清单。`,
            en: `Value-chain check: ${valueChainBullets}/${Math.max(1, parsed.bullets.length)} bullets connect a problem to business/retention/stability outcomes and technical indicators; remaining items read closer to task delivery logs.`,
        },
        {
            zh: '直属主管最关心的不是你过去多辛苦，而是“明天进组能不能接住当下和下一阶段的难题”。',
            en: 'The direct hiring manager cares less about past busyness than whether you can take on the team’s immediate bottleneck and next-quarter problem.',
        },
    ];
    if (jd.complianceRequired && !jd.complianceSignalsInResume) {
        hmObs.push({
            zh: '目标 JD 关注合规/资金/风控要求，当前简历缺少相应处理记录，直属主管可能会担心进组后的业务适配风险。',
            en: 'Target JD emphasizes compliance/audit constraints, currently absent from the draft — a direct manager gap.',
        });
    }
    const hmLens = {
        lensId: 'hiring-manager',
        order: 4,
        readerTitle: { zh: '4. 直接招聘主管视角（Direct HM）', en: '4. Direct Hiring Manager' },
        coreQuestion: {
            zh: '进组能不能直接接住当下的活与接下来的卡点？写的是任务流水账还是结果链条？',
            en: 'Can you solve our team’s immediate bottleneck today, and are bullets framed as business value chains rather than Jira logs?',
        },
        posture: valueChainBullets === 0 && parsed.bullets.length > 0
            ? 'probe-heavy'
            : postureFromFindings(hmFindings),
        observations: hmObs,
        failureRisks: [
            ...(hmFindings.slice(0, 2).map((f) => f.whyItBreaks)),
            {
                zh: `Top 3 筛选提醒：每段经历保留 ${stageProfile.maxRecommendedHighlightsPerExperience} 条最硬的亮点，且把取舍过程留到口头面试展开，别把简历写成长篇大论的操作手册。`,
                en: `Top-3 highlights rule: keep ${stageProfile.maxRecommendedHighlightsPerExperience} strongest highlights per block, saving trade-off details for live conversation.`,
            },
        ],
        calibrationPrompts: [
            {
                zh: '先问自己：这件事带来了钱（营收/转化）吗？带不来钱，带来留存或效率/稳定性改善了吗？顺着业务链路倒推回到技术指标。',
                en: 'Ask: did this bring revenue/conversion, or retention/UX/stability? Trace backward along that chain to the verifiable tech metric.',
            },
            {
                zh: `目前标记了 ${triage.filter((t) => t.action === 'keep').length} 条 Keep、${triage.filter((t) => t.action === 'narrow').length} 条 Narrow、${triage.filter((t) => t.action === 'cut').length} 条 Cut——先砍掉稀释亮点的低信号流水账。`,
                en: `Current triage shows ${triage.filter((t) => t.action === 'keep').length} Keep, ${triage.filter((t) => t.action === 'narrow').length} Narrow, ${triage.filter((t) => t.action === 'cut').length} Cut — prune low-signal logs first.`,
            },
        ],
        evidenceCitations: pickCitations(hmFindings, parsed),
    };
    // -------------------------------------------------------------------------
    // Lens 5: Skip-Level Leader
    // -------------------------------------------------------------------------
    const skipFindings = findings.filter((f) => f.ruleId === 'hobby-boundary-gap' ||
        (context.stage === 'em' && f.ruleId === 'stage-mismatch') ||
        f.ruleId === 'attribution-inflation');
    const mobilizationCount = parsed.bullets.filter((b) => b.hasResourceMobilizationSignal).length;
    const skipObs = [
        {
            zh: context.stage === 'em'
                ? `管理与组织信号检查：发现 ${mobilizationCount} 条涉及人选配置、预算、算力/硬件或跨级协同的证据。跨级领导要确认你不仅做成过事，而且真正“知道事情为什么做成”。`
                : `潜力与边界视角：检测到 ${parsed.bullets.filter((b) => b.hasFailureOrTradeoffSignal).length} 条包含约束、边界或故障兜底思考的描述。跨级领导从这判断你的成长空间、决定权意识与对业务的理解深度。`,
            en: context.stage === 'em'
                ? `Management & resource signal check: ${mobilizationCount} bullet(s) mention staffing, budgets, compute/hardware, or skip-level alignment. Skip-level leaders test whether you know WHY outcomes worked.`
                : `Headroom & boundary view: ${parsed.bullets.filter((b) => b.hasFailureOrTradeoffSignal).length} bullet(s) signal explicit constraints, trade-offs, or rollback awareness. Skip-level leaders assess headroom, business grasp, and decision boundaries.`,
        },
    ];
    if (context.hobbyCrossover || parsed.hasHobbySignals) {
        skipObs.push({
            zh: '圈内爱好跨界视角（4 项现实检验）：商业合作模式、与人协作推动、KPI 考核承担、个人热爱与岗位职责的边界。',
            en: 'Hobby-to-Pro crossover lens (4 reality checks): commercial business model, people-facing execution, KPI accountability, and job-vs-passion boundary.',
        });
    }
    const skipLens = {
        lensId: 'skip-level',
        order: 5,
        readerTitle: { zh: '5. 跨级领导视角（Skip-Level）', en: '5. Skip-Level Leader' },
        coreQuestion: {
            zh: '成长上限、职责边界、对业务与组织的理解，以及资源调动（人/预算/算力）是否匹配？',
            en: 'Do headroom, decision boundaries, business/org understanding, and resource mobilization match the target scope?',
        },
        posture: (context.stage === 'em' && mobilizationCount === 0) || skipFindings.some((f) => f.severity === 'critical')
            ? 'probe-heavy'
            : skipFindings.length > 0 || (context.hobbyCrossover && !parsed.hasCommercialContextSignal)
                ? 'needs-calibration'
                : 'grounded',
        observations: skipObs,
        failureRisks: [
            ...(skipFindings.slice(0, 2).map((f) => f.whyItBreaks)),
            {
                zh: context.stage === 'em'
                    ? '如果管理简历通篇只见项目排期和个人写代码，却不见席位安排、预算/算力争取与跨级同步，跨级领导会把它按高阶 IC 看待。'
                    : '如果通篇只有局部执行而无全局问题定义、升级边界和业务商业理解，跨级面很难给出更高的定级与培养预期。',
                en: context.stage === 'em'
                    ? 'An EM draft full of IC tasks without seat placement, budget/compute advocacy, or upward context gets leveled as a senior IC instead of a leader.'
                    : 'Without problem framing, escalation boundaries, or commercial understanding, skip-level interviewers hesitate to bet on long-term headroom.',
            },
        ],
        calibrationPrompts: [
            {
                zh: context.stage === 'em'
                    ? '说明一个复杂项目里，你如何把对的人放到对的位置、争取预算/硬件/算力，并给上位者提供足以支持跨级支持的决策信息。'
                    : '挑一个你主动推动或上升解决的长期卡点，说明当时哪里没职责归属、你为什么选择升级或拉人协作。',
                en: context.stage === 'em'
                    ? 'For one flagship effort, articulate seat placement, how you defended budget/hardware/compute, and how you gave leaders decision-grade context.'
                    : 'Pick one chronic bottleneck you escalated or pushed forward: where were ownership lines blurry, and how did you align stakeholders?',
            },
            ...(context.hobbyCrossover || parsed.hasHobbySignals
                ? [
                    {
                        zh: '跨界四问自测：1) 公司怎么赚钱和做商业合作？2) 岗位里与人打交道怎么推进？3) 具体背什么 KPI？4) 团队需要和个人热爱冲突时怎么取舍？',
                        en: '4 Crossover Reality Checks: 1) Company commercial model? 2) People-facing workflow? 3) Concrete KPIs? 4) Where job needs override personal taste?',
                    },
                ]
                : []),
        ],
        evidenceCitations: pickCitations(skipFindings, parsed),
    };
    return [hrLens, fundLens, crossLens, hmLens, skipLens];
}
