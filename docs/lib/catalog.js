export const ENGINE_VERSION = '1.2.0';
export const STAGE_PROFILES = {
    intern: {
        id: 'intern',
        compassStageId: 'junior-engineer',
        tier: 'entry',
        label: { zh: '实习生（Intern）', en: 'Intern' },
        summary: {
            zh: '证明理解团队协作流程，并在清晰边界内稳定交付具体任务。',
            en: 'Demonstrate understanding of team workflow and reliable delivery of bounded tasks.',
        },
        whatItMustProve: {
            zh: '拆清团队交付 vs 个人完成的部分；保留准确的栈与工具锚点以证明基本功可读。',
            en: 'Separate team work from personal slice; keep accurate stack/tool anchors to prove baseline literacy.',
        },
        keywordStrategy: {
            zh: '准确技术关键词有助证明基础素养，但避免用“架构/主导全栈”等越级动词包装单模块实现。',
            en: 'Accurate technical terms help prove baseline fluency; avoid wrapping bounded module work in VP/architect verbs.',
        },
        maxRecommendedHighlightsPerExperience: 3,
    },
    campus: {
        id: 'campus',
        compassStageId: 'junior-engineer',
        tier: 'entry',
        label: { zh: '校招 / 应届生（Campus / New Grad）', en: 'Campus / New Grad' },
        summary: {
            zh: '在 AI 拉高初阶门槛的当下，证明主动性、协作能力、取舍判断与可核验的基础功。',
            en: 'Under an AI-raised entry bar, prove initiative, collaboration, trade-off judgment, and verifiable fundamentals.',
        },
        whatItMustProve: {
            zh: '避免只列需求流水账，也不要把局部实现吹成“从0到1公司级主导”；讲清个人时间/精力取舍与稳定基线。',
            en: 'Avoid Jira logs and senior-level inflation; anchor personal effort trade-offs and verifiable stability/reproducibility shifts.',
        },
        keywordStrategy: {
            zh: '保留清晰准确的工程技术词（如编解码/状态管理/索引/压测口径），前提是每一项都能扛住两层原理追问。',
            en: 'Keep crisp technical keywords (codecs, state boundaries, indexing, load checks) only where you can defend two layers of mechanism probes.',
        },
        maxRecommendedHighlightsPerExperience: 3,
    },
    'mid-senior': {
        id: 'mid-senior',
        compassStageId: 'senior-engineer',
        tier: 'senior',
        label: { zh: '中高级个人贡献者（Mid-Senior IC）', en: 'Mid-Senior IC' },
        summary: {
            zh: '执行和基础协作已是默认前提；必须证明在复杂约束下推进卡点、解决一类问题并连接业务结果。',
            en: 'Execution and basic collaboration are table stakes; prove unblocking ambiguity, solving a class of problems, and tying work to outcomes.',
        },
        whatItMustProve: {
            zh: '按“业务价值链 → 留存/体验/稳定性信号 → 可核验技术指标”组织经历，讲清取舍边界而不是堆叠技术名词。',
            en: 'Follow the Business Value Chain -> Retention/UX/Stability -> Verifiable Tech Metric arc; cut raw keyword dumping.',
        },
        keywordStrategy: {
            zh: '堆砌通用技术词几乎不再加分；聚焦领域约束、合规/可靠性要求与可归因的系统杠杆。',
            en: 'Stack keyword stuffing loses value here; focus on domain constraints, compliance/reliability trade-offs, and attributable leverage.',
        },
        maxRecommendedHighlightsPerExperience: 3,
    },
    em: {
        id: 'em',
        compassStageId: 'engineering-manager',
        tier: 'manager',
        label: { zh: '工程管理者（Engineering Manager）', en: 'Engineering Manager' },
        summary: {
            zh: '证明做成了什么、为什么做成，以及如何调动人/席位、预算、算力与跨级支持。',
            en: 'Prove what got done, why it worked, and how you mobilized people, budgets, hardware/compute, and skip-level alignment.',
        },
        whatItMustProve: {
            zh: '脱离纯 IC 写代码/修 Bug 流水账，讲清楚岗位配置、授权边界、资源博弈与组织机制的因果。',
            en: 'Move past IC task checklists to show role staffing, delegation boundaries, budget/compute advocacy, and repeatable team mechanisms.',
        },
        keywordStrategy: {
            zh: '保留足够的架构/工程判断锚点表明能守住底线，但主叙事必须围绕人员、资源、预算与业务结果负责。',
            en: 'Keep enough technical judgment anchors to show craft floor, while centering narrative on staffing, budgets, alignment, and outcomes.',
        },
        maxRecommendedHighlightsPerExperience: 3,
    },
};
export function normalizeStageId(input) {
    const normalized = input.trim().toLowerCase();
    if (normalized === 'intern')
        return 'intern';
    if (normalized === 'campus' ||
        normalized === 'new-grad' ||
        normalized === 'junior' ||
        normalized === 'junior-engineer') {
        return 'campus';
    }
    if (normalized === 'mid-senior' ||
        normalized === 'mid' ||
        normalized === 'mid-level' ||
        normalized === 'mid-level-engineer' ||
        normalized === 'senior' ||
        normalized === 'senior-engineer' ||
        normalized === 'staff' ||
        normalized === 'staff-engineer') {
        return 'mid-senior';
    }
    if (normalized === 'em' ||
        normalized === 'manager' ||
        normalized === 'engineering-manager' ||
        normalized === 'manager-of-managers') {
        return 'em';
    }
    return 'mid-senior';
}
export const ROLE_PROFILES = {
    engineering: {
        id: 'engineering',
        label: { zh: '通用软件工程（Engineering）', en: 'General Software Engineering' },
        evidenceFocus: {
            zh: '设计决策、实现与评审记录、验证基线及线上运行反馈；明确区分本人动作。',
            en: 'Design decisions, implementation/review records, validation baselines, and operational feedback; isolate personal actions.',
        },
        coreKeywords: [
            'architecture', 'testing', 'reliability', 'observability', 'latency', 'ci/cd',
            'sql', 'api', 'cache', 'rollback', '架构', '可观测性', '可靠性', '压测', '回滚',
        ],
    },
    frontend: {
        id: 'frontend',
        label: { zh: '前端工程（Frontend）', en: 'Frontend Engineering' },
        evidenceFocus: {
            zh: '交互与状态边界、组件解耦、虚拟化/内存回收、性能指标及真实浏览器验证。',
            en: 'Interaction and state boundaries, virtualization/memory reclamation, performance telemetry, and browser validation.',
        },
        coreKeywords: [
            'typescript', 'react', 'vue', 'dom', 'virtualization', 'codec', 'webgl',
            'memory', 'gc', 'lcp', 'cls', 'accessibility', '虚拟化', '内存回收', '播放器', '起播耗时', '性能',
        ],
    },
    backend: {
        id: 'backend',
        label: { zh: '后端工程（Backend）', en: 'Backend Engineering' },
        evidenceFocus: {
            zh: '接口与数据一致性、幂等与对账、容量边界、迁移、压测及故障隔离证据。',
            en: 'API and data consistency, idempotency and reconciliation, capacity/failure semantics, migrations, and load evidence.',
        },
        coreKeywords: [
            'idempotency', 'reconciliation', 'queue', 'database', 'postgres', 'redis',
            'kafka', 'p99', 'consistency', 'migration', '幂等', '对账', '事务', '分布式', '分片',
        ],
    },
    mobile: {
        id: 'mobile',
        label: { zh: '客户端工程（Mobile）', en: 'Mobile Engineering' },
        evidenceFocus: {
            zh: '客户端生命周期、离线与同步、帧率/电量/内存预算、兼容性及灰度回滚证据。',
            en: 'Client lifecycle, offline sync, frame/battery/memory budgets, device compatibility, and staged rollback.',
        },
        coreKeywords: [
            'ios', 'android', 'swift', 'kotlin', 'lifecycle', 'offline', 'crash',
            'oom', 'fps', 'battery', '帧率', '卡顿', '崩溃', '离线', '灰度',
        ],
    },
    'ai-engineer': {
        id: 'ai-engineer',
        label: { zh: 'AI 工程（AI Engineering）', en: 'AI Engineering' },
        evidenceFocus: {
            zh: '评估样本集、基线对比、检索/模型/工具边界、失败恢复及质量与成本记录。',
            en: 'Evaluation samples, baseline comparisons, retrieval/model/tool boundaries, failure recovery, and quality/cost records.',
        },
        coreKeywords: [
            'eval', 'rag', 'retrieval', 'benchmark', 'latency', 'guardrail', 'hallucination',
            'agent', 'token', 'prompt', '评估', '召回', '基线', '幻觉', '护栏', '成本',
        ],
    },
    data: {
        id: 'data',
        label: { zh: '数据工程（Data Engineering）', en: 'Data Engineering' },
        evidenceFocus: {
            zh: '指标口径与时间语义、血缘质量、可复算链路、归因边界及实验护栏。',
            en: 'Metric grain and time semantics, lineage quality, reproducible pipelines, attribution limits, and experiment guardrails.',
        },
        coreKeywords: [
            'etl', 'warehouse', 'lineage', 'attribution', 'experiment', 'a/b', 'sql',
            'spark', 'flink', 'denominator', '口径', '归因', '留存', '样本量', '实验',
        ],
    },
};
export function normalizeRoleId(input) {
    const normalized = input.trim().toLowerCase();
    if (normalized in ROLE_PROFILES)
        return normalized;
    if (normalized === 'fe' || normalized === 'web')
        return 'frontend';
    if (normalized === 'be' || normalized === 'server')
        return 'backend';
    if (normalized === 'ai' || normalized === 'ml' || normalized === 'llm')
        return 'ai-engineer';
    return 'engineering';
}
/**
 * Exact canonical A-H capability domains and leaf IDs verified against Liyuk/interview-compass.
 */
