import { STAGE_PROFILES } from '../catalog.ts';
import type {
  BilingualText,
  BulletTriage,
  CalibrationChecklist,
  ContextOptions,
  EditingCeilingAssessment,
  FlagSeverity,
  ParsedBullet,
  ParsedResume,
  ScannerFinding,
  ScannerRuleId,
  TriageAction,
} from '../types.ts';

function defaultChecklist(bullet: ParsedBullet): CalibrationChecklist {
  return {
    goal: {
      zh: '要解决什么具体问题或卡点？（如果只是“完成需求”，先补问题本身）',
      en: 'What concrete bottleneck or user problem existed? (If only “shipped feature”, name the problem first.)',
    },
    boundary: {
      zh: '团队共做了什么 vs 你本人独立承担或拍板了哪一刀？团队几人？',
      en: 'What did the team deliver vs. which module, interface, or call did you personally own? How large was the team?',
    },
    choice: {
      zh: '当时放弃了哪个替代方案、代价是什么？（留在面试嘴里，不要硬塞满简历）',
      en: 'Which alternative did you reject and at what cost? (Keep this trade-off for the interview, not stuffed on the page.)',
    },
    verification: {
      zh: bullet.metrics.length > 0
        ? '这个数字的基线、分母、统计窗口和反指标分别是什么？'
        : '如果不写编造的 %，有没有可核验的稳定性/体验/可复现基线？',
      en: bullet.metrics.length > 0
        ? 'What are the baseline, denominator, measurement window, and counter-metric for each number?'
        : 'Without inventing %, what verifiable stability, UX, or reproducibility baseline supports this?',
    },
  };
}

export interface ScanResult {
  findings: ScannerFinding[];
  triage: BulletTriage[];
  ceiling: EditingCeilingAssessment;
}

