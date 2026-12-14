import { COMPASS_DOMAINS, ROLE_PROFILES, STAGE_PROFILES } from "../catalog.js";
const COMPASS_BASE = 'https://liyuk.github.io/interview-compass';
function localePrefix(locale) {
    return locale === 'zh-CN' ? '/zh' : '';
}
export function compassProfileUrl(context) {
    const stage = STAGE_PROFILES[context.stage];
    return `${COMPASS_BASE}${localePrefix(context.locale)}/?profileRole=${context.role}&profileStage=${stage.compassStageId}`;
}
export function compassCollectionUrl(context) {
    const collectionId = context.stage === 'em' ? 'core-manager-evaluation' : 'core-candidate-preparation';
    return `${COMPASS_BASE}${localePrefix(context.locale)}/collections/${collectionId}/`;
}
export function compassDomainUrl(domainId, locale) {
    return `${COMPASS_BASE}${localePrefix(locale)}/capabilities/${domainId}/`;
}
export function compassLeafUrl(domainId, leafId, locale) {
    return `${COMPASS_BASE}${localePrefix(locale)}/capabilities/${domainId}/${leafId}/`;
}
export function compassPathUrl(pathId, locale) {
    return `${COMPASS_BASE}${localePrefix(locale)}/paths/${pathId}/`;
}
export function compassQuestionUrl(questionId, locale) {
    return `${COMPASS_BASE}${localePrefix(locale)}/questions/${questionId}/`;
}
function buildRuleMapping(ruleId, context, parsed) {
    const hasAiSignals = context.role === 'ai-engineer' ||
        parsed.allTechTerms.some((t) => /rag|llm|agent|eval|大模型|智能体/i.test(t));
    switch (ruleId) {
        case 'attribution-inflation':
            return {
                domainId: 'work-responsibility',
                leafId: 'attribution',
                questionId: 'h-attribution-team-vs-personal',
                pathId: 'asking-better-questions',
                reason: {
                    zh: '检测到“主导/全权/从0到1”与团队范围耦合风险，对应 Domain H（贡献归属 / 边界 / 诚信）。',
                    en: 'Flagged solo-hero phrasing on shared scope — routes directly to Domain H (Attribution, Integrity & Boundaries).',
                },
                anchors: {
                    claimedPosture: {
                        zh: '纸面语气像 Level 4 独立拍板并清晰划界；若口头答不清同伴贡献，实测会跌回 Level 1–2。',
                        en: 'Paper phrasing claims Level 4 clear attribution; if peer boundaries blur in conversation, live score collapses to Level 1-2.',
                    },
                    level1: {
                        zh: 'Level 1：把整个团队项目说成全由自己完成，分不清团队成果与个人贡献。',
                        en: 'Level 1: Claims whole team outcome as solo work; cannot separate peer vs. personal contribution.',
                    },
                    level2: {
                        zh: 'Level 2：能说出参与过哪一块，但说不清谁拍板、依赖谁以及边界在哪。',
                        en: 'Level 2: Names partial involvement, but blurs decision authority and upstream dependencies.',
                    },
                    level3: {
                        zh: 'Level 3：明确划分本人模块、合作方和前任基础，不把协同产出算作个人战功。',
                        en: 'Level 3: Separates personal slice, collaborator outputs, and prior baseline cleanly.',
                    },
                    level4: {
                        zh: 'Level 4：在拆清个人决策与外部因素的同时，还主动披露项目里没做对的部分和未验证边界。',
                        en: 'Level 4: Isolates personal decisions while candidly disclosing project flaws and unverified edges.',
                    },
                },
                checklist: [
                    {
                        zh: '写下团队总人数、你的直接汇报/协作接口人，以及他们各自负责的模块。',
                        en: 'Write down team headcount, collaborators, and which components they owned.',
                    },
                    {
                        zh: '用一句可验证事实说明“如果把你抽走，哪一项关键决定会不同”。',
                        en: 'State one concrete decision that would have gone differently without your intervention.',
                    },
                ],
            };
        case 'denominator-free-metric':
            return {
                domainId: 'value-direction',
                leafId: 'metrics-causality',
                questionId: 'bulk-c-metrics-03',
                pathId: 'business-planning',
                reason: {
                    zh: '检测到缺少基线、分母、时间窗口或反指标的百分比/倍数，对应 Domain C（指标与因果）。',
                    en: 'Flagged isolated % or multipliers lacking baseline/denominator/guardrails — routes to Domain C (Metrics & Causal Reasoning).',
                },
                anchors: {
                    claimedPosture: {
                        zh: '孤立的 +40% / 3x 常隐含 Level 4 归因自信；没有基线和护栏，面试一问口径就会退回 Level 1。',
                        en: 'Isolated +40% / 3x implies Level 4 impact; without baseline & counter-metrics, probing collapses it to Level 1.',
                    },
                    level1: {
                        zh: 'Level 1：只背出一个好看百分比，答不上原值、样本窗口或反指标。',
                        en: 'Level 1: Recites a headline percentage with no baseline, sample window, or counter-metric.',
                    },
                    level2: {
                        zh: 'Level 2：知道大概基线和对比区间，但未排除同期活动或季节性干扰。',
                        en: 'Level 2: Knows approximate before/after numbers, but ignores confounding launches or seasonality.',
                    },
                    level3: {
                        zh: 'Level 3：同时给出主指标与反指标（如起播耗时 vs 内存峰值/崩溃率），口径清晰。',
                        en: 'Level 3: Pairs primary metric with guardrail/counter-metric (e.g., startup latency vs. OOM/crash rate).',
                    },
                    level4: {
                        zh: 'Level 4：明确说明因果归因的边界（哪些归功于自身改动、哪些无法完全证明，必要时用稳定性基线替代编造 %）。',
                        en: 'Level 4: Explicitly bounds causal attribution and falls back to verifiable stability baselines when business % isn’t provable.',
                    },
                },
                checklist: [
                    {
                        zh: '补齐四元组：改动前原值 -> 改动后新值 / 样本量与统计周期 / 反指标（护栏）。',
                        en: 'Fill the 4-tuple: Before -> After / Sample size & window / Counter-metric guardrail.',
                    },
                    {
                        zh: '如无法核验业务收益 %，改写成“从不可复现到可回放”或“压到同类产品线上稳定水准”。',
                        en: 'If business % is unverifiable, switch to reproducible/stability baseline phrasing.',
                    },
                ],
            };
        case 'execution-log':
            return {
                domainId: 'domain-modeling',
                leafId: 'business-context',
                questionId: 'b-business-context-user-task-chain',
                pathId: 'product-end-to-end',
                reason: {
                    zh: '要点停留在“完成功能/对接接口”的执行视角，缺少从业务/用户痛点倒推技术指标的链路（Domain B）。',
                    en: 'Bullets stay at task-delivery level without tracing user/business problem to technical metric — routes to Domain B (Business Context).',
                },
                anchors: {
                    claimedPosture: {
                        zh: '流水账停在 Level 1–2（只管做完需求）；直属主管期待看到 Level 3–4 的业务闭环视野。',
                        en: 'Task logs sit at Level 1-2 (shipped ticket); direct HMs look for Level 3-4 problem-to-outcome framing.',
                    },
                    level1: {
                        zh: 'Level 1：按时间顺序罗列写了什么接口、页面或任务，不提服务谁、解决什么问题。',
                        en: 'Level 1: Lists shipped tickets without naming the user problem or business workflow.',
                    },
                    level2: {
                        zh: 'Level 2：能说出功能所在页面，但说不清下游留存、收入或成本怎么受影响。',
                        en: 'Level 2: Knows the local feature, but cannot connect it to downstream retention, revenue, or cost.',
                    },
                    level3: {
                        zh: 'Level 3：按“用户痛点 -> 业务指标/体验链路 -> 技术实现结果”串联整段经历。',
                        en: 'Level 3: Connects user pain -> business/UX chain -> technical implementation result.',
                    },
                    level4: {
                        zh: 'Level 4：清楚哪些改动真正撬动了业务瓶颈、哪些只是必要但无区分度的交付底座。',
                        en: 'Level 4: Distinguishes high-leverage bottleneck fixes from routine baseline delivery.',
                    },
                },
                checklist: [
                    {
                        zh: '画一条一句话链条：卡点是什么 -> 影响了哪一环（收入/留存/稳定性）-> 落回哪个可观测技术指标？',
                        en: 'Trace one chain: bottleneck -> revenue/retention/stability effect -> observable tech metric.',
                    },
                ],
            };
        case 'stage-mismatch':
            if (context.stage === 'em') {
                return {
                    domainId: 'people-organization',
                    leafId: 'frontline-management',
                    questionId: 'f-frontline-management-absence-test',
                    pathId: 'team-planning',
                    reason: {
                        zh: '管理岗草稿缺少“为什么做成”、席位人选配置与预算/算力资源调动证据（Domain F）。',
                        en: 'EM draft lacks staffing, delegation, and budget/compute advocacy evidence — routes to Domain F (People & Organization).',
                    },
                    anchors: {
                        claimedPosture: {
                            zh: '纯 IC 写法在管理面会被校准为 Level 1–2 管理者（依赖亲自救火，未建立组织机制）。',
                            en: 'IC-framed EM resume reads as Level 1-2 manager (personal heroics rather than scalable team mechanisms).',
                        },
                        level1: {
                            zh: 'Level 1：只写自己写了多少代码或排了多少期，缺团队视角。',
                            en: 'Level 1: Focuses on personal coding or sprint tracking with no team mechanism view.',
                        },
                        level2: {
                            zh: 'Level 2：能说清分工与日常 1:1，但讲不清为什么这个配置能拿结果。',
                            en: 'Level 2: Describes task delegation, but cannot explain why the staffing design worked.',
                        },
                        level3: {
                            zh: 'Level 3：通过具体项目讲清把谁放什么位子、授权边界在哪，以及遇到冲突怎么处理。',
                            en: 'Level 3: Proves seat placement, explicit delegation boundaries, and conflict handling in real projects.',
                        },
                        level4: {
                            zh: 'Level 4：证明在预算、算力/硬件受限时如何跨级争取支持，且负责人缺席时机制仍能稳定运转。',
                            en: 'Level 4: Defended budgets/compute cross-level and built mechanisms that survive temporary lead absence.',
                        },
                    },
                    checklist: [
                        {
                            zh: '补充一条项目因果：当时选了谁带头、授权边界是什么、怎么向跨级领导争取了预算/算力？',
                            en: 'Add one project causal chain: seat placement, delegation boundary, and how budget/compute was won.',
                        },
                    ],
                };
            }
            return {
                domainId: 'delivery',
                leafId: 'capacity-planning',
                questionId: 'd-capacity-resources-and-scope',
                pathId: 'technical-planning',
                reason: {
                    zh: '存在阶段错位信号（初阶套用高阶大词，或中高级仍停留在堆叠技术名词），对应 Domain D / A。',
                    en: 'Stage mismatch (entry-level overpackaging or Senior stack dumping) — routes to Domain D (Delivery Scope & Capacity).',
                },
                anchors: {
                    claimedPosture: {
                        zh: '文字跨级往往透支可信度；简历声明应严格匹配你当前阶段的真实决策范围。',
                        en: 'Stage-inflated wording undermines trust; claims must match actual decision scope.',
                    },
                    level1: {
                        zh: 'Level 1：不区分个人任务范围与组织级战略，把日常改动写成全局重构。',
                        en: 'Level 1: Conflates local tasks with org-wide strategy.',
                    },
                    level2: {
                        zh: 'Level 2：能完成分配好的独立任务，但在跨依赖或有限容量下的取舍较弱。',
                        en: 'Level 2: Executes bounded tasks well, with limited cross-dependency trade-off clarity.',
                    },
                    level3: {
                        zh: 'Level 3：清晰表达当前阶段应承担的范围（校招看主动性与基础功；资深看一类问题与跨团队卡点）。',
                        en: 'Level 3: Matches stage bar cleanly (campus: initiative & fundamentals; senior: problem classes & bottlenecks).',
                    },
                    level4: {
                        zh: 'Level 4：准确界定资源、时间、人力约束下的取舍及升级时机，不过度包装。',
                        en: 'Level 4: Precisely bounds scope, resource limits, and escalation thresholds without inflation.',
                    },
                },
                checklist: [
                    {
                        zh: `对照当前阶段要求：${STAGE_PROFILES[context.stage].whatItMustProve.zh}`,
                        en: `Verify against stage expectation: ${STAGE_PROFILES[context.stage].whatItMustProve.en}`,
                    },
                ],
            };
        case 'ai-veneer-ceiling':
            return hasAiSignals
                ? {
                    domainId: 'professional',
                    leafId: 'ai-evaluation-governance',
                    questionId: 'a-ai-engineering-resume-claim-verification',
                    pathId: 'asking-better-questions',
                    reason: {
                        zh: 'AI 项目/套话存在包装过满风险，直接对位 Interview Compass 的《AI 简历主张核验》专题题目（Domain A）。',
                        en: 'AI veneer / over-polished AI claims route directly to Interview Compass "AI Resume Claim Verification" (Domain A).',
                    },
                    anchors: {
                        claimedPosture: {
                            zh: '用“全链路赋能/大模型降本”包装的项目最容易在基础与交叉面第一轮崩盘。',
                            en: 'Polished AI buzzwords collapse fast when probed for eval baselines and failure handling.',
                        },
                        level1: {
                            zh: 'Level 1：只讲调用了什么模型和“提升效率”，说不出评估集、失败案例或人工接管机制。',
                            en: 'Level 1: Mentions model API and generic efficiency gains with zero eval samples or fallback bounds.',
                        },
                        level2: {
                            zh: 'Level 2：有基础效果对比和 Prompt 迭代过程，但缺乏延迟/成本/越权护栏。',
                            en: 'Level 2: Has basic prompt tuning comparisons, lacking latency/cost/permission guardrails.',
                        },
                        level3: {
                            zh: 'Level 3：明确评估样本口径、检索/生成边界及非确定输出时的回退路径。',
                            en: 'Level 3: Defines eval dataset criteria, retrieval/generation limits, and fallback on uncertainty.',
                        },
                        level4: {
                            zh: 'Level 4：清楚哪些任务不该用 AI、人工复核容量如何估算，以及工具调用的副作用防护。',
                            en: 'Level 4: Explains when NOT to use AI, human-review capacity limits, and tool side-effect protection.',
                        },
                    },
                    checklist: [
                        {
                            zh: '为每条 AI 相关描述写明：样本集大小、基线方法对比、以及最常见的失败恢复手段。',
                            en: 'Record eval sample size, baseline comparison, and concrete failure-recovery mechanism for every AI bullet.',
                        },
                    ],
                }
                : {
                    domainId: 'work-responsibility',
                    leafId: 'integrity',
                    questionId: 'h-attribution-ai-assisted-work-disclosure',
                    pathId: 'asking-better-questions',
                    reason: {
                        zh: '检测到通用 AI 套话与 20%–30% 编辑上限风险，对应 Domain H（诚信与 AI 协作披露）。',
                        en: 'AI veneer patterns and editing-ceiling pressure route to Domain H (Integrity & AI-Assisted Disclosure).',
                    },
                    anchors: {
                        claimedPosture: {
                            zh: '把真实经历过度润色成“不太像人”的套话，会把筛选风险推迟到面试现场崩盘。',
                            en: 'Over-polishing into generic AI prose defers failure from screening into live interview probes.',
                        },
                        level1: {
                            zh: 'Level 1：照搬 AI 润色话术写上简历，被追问时复述不了背后的判断与验证动作。',
                            en: 'Level 1: Keeps AI-polished claims on paper without remembering underlying choices or verification.',
                        },
                        level2: {
                            zh: 'Level 2：大概知道项目经过，但对大词里隐含的性能或业务结论缺乏核实。',
                            en: 'Level 2: Recalls general project flow, but cannot back up implied performance or business claims.',
                        },
                        level3: {
                            zh: 'Level 3：只保留自己验证过、能口头讲透 3 层的平实表述，不依赖空洞副词。',
                            en: 'Level 3: Keeps only plain, personally verified statements defensible 3 layers deep.',
                        },
                        level4: {
                            zh: 'Level 4：坦诚披露不确定边界、验证步骤以及哪些是工具辅助而非个人创造。',
                            en: 'Level 4: Candidly separates verified personal judgment from tool-assisted drafts and known uncertainty.',
                        },
                    },
                    checklist: [
                        {
                            zh: '把所有“显著/赋能/行业领先”删掉，换成你自己口头讲给同行听的大白话版本。',
                            en: 'Delete every hollow adverb ("significantly", "holistic", "synergized") and rewrite in plain peer language.',
                        },
                    ],
                };
        case 'non-linear-narrative':
            return {
                domainId: 'learning-adaptation',
                leafId: 'structured-reflection',
                questionId: 'g-structured-reflection-project-failure',
                pathId: 'asking-better-questions',
                reason: {
                    zh: '非连续/被动转岗履历需要客观背景交代与基于事实的复盘收获（Domain G）。',
                    en: 'Non-linear/transition history requires objective framing and evidence-based reflection (Domain G).',
                },
                anchors: {
                    claimedPosture: {
                        zh: '硬拗虚假成长故事容易被识破；平实说明事实 + 1–2 个扎实亮点可达 Level 3–4 信任度。',
                        en: 'Artificial spin fails cross-check; plain objective context + 1-2 grounded highlights earns Level 3-4 trust.',
                    },
                    level1: {
                        zh: 'Level 1：回避业务调整事实或强行美化成主动跨越式晋升。',
                        en: 'Level 1: Hides shutdown/transfer context or invents a fake upward leap.',
                    },
                    level2: {
                        zh: 'Level 2：简单带过客观原因，但讲不出那段过渡期里抓住了什么有价值的活。',
                        en: 'Level 2: Mentions restructuring briefly without surfacing concrete value delivered during that window.',
                    },
                    level3: {
                        zh: 'Level 3：平实交代客观背景，并挑出 1–2 个能解决目标团队当下问题的真亮点。',
                        en: 'Level 3: States objective transition cleanly and anchors 1-2 highlights matching the target role.',
                    },
                    level4: {
                        zh: 'Level 4：清楚总结过渡期的取舍、主动补齐的能力以及之后如何调整方向。',
                        en: 'Level 4: Articulates trade-offs made under constraints, proactive upskilling, and direction adjustments.',
                    },
                },
                checklist: [
                    {
                        zh: '准备一段 30 秒平实交代：客观发生了什么变化 + 当时自己没有干等而是做成了哪 1–2 件事。',
                        en: 'Prepare a 30s plain narrative: objective context + 1-2 tangible highlights instead of idle waiting.',
                    },
                ],
            };
        case 'hobby-boundary-gap':
        default:
            return {
                domainId: 'work-responsibility',
                leafId: 'expectations-fit',
                questionId: 'h-attribution-team-vs-personal',
                pathId: 'asking-better-questions',
                reason: {
                    zh: '爱好跨界/通用工程边界校验：重点对齐商业模式、KPI 考核、协作方式与热爱边界（Domain H）。',
                    en: 'Crossover & general role boundary calibration: align commercial model, KPIs, collaboration, and boundaries (Domain H).',
                },
                anchors: {
                    claimedPosture: {
                        zh: '热情能拿到第一轮交谈，进入正式录用需看商业运行认知与岗位契合度（Level 3–4）。',
                        en: 'Passion wins the first conversation; offers depend on Level 3-4 commercial and expectation alignment.',
                    },
                    level1: {
                        zh: 'Level 1：只谈个人热爱和圈内作品传播数据，不了解商业模式和团队考核方式。',
                        en: 'Level 1: Focuses solely on passion/fan metrics without commercial model or team KPI awareness.',
                    },
                    level2: {
                        zh: 'Level 2：知道岗位要背指标和跨部门沟通，但没想清个人偏好与业务需要冲突时的做法。',
                        en: 'Level 2: Recognizes KPIs exist, but has not thought through passion-vs-business conflicts.',
                    },
                    level3: {
                        zh: 'Level 3：明确公司怎么盈利、岗位跟哪些人打交道、考核口径是什么。',
                        en: 'Level 3: Explains commercial mechanics, stakeholder touchpoints, and KPI accountability clearly.',
                    },
                    level4: {
                        zh: 'Level 4：能用行业内生视角提出务实判断，同时守住岗位责任边界与长期匹配度。',
                        en: 'Level 4: Pairs authentic insider intuition with disciplined commercial judgment and clear role boundaries.',
                    },
                },
                checklist: [
                    {
                        zh: '逐一回答跨界四问：商业模式、人际协作、KPI 考核、个人热爱与岗位职责的边界。',
                        en: 'Check all 4 crossover realities: commercial model, stakeholder work, KPIs, and passion-vs-role boundary.',
                    },
                ],
            };
    }
}
export function buildCompassBridge(parsed, findings, probeTrees, context) {
    const locale = context.locale;
    const profileUrl = compassProfileUrl(context);
    const collectionUrl = compassCollectionUrl(context);
    const triggeredRuleIds = new Set(findings.map((f) => f.ruleId));
    // Always ensure Domain C (metrics-causality) and Domain H (attribution/integrity)
    // are surfaced when diagnosing engineering resumes, plus any detected rules.
    const orderedRules = [];
    for (const r of [
        'attribution-inflation',
        'denominator-free-metric',
        'ai-veneer-ceiling',
        'stage-mismatch',
        'execution-log',
        'non-linear-narrative',
        'hobby-boundary-gap',
    ]) {
        if (triggeredRuleIds.has(r))
            orderedRules.push(r);
    }
    if (!orderedRules.includes('denominator-free-metric'))
        orderedRules.push('denominator-free-metric');
    if (!orderedRules.includes('attribution-inflation'))
        orderedRules.push('attribution-inflation');
    const seenLeaves = new Set();
    const items = [];
    for (const ruleId of orderedRules) {
        const mapped = buildRuleMapping(ruleId, context, parsed);
        const key = `${mapped.domainId}.${mapped.leafId}`;
        if (seenLeaves.has(key)) {
            const existing = items.find((i) => `${i.domainId}.${i.leafId}` === key);
            if (existing && !existing.triggeredByRules.includes(ruleId)) {
                existing.triggeredByRules.push(ruleId);
            }
            continue;
        }
        seenLeaves.add(key);
        const domainMeta = COMPASS_DOMAINS[mapped.domainId];
        const leafName = domainMeta.leaves[mapped.leafId] ?? { zh: mapped.leafId, en: mapped.leafId };
        items.push({
            domainLetter: domainMeta.letter,
            domainId: mapped.domainId,
            domainName: domainMeta.name,
            leafId: mapped.leafId,
            leafName,
            domainUrl: compassDomainUrl(mapped.domainId, locale),
            leafUrl: compassLeafUrl(mapped.domainId, mapped.leafId, locale),
            triggeredByRules: [ruleId],
            reason: mapped.reason,
            evidenceAnchorsMirror: mapped.anchors,
            suggestedQuestionId: mapped.questionId,
            suggestedQuestionUrl: compassQuestionUrl(mapped.questionId, locale),
            suggestedPathId: mapped.pathId,
            suggestedPathUrl: compassPathUrl(mapped.pathId, locale),
            practiceChecklist: mapped.checklist,
        });
    }
    // Generate an exportable Resume-to-Interview Defense Brief following
    // Liyuk/interview-compass's buildQuestionAnalysisPrompt principles:
    // cite exact words, separate facts from hypotheses, NO sample answer, NO overall score.
    const en = locale === 'en';
    const stageLabel = en ? STAGE_PROFILES[context.stage].label.en : STAGE_PROFILES[context.stage].label.zh;
    const roleLabel = en ? ROLE_PROFILES[context.role].label.en : ROLE_PROFILES[context.role].label.zh;
    const briefLines = en
        ? [
            '# Resume-to-Interview Defense Brief (Resume Prism -> Interview Compass)',
            `Target Role: ${roleLabel} | Target Stage: ${stageLabel}`,
            `Interview Compass Context: ${profileUrl}`,
            '',
            '## Analysis Ground Rules (Inherited from Interview Compass)',
            '1. Cite exact resume phrases and separate explicit facts, missing context, and hypotheses to probe.',
            '2. Never invent metrics, never assign an overall 0-100 score or hire/reject verdict, and never generate a canned script or sample answer.',
            '3. Keep deep architectural trade-offs out of the resume text and prepare to defend 3 tiers aloud.',
            '',
            '## Priority Calibration Flags',
            ...(findings.length
                ? findings.slice(0, 6).map((f) => `- [L${f.line} | ${f.severity.toUpperCase()} | ${f.ruleId}] "${f.bulletText}" -> ${f.calibrationPrompt.en}`)
                : ['- No critical bloat/inflation flags triggered; focus directly on 3-tier oral defense below.']),
            '',
            '## 3-Tier Live Probe Drills ("Video Player Test")',
            ...probeTrees.flatMap((tree) => [
                `### Bullet L${tree.line} (${tree.triageAction.toUpperCase()}): "${tree.bulletText}"`,
                `- L1 (${tree.probes[0].lensOwner.en}): ${tree.probes[0].question.en}`,
                `- L2 (${tree.probes[1].lensOwner.en}): ${tree.probes[1].question.en}`,
                `- L3 (${tree.probes[2].lensOwner.en}): ${tree.probes[2].question.en}`,
                '',
            ]),
            '## Interview Compass Capability Targets',
            ...items.map((item) => `- Domain ${item.domainLetter} (${item.domainName.en} -> ${item.leafName.en}): ${item.leafUrl} | Question: ${item.suggestedQuestionUrl}`),
        ]
        : [
            '# 简历-面试联合校准提纲（Resume Prism → Interview Compass）',
            `目标方向：${roleLabel} | 目标阶段：${stageLabel}`,
            `Interview Compass 对应入口：${profileUrl}`,
            '',
            '## 校准准则（对齐 Interview Compass 分析规范）',
            '1. 只引用简历原文与可核验事实，严格区分“明确证据、缺失上下文、待核实假设”。',
            '2. 不打 0–100 综合总分、不下录用/淘汰结论、不编写示范回答或背诵稿。',
            '3. 取舍与替代方案不要硬塞满简历纸面，保留干净结果钩子，把三层追问带进面试演练。',
            '',
            '## 优先校准风险项',
            ...(findings.length
                ? findings.slice(0, 6).map((f) => `- [L${f.line} | ${f.severity.toUpperCase()} | ${f.ruleId}] “${f.bulletText}” → ${f.calibrationPrompt.zh}`)
                : ['- 未命中高危包装或空洞指标警报；直接重点演练下方三层口头追问即可。']),
            '',
            '## 三层递进追问演练（视频播放器测试）',
            ...probeTrees.flatMap((tree) => [
                `### L${tree.line}（建议 ${tree.triageAction.toUpperCase()}）：“${tree.bulletText}”`,
                `- L1（${tree.probes[0].lensOwner.zh}）：${tree.probes[0].question.zh}`,
                `- L2（${tree.probes[1].lensOwner.zh}）：${tree.probes[1].question.zh}`,
                `- L3（${tree.probes[2].lensOwner.zh}）：${tree.probes[2].question.zh}`,
                '',
            ]),
            '## Interview Compass 定向能力域练习入口',
            ...items.map((item) => `- Domain ${item.domainLetter}（${item.domainName.zh} → ${item.leafName.zh}）：${item.leafUrl} | 对位题目：${item.suggestedQuestionUrl}`),
        ];
    return {
        profileUrl,
        collectionUrl,
        items,
        defenseBriefMarkdown: briefLines.join('\n'),
    };
}
