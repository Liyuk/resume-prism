import { ROLE_PROFILES } from "./catalog.js";
const TECH_TERMS = [
    'typescript', 'javascript', 'react', 'vue', 'next.js', 'astro', 'node.js', 'python',
    'go', 'rust', 'java', 'postgres', 'postgresql', 'mysql', 'redis', 'kafka', 'rabbitmq',
    'docker', 'kubernetes', 'k8s', 'graphql', 'grpc', 'rest', 'webgl', 'webrtc', 'mse', 'hls',
    'ffmpeg', 'codec', 'h.264', 'h.265', 'virtualization', 'gc', 'rag', 'llm', 'eval', 'lora',
    'bm25', 'vector', 'flink', 'spark', 'clickhouse', 'playwright', 'ci/cd', 'observability',
    'prometheus', 'opentelemetry', 'idempotency', 'idempotent', 'reconciliation', 'sharding', 'shard',
    'cache', 'state machine', 'rollback', 'sla', 'gpu', 'audit', 'ledger', 'pci',
    '虚拟化', '预加载', '编解码', '硬解码', '滑动窗口', '垃圾回收', '内存回收', '幂等', '对账',
    '分片', '分布式', '并发', '缓存', '索引', '召回', '评估', '基线', '护栏', '灰度', '回滚',
    '可观测性', '状态机', '异步队列', '压测',
];
const AUTHORITY_PATTERNS = [
    /主导(?:了|全栈|全局|整体|从\s*0\s*到\s*1)?/gi,
    /全权负责/gi,
    /从\s*0\s*到\s*1\s*(?:搭建|构建|打造|架构|设计)/gi,
    /独立(?:搭建|构建|完成全部|重构整个|架构)/gi,
    /全面重构/gi,
    /\bspearheaded\b/gi,
    /\barchitected\b/gi,
    /\bpioneered\b/gi,
    /\bsingle-handedly\b/gi,
    /\bowned end-to-end\b/gi,
    /\bbuilt from scratch\b/gi,
    /\bcompany-wide\b/gi,
    /\borg-wide\b/gi,
];
const EXECUTION_OPENER_PATTERNS = [
    /^(?:主要)?负责(?:了)?/,
    /^(?:独立)?完成(?:了)?/,
    /^参与(?:了)?/,
    /^协助(?:了)?/,
    /^(?:编写|开发|维护|联调|上线)了/,
    /^responsible for\b/i,
    /^worked on\b/i,
    /^assisted (?:with|in)\b/i,
    /^participated in\b/i,
    /^helped (?:build|develop|maintain)\b/i,
    /^(?:built|developed|implemented|maintained|created) (?:a|an|the)\b/i,
    /^handled\b/i,
];
const AI_CLICHE_PATTERNS = [
    /显著提升(?:了)?/gi,
    /大幅(?:提升|优化|改善|降低)/gi,
    /赋能(?:业务|团队|组织)/gi,
    /高质量发展/gi,
    /行业领先/gi,
    /全链路赋能/gi,
    /降本增效/gi,
    /沉淀(?:可复用)?方法论/gi,
    /形成(?:完整)?闭环/gi,
    /打造.*?(?:底座|中台|标杆)/gi,
    /\bleveraged cutting-edge\b/gi,
    /\bsynergiz(?:e|ed|ing)\b/gi,
    /\bseamless(?:ly)? integrat(?:e|ed|ion)\b/gi,
    /\bsignificantly improved\b/gi,
    /\bholistic\b/gi,
    /\brobust and scalable\b/gi,
    /\btransformative\b/gi,
    /\borchestrated cross-functional\b/gi,
    /\bdrove operational excellence\b/gi,
    /\bmaximizing efficiency\b/gi,
];
const VALUE_CHAIN_RE = /(针对|为了解决|为了压低|由于.*导致|卡顿|崩溃|流失|资损|白屏|黑屏|超时|丢单|重复出款|起播耗时|客户端内存|同类产品|压测样本|p99|完播率|留存率|转化率|to reduce|to eliminate|to curb|to prevent|caused by|drop-off|reconciliation|crash|freeze|lag|stability baseline|comparable products|over a \d+-day|from \d+.*?(?:to|->)|retention|conversion|churn|revenue|payout)/i;
const RESOURCE_MOBILIZATION_RE = /(人选|梯队|授权|席位|编制|预算|算力|硬件|GPU|跨级|招聘|培养|晋升|组织|分工|headcount|hiring|delegation|budget|compute|gpu|hardware|staffing|skip-level|alignment|mentored|coach|org design|reallocated|pod|seats?)/i;
const COMPLIANCE_RE = /(合规|审计|风控|监管|脱敏|隐私|资金安全|PCI|GDPR|SOC2|compliance|audit|regulatory|pii|privacy|kyc|aml)/i;
const FAILURE_TRADEOFF_RE = /(回滚|降级|边界|约束|代价|权衡|失败|异常|熔断|止损|对账|复核|trade-?off|rollback|fallback|constraint|boundary|failure|circuit breaker|degrad|reconcil)/i;
const TEAM_SCOPE_RE = /(跨团队|全平台|多团队|公司级|全公司|全栈|整体链路|core platform|company-wide|org-wide|multi-team|enterprise|cross-team|entire|all services)/i;
const PERSONAL_SLICE_RE = /(其中本人|本人负责|个人负责|个人承担|团队共\s*\d+\s*人|(?:\d+|几)人(?:小组|团队)|my slice|personally owned|personally implemented|i owned|within a \d+-person|team of \d+|subset|module boundary|具体承担)/i;
const BASELINE_RE = /(从\s*\d+(?:\.\d+)?.*?(?:降至|降到|升至|提升至|压缩至|减少到)|相比|基准|基线|原有|同类产品|上线前|迁移前|from\s+\d+(?:\.\d+)?.*?\bto\b|baseline|previously|down from|up from|comparable products|before vs|benchmark)/i;
const WINDOW_RE = /((\d+\s*(?:天|周|个月|月|季度|年|小时|分钟|days?|weeks?|months?|quarters?|years?|hrs?))|连续|压测窗口|高峰期|peak[- ]hour|over \d+|per day|q\d\b|90-day|30-day)/i;
const DENOMINATOR_RE = /(样本|n\s*=|总计|总量|分母|占比|基数|每\s*(?:次|天|千|万)|\/\s*\d+|out of \d+|across \d+|sample size|denominator|\b\d{2,}[kKmMwW万亿]?\s*(?:次|条|单|请求|用户|样本|requests|orders|samples|queries|users|sessions))/i;
const COUNTER_METRIC_RE = /(误杀|回滚|护栏|同时保持|在不增加|未升高|零重复|零资损|崩溃率|p99|guardrail|counter-metric|without degrading|zero unresolved|zero duplicate|false[- ]positive|crash rate|error budget)/i;
function classifySection(heading) {
    const lower = heading.toLowerCase();
    if (/(summary|profile|about|简介|个人总结|概述)/.test(lower))
        return 'summary';
    if (/(experience|work|employment|career|经历|工作|履历|任职)/.test(lower))
        return 'experience';
    if (/(project|项目|开源|作品)/.test(lower))
        return 'projects';
    if (/(education|school|degree|教育|学历|学校)/.test(lower))
        return 'education';
    if (/(skill|tech|stack|技能|技术栈|工具)/.test(lower))
        return 'skills';
    return 'other';
}
function extractRegexMatches(text, patterns) {
    const found = [];
    for (const pattern of patterns) {
        const regex = new RegExp(pattern.source, pattern.flags);
        let match;
        while ((match = regex.exec(text)) !== null) {
            const value = match[0].trim();
            if (value && !found.includes(value))
                found.push(value);
            if (!regex.global)
                break;
        }
    }
    return found;
}
function extractMetrics(text) {
    const hasBaseline = BASELINE_RE.test(text);
    const hasWindow = WINDOW_RE.test(text);
    const hasDenominator = DENOMINATOR_RE.test(text);
    const hasCounterMetric = COUNTER_METRIC_RE.test(text);
    const tokens = [];
    const seen = new Set();
    const specs = [
        { kind: 'percentage', re: /(?:[+-]?\d+(?:\.\d+)?\s*%)/g },
        { kind: 'multiplier', re: /(?:\b\d+(?:\.\d+)?\s*[xX倍]\b|\d+\s*倍|翻倍)/g },
        { kind: 'latency', re: /(?:\b\d+(?:\.\d+)?\s*(?:ms|s|秒|毫秒)\b|p9[059]\s*(?:[<>=~≈]?\s*\d+\s*(?:ms|s))?)/gi },
        { kind: 'scale', re: /(?:\b\d+(?:\.\d+)?\s*[kKmMbB]?\s*(?:qps|tps|dau|mau|rpm|rps)\b|\d+(?:\.\d+)?\s*[万亿](?:\+|级)?)/gi },
        { kind: 'currency', re: /(?:[$¥￥]\s*\d+(?:\.\d+)?\s*[kKmMbB万亿]?|\d+(?:\.\d+)?\s*(?:万元|美元|元))/g },
    ];
    for (const { kind, re } of specs) {
        let m;
        while ((m = re.exec(text)) !== null) {
            const raw = m[0].trim();
            if (!raw || seen.has(raw))
                continue;
            seen.add(raw);
            tokens.push({
                raw,
                kind,
                hasBaseline,
                hasWindow,
                hasDenominator,
                hasCounterMetric,
            });
        }
    }
    return tokens;
}
function extractTechTerms(text) {
    const lower = text.toLowerCase();
    const hits = [];
    for (const term of TECH_TERMS) {
        const isAscii = /^[a-z0-9.+/\-]+$/i.test(term);
        if (isAscii) {
            const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
            if (re.test(lower))
                hits.push(term);
        }
        else if (lower.includes(term.toLowerCase())) {
            hits.push(term);
        }
    }
    return hits;
}
function tryConvertJsonResume(rawText) {
    const trimmed = rawText.trim();
    if (!trimmed.startsWith('{'))
        return { markdown: rawText, isJson: false };
    try {
        const parsed = JSON.parse(trimmed);
        const lines = [];
        const basics = parsed.basics;
        if (basics && typeof basics === 'object') {
            if (typeof basics.name === 'string')
                lines.push(`# ${basics.name}`);
            if (typeof basics.label === 'string')
                lines.push(`Role: ${basics.label}`);
            if (typeof basics.summary === 'string') {
                lines.push('', '## Summary', `- ${basics.summary}`);
            }
        }
        const work = parsed.work;
        if (Array.isArray(work) && work.length > 0) {
            lines.push('', '## Experience');
            for (const item of work) {
                const company = typeof item.name === 'string' ? item.name : typeof item.company === 'string' ? item.company : 'Company';
                const pos = typeof item.position === 'string' ? item.position : 'Role';
                const dates = [item.startDate, item.endDate].filter((v) => typeof v === 'string').join(' - ');
                lines.push(`### ${pos} @ ${company}${dates ? ` (${dates})` : ''}`);
                if (typeof item.summary === 'string' && item.summary.trim()) {
                    lines.push(`- ${item.summary.trim()}`);
                }
                if (Array.isArray(item.highlights)) {
                    for (const h of item.highlights) {
                        if (typeof h === 'string' && h.trim())
                            lines.push(`- ${h.trim()}`);
                    }
                }
            }
        }
        const projects = parsed.projects;
        if (Array.isArray(projects) && projects.length > 0) {
            lines.push('', '## Projects');
            for (const proj of projects) {
                const name = typeof proj.name === 'string' ? proj.name : 'Project';
                lines.push(`### ${name}`);
                if (typeof proj.description === 'string' && proj.description.trim()) {
                    lines.push(`- ${proj.description.trim()}`);
                }
                if (Array.isArray(proj.highlights)) {
                    for (const h of proj.highlights) {
                        if (typeof h === 'string' && h.trim())
                            lines.push(`- ${h.trim()}`);
                    }
                }
            }
        }
        const skills = parsed.skills;
        if (Array.isArray(skills) && skills.length > 0) {
            lines.push('', '## Skills');
            for (const sk of skills) {
                const name = typeof sk.name === 'string' ? sk.name : '';
                const kws = Array.isArray(sk.keywords) ? sk.keywords.filter((k) => typeof k === 'string').join(', ') : '';
                if (name || kws)
                    lines.push(`- ${name}${name && kws ? ': ' : ''}${kws}`);
            }
        }
        if (lines.length === 0)
            return { markdown: rawText, isJson: false };
        return { markdown: lines.join('\n'), isJson: true };
    }
    catch {
        return { markdown: rawText, isJson: false };
    }
}
export function parseResume(inputText) {
    const { markdown, isJson } = tryConvertJsonResume(inputText);
    const normalized = markdown.replace(/\r\n/g, '\n');
    const lines = normalized.split('\n');
    const sections = [];
    const bullets = [];
    let currentSection = {
        kind: 'other',
        heading: 'Header',
        startLine: 1,
        bulletIds: [],
    };
    let currentExperienceTitle = 'General';
    let experienceCount = 0;
    const dateRanges = [];
    const dateRangeRe = /(?:20\d{2}|19\d{2})[./-]\d{1,2}\s*[-–~至to]+\s*(?:20\d{2}[./-]\d{1,2}|至今|present|now|current)/gi;
    const sectionHintRe = /^(工作经历|项目经历|教育背景|专业技能|个人总结|个人简介|experience|work experience|projects|education|skills|summary)[:：]?$/i;
    for (let i = 0; i < lines.length; i++) {
        const lineNum = i + 1;
        const rawLine = lines[i] ?? '';
        const trimmed = rawLine.trim();
        if (!trimmed)
            continue;
        let dateMatch;
        while ((dateMatch = dateRangeRe.exec(trimmed)) !== null) {
            dateRanges.push(dateMatch[0]);
        }
        const h2 = /^##\s+(.+)$/.exec(trimmed);
        const h3 = /^###\s+(.+)$/.exec(trimmed);
        const h1 = /^#\s+(.+)$/.exec(trimmed);
        if (h1) {
            currentExperienceTitle = h1[1]?.trim() ?? 'Profile';
            continue;
        }
        if (h2 || sectionHintRe.test(trimmed)) {
            const heading = (h2?.[1] ?? trimmed).trim();
            if (currentSection.bulletIds.length > 0 || currentSection.heading !== 'Header') {
                sections.push(currentSection);
            }
            currentSection = {
                kind: classifySection(heading),
                heading,
                startLine: lineNum,
                bulletIds: [],
            };
            currentExperienceTitle = heading;
            continue;
        }
        if (h3) {
            currentExperienceTitle = (h3[1] ?? '').trim();
            if (currentSection.kind === 'experience' || currentSection.kind === 'projects') {
                experienceCount += 1;
            }
            continue;
        }
        const bulletMatch = /^(?:[-*•]|\d+\.)\s+(.+)$/.exec(trimmed);
        const shouldTreatPlainLineAsBullet = !bulletMatch &&
            trimmed.length >= 16 &&
            (currentSection.kind === 'experience' || currentSection.kind === 'projects' || currentSection.kind === 'summary');
        if (bulletMatch || shouldTreatPlainLineAsBullet) {
            const cleanText = (bulletMatch?.[1] ?? trimmed).trim();
            if (!cleanText)
                continue;
            const id = `b-${bullets.length + 1}`;
            const aiCliches = extractRegexMatches(cleanText, AI_CLICHE_PATTERNS);
            let textWithoutCliches = cleanText;
            for (const cliche of aiCliches) {
                textWithoutCliches = textWithoutCliches.replace(cliche, ' ');
            }
            const bullet = {
                id,
                line: lineNum,
                section: currentSection.kind,
                experienceTitle: currentExperienceTitle,
                raw: rawLine,
                cleanText,
                metrics: extractMetrics(cleanText),
                techTerms: extractTechTerms(cleanText),
                authorityVerbs: extractRegexMatches(cleanText, AUTHORITY_PATTERNS),
                executionOpeners: extractRegexMatches(cleanText, EXECUTION_OPENER_PATTERNS),
                aiCliches,
                hasValueChainSignal: VALUE_CHAIN_RE.test(textWithoutCliches),
                hasResourceMobilizationSignal: RESOURCE_MOBILIZATION_RE.test(cleanText),
                hasComplianceSignal: COMPLIANCE_RE.test(cleanText),
                hasFailureOrTradeoffSignal: FAILURE_TRADEOFF_RE.test(cleanText),
                hasTeamScopeSignal: TEAM_SCOPE_RE.test(cleanText),
                hasPersonalSliceSignal: PERSONAL_SLICE_RE.test(cleanText),
            };
            bullets.push(bullet);
            currentSection.bulletIds.push(id);
        }
        else if (currentSection.kind === 'experience' && trimmed.length >= 4 && !trimmed.startsWith('>')) {
            currentExperienceTitle = trimmed;
            experienceCount += 1;
        }
    }
    if (currentSection.bulletIds.length > 0 || currentSection.heading !== 'Header') {
        sections.push(currentSection);
    }
    const allTechSet = new Set();
    for (const b of bullets) {
        for (const t of b.techTerms)
            allTechSet.add(t);
    }
    for (const t of extractTechTerms(normalized))
        allTechSet.add(t);
    return {
        sourceFormat: isJson ? 'json-resume' : 'markdown',
        rawText: normalized,
        lines,
        sections,
        bullets,
        experienceCount: Math.max(experienceCount, sections.filter((s) => s.kind === 'experience' || s.kind === 'projects').length),
        dateRanges,
        hasGapOrTransitionSignals: /(转岗|业务关停|裁撤|调整|空窗|待业|平调|杂活|shutdown|shut down|sunset|layoff|restructur\w*|gap|lateral|pivot|reassign\w*|odds-and-ends)/i.test(normalized),
        hasPlainContextStatement: /(客观|因业务|业务线停|业务调整|组织调整|过渡期间|顺手|context:|due to business|line shut down|shut down|product sunset|team dissolved|restructur\w*|reorg\w*|lateral (?:reassignment|shift|move)|while waiting|plainly|transitional)/i.test(normalized),
        hasHobbySignals: /(同人|开源社区|独立项目|爱好者|粉丝|社群|志愿者|业余|hobby|fan project|community|open-source|indie|volunteer|modding)/i.test(normalized),
        hasCommercialContextSignal: /(商业模式|变现|付费|合作方|定价|营收|commercial|monetization|business model|revenue|pricing|partnership)/i.test(normalized),
        hasPeopleWorkSignal: /(协作|沟通|对接|干系人|跨部门|stakeholder|cross-functional|partnered|negotiated|people-facing)/i.test(normalized),
        hasKpiBoundarySignal: /(kpi|考核|指标|边界|约束|转化|留存|accountab|metric|boundary|target)/i.test(normalized),
        allTechTerms: [...allTechSet],
    };
}
export function analyzeJdAlignment(parsed, context) {
    const jd = (context.jdText ?? '').trim();
    const roleProfile = ROLE_PROFILES[context.role];
    if (!jd) {
        const roleHits = roleProfile.coreKeywords.filter((kw) => parsed.rawText.toLowerCase().includes(kw.toLowerCase()));
        return {
            provided: false,
            matchedKeywords: roleHits.slice(0, 8),
            missingKeywords: [],
            complianceRequired: false,
            complianceSignalsInResume: parsed.bullets.some((b) => b.hasComplianceSignal),
            observations: [
                {
                    zh: '未提供目标 JD：Lens 1（HR）与 Lens 4（直属主管）按所选岗位画像的通用证据要求进行基线校验。',
                    en: 'No target JD supplied: Lens 1 (HR) and Lens 4 (Hiring Manager) calibrate against the selected role profile baseline.',
                },
            ],
        };
    }
    const jdTech = extractTechTerms(jd);
    const jdCompliance = COMPLIANCE_RE.test(jd);
    const resumeLower = parsed.rawText.toLowerCase();
    const candidateTerms = new Set([
        ...jdTech,
        ...roleProfile.coreKeywords.filter((kw) => jd.toLowerCase().includes(kw.toLowerCase())),
    ]);
    const matchedKeywords = [];
    const missingKeywords = [];
    for (const term of candidateTerms) {
        if (resumeLower.includes(term.toLowerCase()))
            matchedKeywords.push(term);
        else
            missingKeywords.push(term);
    }
    const complianceSignalsInResume = parsed.bullets.some((b) => b.hasComplianceSignal);
    const observations = [];
    if (matchedKeywords.length > 0) {
        observations.push({
            zh: `命中目标 JD 关键能力词 ${matchedKeywords.length} 项（${matchedKeywords.slice(0, 6).join('、')}）。`,
            en: `Matched ${matchedKeywords.length} target JD anchor(s) (${matchedKeywords.slice(0, 6).join(', ')}).`,
        });
    }
    if (missingKeywords.length > 0) {
        observations.push({
            zh: `JD 明确提及但简历缺少证据的领域词：${missingKeywords.slice(0, 6).join('、')}——切勿硬塞名词，先确认自己是否真有对应项目证据。`,
            en: `JD terms absent from the draft: ${missingKeywords.slice(0, 6).join(', ')} — do not stuff keywords; verify first whether real project evidence exists.`,
        });
    }
    if (jdCompliance && !complianceSignalsInResume) {
        observations.push({
            zh: '目标 JD 明确强调资金/数据/流程合规（如银行或强监管场景），但当前简历完全缺少合规边界处理证据。',
            en: 'Target JD emphasizes compliance/audit constraints (e.g., finance/regulated workflow), yet the draft contains zero compliance handling evidence.',
        });
    }
    return {
        provided: true,
        matchedKeywords,
        missingKeywords,
        complianceRequired: jdCompliance,
        complianceSignalsInResume,
        observations,
    };
}