export const COMPASS_DOMAINS = {
    professional: {
        letter: 'A',
        id: 'professional',
        name: { zh: '专业解题与实现', en: 'Professional problem solving and implementation' },
        leaves: {
            'computer-science': { zh: '计算机基础', en: 'Computer-science foundations' },
            'coding-abstraction': { zh: '编码与抽象', en: 'Coding and abstraction' },
            debugging: { zh: '调试与定位', en: 'Debugging' },
            'system-design': { zh: '系统设计', en: 'System design' },
            'engineering-systems': { zh: '工程体系', en: 'Engineering systems' },
            'ai-engineering': { zh: 'AI 工程', en: 'AI engineering' },
            'product-discovery-design': { zh: '产品发现与体验设计', en: 'Product discovery and experience design' },
            'quality-security-safety': { zh: '质量、安全与防护', en: 'Quality, security, and safety' },
            'ai-evaluation-governance': { zh: 'AI 评估与治理', en: 'AI evaluation and governance' },
        },
    },
    'domain-modeling': {
        letter: 'B',
        id: 'domain-modeling',
        name: { zh: '业务理解与领域建模', en: 'Business understanding and domain modeling' },
        leaves: {
            'business-context': { zh: '业务上下文', en: 'Business context' },
            'product-project-model': { zh: '产品与项目模型', en: 'Product and project model' },
            'commercial-rules': { zh: '商业规则', en: 'Commercial rules' },
            'data-model': { zh: '数据模型', en: 'Data model' },
            'feature-model': { zh: '特征模型', en: 'Feature model' },
            'model-evolution': { zh: '模型演进', en: 'Model evolution' },
        },
    },
    'value-direction': {
        letter: 'C',
        id: 'value-direction',
        name: { zh: '价值判断与方向规划', en: 'Value judgment and direction setting' },
        leaves: {
            'product-judgment': { zh: '产品判断', en: 'Product judgment' },
            prioritization: { zh: '优先级与取舍', en: 'Prioritization and trade-offs' },
            planning: { zh: '规划', en: 'Planning' },
            'metrics-causality': { zh: '指标与因果', en: 'Metrics and causal reasoning' },
            'investment-choices': { zh: '投入选择', en: 'Investment choices' },
            'market-economic-judgment': { zh: '市场与经济判断', en: 'Market and economic judgment' },
            'business-outcomes': { zh: '业务结果与验证', en: 'Business outcomes and validation' },
        },
    },
    delivery: {
        letter: 'D',
        id: 'delivery',
        name: { zh: '交付执行与持续运营', en: 'Delivery and ongoing operations' },
        leaves: {
            decomposition: { zh: '问题拆解', en: 'Problem decomposition' },
            'capacity-planning': { zh: '容量与依赖', en: 'Capacity and dependencies' },
            'project-management': { zh: '项目与 PMO', en: 'Project and PMO practice' },
            'operational-execution': { zh: '运营执行', en: 'Operational execution' },
            'reliability-incidents': { zh: '可靠性与事故', en: 'Reliability and incidents' },
        },
    },
    collaboration: {
        letter: 'E',
        id: 'collaboration',
        name: { zh: '协作沟通与影响', en: 'Collaboration, communication, and influence' },
        leaves: {
            communication: { zh: '沟通表达', en: 'Communication' },
            'conflict-navigation': { zh: '冲突处理', en: 'Conflict navigation' },
            negotiation: { zh: '协商与承诺', en: 'Negotiation' },
            'stakeholder-influence': { zh: '干系人影响', en: 'Stakeholder influence' },
            feedback: { zh: '反馈', en: 'Feedback' },
        },
    },
    'people-organization': {
        letter: 'F',
        id: 'people-organization',
        name: { zh: '人才与组织建设', en: 'People and organization building' },
        leaves: {
            'frontline-management': { zh: '一线管理', en: 'Frontline management' },
            'manager-of-managers': { zh: '二线管理', en: 'Multi-team leadership' },
            'team-design': { zh: '团队设计', en: 'Team design' },
            hiring: { zh: '招聘', en: 'Hiring' },
            'growth-development': { zh: '培养与成长', en: 'Growth and development' },
            'delegation-succession': { zh: '授权与继任', en: 'Delegation and succession' },
        },
    },
    'learning-adaptation': {
        letter: 'G',
        id: 'learning-adaptation',
        name: { zh: '学习适应与持续成长', en: 'Learning, adaptation, and sustained growth' },
        leaves: {
            'learning-transfer': { zh: '学习迁移', en: 'Learning transfer' },
            'structured-reflection': { zh: '结构化复盘', en: 'Structured reflection' },
            'resilience-recovery': { zh: '韧性与恢复', en: 'Resilience and recovery' },
            'self-direction': { zh: '自驱', en: 'Self-direction' },
        },
    },
    'work-responsibility': {
        letter: 'H',
        id: 'work-responsibility',
        name: { zh: '职业责任与工作方式', en: 'Professional responsibility and work style' },
        leaves: {
            ownership: { zh: '责任担当', en: 'Ownership' },
            integrity: { zh: '诚信', en: 'Integrity' },
            attribution: { zh: '贡献归属', en: 'Attribution' },
            boundaries: { zh: '边界', en: 'Boundaries' },
            'expectations-fit': { zh: '预期与匹配', en: 'Expectations and fit' },
        },
    },
};
export function pickText(text, locale) {
    return locale === 'en' ? text.en : text.zh;
}