export function scanResume(parsed: ParsedResume, context: ContextOptions): ScanResult {
  const findings: ScannerFinding[] = [];
  const stageProfile = STAGE_PROFILES[context.stage];
  let seq = 0;

  const pushFinding = (
    bullet: ParsedBullet,
    ruleId: ScannerRuleId,
    severity: FlagSeverity,
    matchedSpans: string[],
    whyItBreaks: BilingualText,
    calibrationPrompt: BilingualText,
    qualitativeFallback?: BilingualText,
  ) => {
    seq += 1;
    findings.push({
      id: `f-${seq}`,
      bulletId: bullet.id,
      line: bullet.line,
      bulletText: bullet.cleanText,
      ruleId,
      severity,
      matchedSpans,
      whyItBreaks,
      calibrationPrompt,
      checklist: defaultChecklist(bullet),
      ...(qualitativeFallback ? { qualitativeFallback } : {}),
    });
  };

  // Track bullet counts per experience block for section bloat check.
  const bulletsByExperience = new Map<string, ParsedBullet[]>();
  for (const bullet of parsed.bullets) {
    if (bullet.section === 'experience' || bullet.section === 'projects') {
      const key = `${bullet.section}::${bullet.experienceTitle}`;
      const list = bulletsByExperience.get(key) ?? [];
      list.push(bullet);
      bulletsByExperience.set(key, list);
    }
  }

  const emMobilizationBullets = parsed.bullets.filter((b) => b.hasResourceMobilizationSignal).length;

  for (const bullet of parsed.bullets) {
    if (bullet.section === 'education' || bullet.section === 'skills') {
      if (context.stage === 'mid-senior' && bullet.section === 'skills' && bullet.techTerms.length >= 8) {
        pushFinding(
          bullet,
          'stage-mismatch',
          'caution',
          bullet.techTerms.slice(0, 6),
          {
            zh: '中高级阶段在技能栏或条目里堆叠一长串通用技术词几乎不产生区分度，反而掩盖了你能解决哪一类复杂问题。',
            en: 'At Mid-Senior IC, long raw tech keyword dumps yield almost zero differentiation and obscure what class of problems you actually solve.',
          },
          {
            zh: '删掉默认标配工具名词，把篇幅留给目标业务约束与系统级杠杆。',
            en: 'Trim table-stakes tool lists and spend space on domain constraints and system-level leverage.',
          },
        );
      }
      continue;
    }

    // 1. Attribution / Scope Inflation ("We" vs "I")
    const hasSoloHeroVerb = bullet.authorityVerbs.length > 0;
    const isEntryStage = context.stage === 'intern' || context.stage === 'campus';
    if (
      hasSoloHeroVerb &&
      (!bullet.hasPersonalSliceSignal || bullet.hasTeamScopeSignal || isEntryStage)
    ) {
      const severity: FlagSeverity =
        (isEntryStage && bullet.hasTeamScopeSignal) || (!bullet.hasPersonalSliceSignal && bullet.hasTeamScopeSignal)
          ? 'critical'
          : 'warning';
      pushFinding(
        bullet,
        'attribution-inflation',
        severity,
        bullet.authorityVerbs,
        {
          zh: '把团队/平台级项目写成“个人主导/全权从0到1”，缺少个人切分与团队人数边界；交叉验证面（Lens 3）第一轮就会把团队成果和个人贡献拆开问穿。',
          en: 'Wraps multi-person or platform scope in solo-hero phrasing without stating team size or personal slice; Cross-Check interviewers (Lens 3) quickly expose "we-rewritten-as-I" inflation.',
        },
        {
          zh: '明确写清：项目共几人、哪些是团队既定底座、哪一具体模块或决策边界由你本人承担。',
          en: 'State team headcount, pre-existing platform context, and the exact submodule or decision boundary you personally owned.',
        },
      );
    }

    // 2. Denominator-Free / Unprovenanced Metrics
    const shakyMetrics = bullet.metrics.filter(
      (m) =>
        (m.kind === 'percentage' || m.kind === 'multiplier') &&
        !(m.hasBaseline && (m.hasDenominator || m.hasWindow || m.hasCounterMetric)),
    );
    if (shakyMetrics.length > 0) {
      pushFinding(
        bullet,
        'denominator-free-metric',
        'critical',
        shakyMetrics.map((m) => m.raw),
        {
          zh: '出现孤立百分比或倍数（缺基线、分母、统计窗口或护栏指标）。面试官只需追问“原基数多少、按什么口径算、同类行业水平是多少”，没有扎实口径就会当场露馅。',
          en: 'States an isolated percentage or multiplier with no baseline, denominator, sample window, or counter-metric. One probe about industry norm or sample size unravels unanchored percentages.',
        },
        {
          zh: '核对“原值 → 现值”、统计窗口（如 90 天 / 压测样本量）和反指标；拿不准业务口径时宁可删掉硬编的 %。',
          en: 'Verify before->after baseline, sample window, and guardrail/counter-metric; if real business data is unavailable, cut the unverified %.',
        },
        {
          zh: '诚实替代方案：落到可核验的稳定性/体验/可诊断变化（例如：从“偶发不可复现”到“可回放可定位”，或把“起播耗时与内存峰值压到同类产品稳定水准”）。',
          en: 'Honest qualitative fallback: anchor on verifiable stability, reproducibility, or UX shifts (e.g., irreproducible -> replayable, or startup latency & peak memory within comparable product baselines).',
        },
      );
    }

    // 3. Execution Log vs. Business Value Chain
    if (bullet.executionOpeners.length > 0 && !bullet.hasValueChainSignal && !bullet.hasResourceMobilizationSignal) {
      const severity: FlagSeverity =
        context.stage === 'mid-senior' || context.stage === 'em' ? 'warning' : 'caution';
      pushFinding(
        bullet,
        'execution-log',
        severity,
        bullet.executionOpeners,
        {
          zh: '这是一条“执行流水账”（写了做了什么功能/任务），没有交代解决了什么业务或用户痛点，也没有顺着价值链落回可核验结果。',
          en: 'Reads as a chronological Jira/execution log ("built X, integrated Y") without connecting the problem to a business/user value chain or verifiable outcome.',
        },
        {
          zh: '把视角从“我交付了什么功能”倒转成“解决什么卡点 → 业务/留存/稳定性改变 → 对应技术指标”。',
          en: 'Flip from execution log to value chain: problem/bottleneck -> revenue/retention/stability impact -> verifiable technical indicator.',
        },
      );
    }

    // 4. Stage & Persona Mismatch
    const executiveWords = bullet.cleanText.match(
      /(战略规划|组织赋能|公司级平台|架构全公司|从0到1构建公司|drove org-wide|enterprise architecture|executive alignment|multi-org roadmap)/gi,
    );
    if (isEntryStage && executiveWords && executiveWords.length > 0) {
      pushFinding(
        bullet,
        'stage-mismatch',
        'critical',
        executiveWords,
        {
          zh: '实习/校招履历套用了 3–5 年甚至高管级战略话术，典型“AI 包装过头”；基础面（Lens 2）和交叉面（Lens 3）会在两轮追问内压穿真实深度。',
          en: 'Entry/campus bullet is wrapped in 5-year or VP phrasing — classic over-packaging that collapses within two fundamentals or cross-check probes.',
        },
        {
          zh: '退回到你亲手写过、调过、查过日志的具体边界，保留准确技术词作为基础素养锚点。',
          en: 'Pull claims back to code, debugging, and boundaries you personally executed; keep accurate stack terms as baseline proof.',
        },
      );
    }

    if (context.stage === 'mid-senior' && bullet.techTerms.length >= 6 && !bullet.hasValueChainSignal) {
      pushFinding(
        bullet,
        'stage-mismatch',
        'warning',
        bullet.techTerms.slice(0, 5),
        {
          zh: '中高级岗位还在单条经历里大段堆砌技术名词却看不出业务上下文和取舍边界，难以证明“能解一类复杂问题”。',
          en: 'Senior IC bullet packs 6+ tech buzzwords without a business value chain or constraint trade-off, failing to prove class-of-problem mastery.',
        },
        {
          zh: '去掉泛泛罗列的中间件名词，用一两句话说明最难的约束、取舍结果与稳定性/业务收益。',
          en: 'Replace generic stack lists with the hardest constraint, chosen boundary, and verifiable reliability or business delta.',
        },
      );
    }

    if (context.stage === 'em') {
      const pureIcTask = /(编写|编码|实现了.*接口|修复了.*bug|切图|wrote .* component|implemented crud|fixed bugs|unit tests)/i.exec(
        bullet.cleanText,
      );
      if (pureIcTask && !bullet.hasResourceMobilizationSignal && !bullet.hasValueChainSignal) {
        pushFinding(
          bullet,
          'stage-mismatch',
          'warning',
          [pureIcTask[0]],
          {
            zh: '投递管理岗（EM）却仍用纯一线执行视角写代码/修 Bug 流水账，缺“为什么做成”以及人、预算、算力与跨级协同证据。',
            en: 'EM application is written in pure IC coding-log framing, omitting why outcomes succeeded, staffing/seat placement, budget/compute advocacy, and skip-level alignment.',
          },
          {
            zh: '管理岗不是不能懂技术，但要点在于：你把什么人放到什么位置、争取了哪些预算或算力资源、建立了什么机制。',
            en: 'Shift focus to who you placed in which seats, what budget/compute/headcount you defended, and why the mechanism scaled.',
          },
        );
      }
    }

    // 5. AI-Veneer & Cliché Bloat
    if (bullet.aiCliches.length > 0) {
      pushFinding(
        bullet,
        'ai-veneer-ceiling',
        bullet.aiCliches.length >= 2 ? 'critical' : 'warning',
        bullet.aiCliches,
        {
          zh: '命中典型 AI 润色套话（把公司和项目名换掉也能套在任何人身上），不仅不提供信息量，还会让面试官怀疑整段经历的含金量。',
          en: 'Contains generic AI-polished filler that could be pasted onto anyone else’s resume; signals low information density and prompts skepticism on surrounding claims.',
        },
        {
          zh: '删掉空洞副词与大词，换成一个只有你自己能答上来的具体现象、约束或故障边界。',
          en: 'Strip empty adverbs and grand verbs; replace with one concrete failure mode, constraint, or system boundary only you lived through.',
        },
      );
    }
  }

  // 6. Section Bloat (> 4 bullets under one experience/project dilutes top-3 highlights)
  for (const [, list] of bulletsByExperience.entries()) {
    if (list.length > stageProfile.maxRecommendedHighlightsPerExperience + 1) {
      const excessBullet = list[list.length - 1];
      if (excessBullet) {
        pushFinding(
          excessBullet,
          'section-bloat',
          'caution',
          [`${list.length} bullets in "${excessBullet.experienceTitle}"`],
          {
            zh: `单段经历罗列了 ${list.length} 条细节，稀释了最能代表你当前上限的 Top 3 亮点（看简历的人更关心最强长板，而非塞满任务清单）。`,
            en: `This block lists ${list.length} bullets, diluting your top 3 load-bearing highlights; reviewers care about your tallest spikes, not an exhaustive chore list.`,
          },
          {
            zh: '每段经历收敛到 2–3 条最能代表当下真实水平的高信号亮点，把零碎日常动作裁剪掉。',
            en: 'Compress to the 2–3 highest-signal highlights for your current stage; cut routine maintenance items.',
          },
        );
      }
    }
  }

  // 7. Non-Linear / Gap History context check
  if (context.nonLinearHistory || parsed.hasGapOrTransitionSignals) {
    const anchorBullet = parsed.bullets[0];
    if (anchorBullet && !parsed.hasPlainContextStatement) {
      pushFinding(
        anchorBullet,
        'non-linear-narrative',
        'warning',
        ['Non-Linear / Transition Narrative'],
        {
          zh: '开启了非连续/被动转岗模式，但简历缺少平实客观的背景交代（例如业务线关停、组织调整或空窗期间顺手做了什么），硬拗虚假向上曲线反而容易在 HR 与交叉面露破绽。',
          en: 'Non-linear/transition history lacks plain objective context (e.g., product shutdown, team restructuring, or side initiatives during wait time). Forcing a fake upward spin triggers HR & Cross-Check skepticism.',
        },
        {
          zh: '用一句客观事实交代调整背景，并挑出这段时间里 1–2 个能对齐目标岗位当前需求的具体亮点。',
          en: 'State the objective transition plainly in one line, then surface 1–2 honest highlights matching what the target team needs today.',
        },
      );
    }
  }

  // 8. Hobby-to-Pro Crossover context check (4 reality checks from Liyuk's essay)
  if (context.hobbyCrossover || parsed.hasHobbySignals) {
    const missingChecks: string[] = [];
    if (!parsed.hasCommercialContextSignal) missingChecks.push('商业模式 / Commercial model');
    if (!parsed.hasPeopleWorkSignal) missingChecks.push('与人协作 / People-facing work');
    if (!parsed.hasKpiBoundarySignal) missingChecks.push('KPI 考核口径 / KPI accountability');
    if (missingChecks.length > 0 && parsed.bullets[0]) {
      pushFinding(
        parsed.bullets[0],
        'hobby-boundary-gap',
        'warning',
        missingChecks,
        {
          zh: '圈内爱好跨向专业岗位时，热情和同人成绩只能帮你拿到聊一聊的机会；目前简历还缺对“商业模式 / 人的协作 / KPI 考核 / 热爱与工作边界”的现实认知信号。',
          en: 'Hobby-to-pro crossover signals passion, which can earn a first chat, but lacks operational grounding in commercial model, people-facing execution, KPI accountability, and job-vs-passion boundary.',
        },
        {
          zh: '入场前先补齐四问：公司怎么赚钱与合作？岗位里跟人打交道的部分怎么推进？指标如何考核？热爱与职责边界在哪？',
          en: 'Prepare all 4 crossover realities: commercial model, stakeholder execution, KPI accountability, and where personal passion stops vs. job scope.',
        },
      );
    }
  }

  // 9. EM global check when zero resource-mobilization bullets exist
  if (context.stage === 'em' && emMobilizationBullets === 0 && parsed.bullets.length > 0) {
    const target = parsed.bullets.find((b) => b.section === 'experience') ?? parsed.bullets[0];
    if (target) {
      pushFinding(
        target,
        'stage-mismatch',
        'critical',
        ['Missing EM Resource & People Mobilization'],
        {
          zh: '全篇管理岗简历几乎看不到“调动人、席位配置、财务预算、硬件/算力争取或跨级对齐”的具体项目证据，在直接主管（Lens 4）和跨级领导（Lens 5）眼中仍停留在高阶 IC 视角。',
          en: 'Across the entire EM draft, there is zero concrete evidence of mobilizing people/seats, defending budgets/hardware/compute, or skip-level alignment.',
        },
        {
          zh: '至少挑 1–2 个关键项目讲清“为什么做成”：如何定人选、如何争取资源/算力、如何跨级拿到支持。',
          en: 'Anchor at least 1–2 flagship projects on why outcomes worked: staffing choices, budget/compute advocacy, and skip-level backing.',
        },
      );
    }
  }

  // Triage classification per bullet (Keep / Narrow / Cut)
  const findingsByBullet = new Map<string, ScannerFinding[]>();
  for (const f of findings) {
    const list = findingsByBullet.get(f.bulletId) ?? [];
    list.push(f);
    findingsByBullet.set(f.bulletId, list);
  }

  const triage: BulletTriage[] = [];
  const experienceBullets = parsed.bullets.filter(
    (b) => b.section === 'experience' || b.section === 'projects' || b.section === 'summary',
  );

  for (const bullet of experienceBullets) {
    const bfs = findingsByBullet.get(bullet.id) ?? [];
    const ruleIds = new Set(bfs.map((f) => f.ruleId));

    let action: TriageAction = 'keep';
    let rationale: BilingualText = {
      zh: '保留并作为面试深挖锚点：边界和结果信号相对清晰，重点准备三层追问即可。',
      en: 'Keep as an interview hook: boundaries and outcome signals are grounded; prepare 3-tier follow-up depth.',
    };

    const pureFillerCut =
      (ruleIds.has('ai-veneer-ceiling') && !bullet.hasValueChainSignal && bullet.techTerms.length <= 1) ||
      ruleIds.has('section-bloat') ||
      (ruleIds.has('execution-log') && ruleIds.has('ai-veneer-ceiling')) ||
      (context.stage === 'em' && ruleIds.has('stage-mismatch') && !bullet.hasResourceMobilizationSignal && !bullet.hasValueChainSignal);

    if (pureFillerCut) {
      action = 'cut';
      rationale = {
        zh: '建议裁剪（Cut）：属于纯 AI 套话、低信号执行流水账或稀释 Top 3 亮点的冗余条目，留在纸面上只会拉低信息密度。',
        en: 'Cut: pure AI veneer, low-leverage chore log, or bloat diluting your top 3 highlights.',
      };
    } else if (bfs.length > 0) {
      action = 'narrow';
      rationale = {
        zh: `建议收窄校准（Narrow）：有真实工作底子，但存在 ${bfs.map((f) => f.ruleId).join(' / ')} 问题；补清个人边界与基线口径后再保留。`,
        en: `Narrow & calibrate: underlying work may be real, but flagged for ${bfs.map((f) => f.ruleId).join(' / ')}; tighten scope and metric provenance first.`,
      };
    }

    const loadBearingRank =
      (bullet.hasValueChainSignal ? 3 : 0) +
      (bullet.hasResourceMobilizationSignal ? 2 : 0) +
      (bullet.metrics.length > 0 ? 2 : 0) +
      (bullet.techTerms.length > 0 ? 1 : 0) +
      (bfs.some((f) => f.severity === 'critical') ? 2 : bfs.length > 0 ? 1 : 0);

    triage.push({
      bulletId: bullet.id,
      line: bullet.line,
      section: bullet.section,
      experienceTitle: bullet.experienceTitle,
      text: bullet.cleanText,
      action,
      rationale,
      findingIds: bfs.map((f) => f.id),
      loadBearingRank,
      checklist: defaultChecklist(bullet),
    });
  }

  // Editing ceiling & overreach assessment (20%-30% bargaining room invariant)
  const totalBulletCount = Math.max(1, experienceBullets.length);
  const flaggedBullets = new Set(
    findings
      .filter((f) => f.ruleId !== 'section-bloat')
      .map((f) => f.bulletId),
  );
  const unanchoredClaimCount = findings.filter(
    (f) =>
      f.ruleId === 'attribution-inflation' ||
      f.ruleId === 'denominator-free-metric' ||
      f.ruleId === 'ai-veneer-ceiling' ||
      (f.ruleId === 'stage-mismatch' && f.severity === 'critical'),
  ).length;
  const flaggedBulletRatio = Number((flaggedBullets.size / totalBulletCount).toFixed(2));

  let riskLevel: EditingCeilingAssessment['riskLevel'] = 'within-ceiling';
  if (unanchoredClaimCount >= 4 || flaggedBulletRatio >= 0.65) {
    riskLevel = 'exceeds-defensible-depth';
  } else if (unanchoredClaimCount >= 2 || flaggedBulletRatio >= 0.35) {
    riskLevel = 'borderline-overreach';
  }

  const overreachWarnings: BilingualText[] = [];
  if (riskLevel === 'exceeds-defensible-depth') {
    overreachWarnings.push({
      zh: '当前过度包装与无基线声明已高概率超出你的真实能力上限：即使侥幸过初筛，也会在前两轮基础与交叉追问当场崩盘。',
      en: 'High overreach risk: unanchored claims and AI-style framing likely push past your defensible depth ceiling, shifting failure into Round 1-2 live probes.',
    });
  } else if (riskLevel === 'borderline-overreach') {
    overreachWarnings.push({
      zh: '部分亮点存在包装过满风险，建议只对有真实参与和基线的条目做 20%–30% 范围内的清晰化表达，不要替自己加戏。',
      en: 'Borderline overreach: keep edits strictly within 20-30% clarity calibration on verified work rather than inflating scope.',
    });
  } else {
    overreachWarnings.push({
      zh: '整体声明基本落在可辩护边界内；接下来把精力放在“为什么选这个方案、失败时怎么兜底”的三层面试追问演练上。',
      en: 'Claims largely sit within defensible bounds; invest remaining prep in 3-layer interview defense rather than further wordsmithing.',
    });
  }

  const ceiling: EditingCeilingAssessment = {
    riskLevel,
    flaggedBulletRatio,
    unanchoredClaimCount,
    totalBulletCount: experienceBullets.length,
    ceilingRuleReminder: {
      zh: '改简历的真实上限约为 20%–30% 议价空间：它无法凭空蒸馏你从未做过的能力，强行拔高只会把淘汰节点从初筛推迟到当场被问穿。',
      en: 'The 20%-30% Editing Ceiling: resume revision and interview prep unlock ~20-30% upside — they cannot fabricate competence you never built, and over-polishing causes live probe collapse.',
    },
    overreachWarnings,
  };

  return { findings, triage, ceiling };
}
