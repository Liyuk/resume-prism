import { ROLE_PROFILES, STAGE_PROFILES, pickText } from './catalog.ts';
import { buildBulletProbeTree } from './engine/probes.ts';
import { scanResume } from './engine/scanner.ts';
import { parseResume } from './parser.ts';
import type {
  BilingualText,
  BulletProbeTree,
  BulletTriage,
  ContextOptions,
  DiagnosticReport,
  EditingCeilingAssessment,
  ParsedBullet,
  ParsedSectionKind,
  ScannerFinding,
} from './types.ts';

export const QUICK_BULLET_STARTER: BilingualText = {
  zh: `## 工作经历
### 软件工程师 @ [所在团队]（2024.03 - 至今）
- 主导全公司核心视频播放器从 0 到 1 架构设计，性能提升 50%，显著提升了团队效能。
- 负责业务后台数据看板开发，完成接口联调与日常需求上线。
- 针对大促峰值支付渠道超时引发的重复退款纠纷，个人承担幂等退款状态机与人工复核暂停队列边界，在连续两季度 120 万笔退款中保持零未解决重复出款与 P99 < 180ms。`,
  en: `## Experience
### Software Engineer @ [Your Team] (2024.03 - Present)
- Spearheaded end-to-end architecture of the core video player across the company, improving performance by 50% and significantly improved team efficiency.
- Responsible for developing live dashboard widgets and integrating backend APIs.
- To eliminate duplicate-refund incidents during gateway timeouts, personally owned the idempotent refund state machine and hold-and-reconcile queue across 1.2M orders with zero unresolved duplicates over 2 quarters.`,
};

export const FULL_RESUME_STARTER: BilingualText = {
  zh: `# [你的姓名] · [目标岗位]

## 个人总结
- 聚焦 [核心工程方向] 与 [核心约束/业务结果]，可用一两句真实可核验的背景替代空洞口号。

## 工作经历
### [岗位名称] @ [公司/团队名]（[团队人数]，2023.06 - 至今）
- 针对 [具体业务或系统卡点]，个人负责 [本人独立承担的模块与边界]，将 [核心指标] 从 [原值] 稳定至 [现值/同类产品稳定水准]（样本/周期：[如 90 天 / 压测样本]）。
- 围绕 [异常或合规/故障边界]，补齐 [降级/回滚/对账/日志手段]，保障 [反指标/护栏]。

## 项目经历
### [项目名称]（[团队规模与个人切分]）
- 基于 [真实使用并能讲透两层原理的技术栈]，解决 [具体约束问题]。

## 专业技能
- [保留能扛住基础面深挖的核心栈与机制词]`,
  en: `# [Your Name] · [Target Role]

## Summary
- Focus on [domain constraints] and [verifiable reliability/business outcomes]; skip hollow AI slogans.

## Experience
### [Role Title] @ [Company / Squad] ([Team Size], 2023.06 - Present)
- To fix [concrete bottleneck], personally owned [exact module/decision slice], moving [metric] from [baseline] to [new value or comparable product stability baseline] over [sample size / time window] while holding [counter-metric guardrail].
- Built [rollback / reconciliation / trace boundary] for [failure mode], keeping [error/OOM/duplication guardrail] bounded.

## Projects
### [Project Name] ([Team Size; My Slice])
- Implemented [concrete mechanism] in [stack you can defend 2+ layers deep].

## Skills
- [Keep only stack anchors you can explain from first principles]`,
};

export interface BulletDrillChecklist {
  narrowedScope: boolean;
  cutUngrounded: boolean;
  statedDenominator: boolean;
}

export interface SingleBulletAudit {
  bullet: ParsedBullet;
  findings: ScannerFinding[];
  triage: BulletTriage;
  probeTree: BulletProbeTree;
  ceilingStatus: EditingCeilingAssessment['riskLevel'];
  isClean: boolean;
}

export interface InlineRevisionResult {
  updatedResumeText: string;
  applied: boolean;
  sourceFormat: 'markdown' | 'json-resume';
  removedLine: boolean;
}

function stripBulletPrefix(line: string): string {
  return line.trim().replace(/^(?:[-*•]|\d+\.)\s+/, '').trim();
}

function replaceTextInJsonNode(node: unknown, originalText: string, revisedText: string): boolean {
  if (!node || typeof node !== 'object') return false;
  const target = originalText.trim();
  const next = revisedText.trim();
  const obj = node as Record<string, unknown>;

  if (obj.basics && typeof obj.basics === 'object') {
    const basics = obj.basics as Record<string, unknown>;
    if (typeof basics.summary === 'string' && basics.summary.trim() === target) {
      basics.summary = next;
      return true;
    }
  }

  for (const arrayKey of ['work', 'projects'] as const) {
    const arr = obj[arrayKey];
    if (!Array.isArray(arr)) continue;
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      for (const field of ['summary', 'description'] as const) {
        if (typeof rec[field] === 'string' && rec[field].trim() === target) {
          rec[field] = next;
          return true;
        }
      }
      if (Array.isArray(rec.highlights)) {
        for (let i = 0; i < rec.highlights.length; i += 1) {
          const val = rec.highlights[i];
          if (typeof val === 'string' && val.trim() === target) {
            if (next === '') rec.highlights.splice(i, 1);
            else rec.highlights[i] = next;
            return true;
          }
        }
      }
    }
  }

  return false;
}

export function applyInlineBulletRevision(
  resumeText: string,
  target: { line?: number; originalText: string },
  revisedText: string,
): InlineRevisionResult {
  const trimmedRaw = resumeText.trim();
  if (trimmedRaw.startsWith('{')) {
    try {
      const parsedJson = JSON.parse(trimmedRaw) as unknown;
      if (replaceTextInJsonNode(parsedJson, target.originalText, revisedText)) {
        return {
          updatedResumeText: JSON.stringify(parsedJson, null, 2),
          applied: true,
          sourceFormat: 'json-resume',
          removedLine: revisedText.trim() === '',
        };
      }
    } catch {
      // fall through to line-based markdown editing
    }
  }

  const normalized = resumeText.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const needle = target.originalText.trim();

  let lineIndex = -1;
  if (typeof target.line === 'number' && target.line >= 1 && target.line <= lines.length) {
    const candidate = lines[target.line - 1] ?? '';
    if (stripBulletPrefix(candidate) === needle) {
      lineIndex = target.line - 1;
    }
  }

  if (lineIndex === -1) {
    lineIndex = lines.findIndex((line) => stripBulletPrefix(line) === needle);
  }

  if (lineIndex === -1) {
    return {
      updatedResumeText: resumeText,
      applied: false,
      sourceFormat: 'markdown',
      removedLine: false,
    };
  }

  const singleLineRevision = revisedText.replace(/\r?\n+/g, ' ').trim();
  if (!singleLineRevision) {
    lines.splice(lineIndex, 1);
    return {
      updatedResumeText: lines.join('\n'),
      applied: true,
      sourceFormat: 'markdown',
      removedLine: true,
    };
  }

  const originalLine = lines[lineIndex] ?? '';
  const prefixMatch = /^(\s*(?:[-*•]|\d+\.)\s+)/.exec(originalLine);
  const indentMatch = /^(\s*)/.exec(originalLine);
  const prefix = prefixMatch?.[1] ?? indentMatch?.[1] ?? '- ';
  lines[lineIndex] = `${prefix}${singleLineRevision}`;

  return {
    updatedResumeText: lines.join('\n'),
    applied: true,
    sourceFormat: 'markdown',
    removedLine: false,
  };
}

function sectionHeadingFor(section: ParsedSectionKind, locale: ContextOptions['locale']): string {
  if (section === 'projects') return locale === 'en' ? '## Projects' : '## 项目经历';
  if (section === 'summary') return locale === 'en' ? '## Summary' : '## 个人总结';
  return locale === 'en' ? '## Experience' : '## 工作经历';
}

export function inspectSingleBullet(
  bulletText: string,
  context: ContextOptions,
  meta?: { section?: ParsedSectionKind; experienceTitle?: string; line?: number },
): SingleBulletAudit {
  const section = meta?.section ?? 'experience';
  const title = (meta?.experienceTitle ?? '').trim() || (context.locale === 'en' ? 'Role Block' : '核心经历');
  const cleanInput = stripBulletPrefix(bulletText) || (context.locale === 'en' ? '(empty)' : '（空内容）');

  const miniDoc = [
    sectionHeadingFor(section, context.locale),
    `### ${title}`,
    `- ${cleanInput}`,
  ].join('\n');

  // Isolate per-bullet rules so document-level context toggles (nonLinear/hobby)
  // do not falsely mark an individual edited bullet red in isolation.
  const isolatedContext: ContextOptions = {
    ...context,
    nonLinearHistory: false,
    hobbyCrossover: false,
  };

  const parsed = parseResume(miniDoc);
  const scan = scanResume(parsed, isolatedContext);
  const bullet = parsed.bullets[0]!;
  if (typeof meta?.line === 'number') {
    bullet.line = meta.line;
  }

  // Filter out global EM missing-mobilization check if the user already has mobilization elsewhere,
  // or keep it only when stage === 'em' and this specific bullet is pure IC coding log.
  const bulletFindings = scan.findings.filter((f) => {
    if (f.ruleId === 'stage-mismatch' && f.matchedSpans.includes('Missing EM Resource & People Mobilization')) {
      return false;
    }
    return true;
  });

  const triage: BulletTriage = scan.triage[0] ?? {
    bulletId: bullet.id,
    line: bullet.line,
    section,
    experienceTitle: title,
    text: bullet.cleanText,
    action: bulletFindings.length === 0 ? 'keep' : 'narrow',
    rationale: {
      zh: '保留并作为面试深挖锚点。',
      en: 'Keep as an interview hook.',
    },
    findingIds: bulletFindings.map((f) => f.id),
    loadBearingRank: 1,
    checklist: {
      goal: { zh: '明确解决的问题。', en: 'Name the concrete problem.' },
      boundary: { zh: '明确个人边界。', en: 'State personal slice.' },
      choice: { zh: '取舍留待口述。', en: 'Keep trade-offs for live probe.' },
      verification: { zh: '核验指标基线与口径。', en: 'Verify baseline and denominator.' },
    },
  };

  if (bulletFindings.length === 0 && triage.action !== 'keep') {
    triage.action = 'keep';
  }

  const probeTree = buildBulletProbeTree(bullet, bulletFindings, triage.action, isolatedContext);
  const isClean = bulletFindings.length === 0;
  const hasCritical = bulletFindings.some((f) => f.severity === 'critical');

  const ceilingStatus: EditingCeilingAssessment['riskLevel'] = isClean
    ? 'within-ceiling'
    : hasCritical
      ? 'exceeds-defensible-depth'
      : 'borderline-overreach';

  return {
    bullet,
    findings: bulletFindings,
    triage,
    probeTree,
    ceilingStatus,
    isClean,
  };
}

export function buildAllBulletProbeTrees(report: DiagnosticReport): BulletProbeTree[] {
  const findingsByBullet = new Map<string, ScannerFinding[]>();
  for (const f of report.findings) {
    const list = findingsByBullet.get(f.bulletId) ?? [];
    list.push(f);
    findingsByBullet.set(f.bulletId, list);
  }

  const bulletById = new Map<string, ParsedBullet>();
  for (const b of report.parsed.bullets) {
    bulletById.set(b.id, b);
  }

  return report.triage
    .map((item) => {
      const bullet = bulletById.get(item.bulletId);
      if (!bullet) return undefined;
      const bfs = findingsByBullet.get(item.bulletId) ?? [];
      return buildBulletProbeTree(bullet, bfs, item.action, report.meta.context);
    })
    .filter((tree): tree is BulletProbeTree => tree !== undefined);
}

export function exportRevisedResumeMarkdown(resumeText: string): string {
  const parsed = parseResume(resumeText);
  return `${parsed.rawText.trim()}\n`;
}

function formatMetricVerificationNotes(bullet: ParsedBullet, locale: ContextOptions['locale']): string[] {
  const en = locale === 'en';
  if (bullet.metrics.length === 0) {
    return [
      en
        ? 'No numeric %/multiplier claimed — keep qualitative baseline ready (e.g., irreproducible -> replayable, or within comparable product stability bounds).'
        : '未写百分比/倍数：提前备好可核验的稳定性/体验/可复现基线（如“偶发不可复现 -> 可回放定位”或“对齐同类产品稳定水准”）。',
    ];
  }

  return bullet.metrics.map((m) => {
    const missing: string[] = [];
    if (!m.hasBaseline) missing.push(en ? 'pre-change baseline' : '改造前原值基线');
    if (!m.hasDenominator) missing.push(en ? 'denominator / sample size' : '分母 / 样本量');
    if (!m.hasWindow) missing.push(en ? 'time window' : '统计窗口');
    if (!m.hasCounterMetric) missing.push(en ? 'counter-metric guardrail' : '反指标护栏');

    if (missing.length === 0) {
      return en
        ? `Metric "${m.raw}": provenance signals detected (baseline/window/guardrail) — double-check exact raw figures before the call.`
        : `指标「${m.raw}」：已具备基线/窗口/护栏信号——面试前再口头核对一次具体原值。`;
    }
    return en
      ? `Metric "${m.raw}" [VERIFY BEFORE CALL]: prepare missing ${missing.join(', ')} (or cut % if unverifiable).`
      : `指标「${m.raw}」【上场前必须核对】：补齐 ${missing.join('、')}（核对不清则删掉该百分比）。`;
  });
}

export function buildInterviewDefenseCheatsheet(
  report: DiagnosticReport,
  options?: {
    drillStates?: Record<string, BulletDrillChecklist>;
    droppedBullets?: string[];
  },
): string {
  const locale = report.meta.context.locale;
  const en = locale === 'en';
  const stageLabel = pickText(report.meta.stage.label, locale);
  const roleLabel = pickText(report.meta.role.label, locale);

  const bulletById = new Map<string, ParsedBullet>();
  for (const b of report.parsed.bullets) bulletById.set(b.id, b);

  const allTrees = buildAllBulletProbeTrees(report);
  const treeByBulletId = new Map<string, BulletProbeTree>();
  for (const t of allTrees) treeByBulletId.set(t.bulletId, t);

  const surviving = report.triage.filter((t) => t.action !== 'cut');
  const cutItems = report.triage.filter((t) => t.action === 'cut');

  const lines: string[] = en
    ? [
        '# Pre-Interview Anti-Bluff Defense Cheat Sheet (`interview-defense-cheatsheet.md`)',
        `Generated by resume-prism v${report.meta.engineVersion} (100% client-side, zero server upload)`,
        `Target Role: ${roleLabel} | Target Stage: ${stageLabel}`,
        `20%-30% Editing Ceiling Status: ${report.ceiling.riskLevel} (flagged ratio: ${Math.round(report.ceiling.flaggedBulletRatio * 100)}%)`,
        '',
        '## Ground Rules Before You Dial In',
        '- Video Player Rule: keep rejected alternatives and deep trade-offs OFF the resume page — deliver them in 90 seconds aloud.',
        '- Every surviving claim must survive L1 (Ownership) -> L2 (Constraint & Mechanism) -> L3 (Failure Mode & Metric Causality).',
        '- If you cannot state the denominator, baseline, and personal slice for any number below, narrow or cut it before sending.',
        '',
        `## Surviving Bullets to Defend (${surviving.length})`,
        '',
      ]
    : [
        '# 面试防露馅速查表（`interview-defense-cheatsheet.md`）',
        `由 resume-prism v${report.meta.engineVersion} 本地生成（100% 浏览器端运行，零上传）`,
        `目标方向：${roleLabel} | 目标阶段：${stageLabel}`,
        `20%–30% 改写上限状态：${report.ceiling.riskLevel}（风险句占比 ${Math.round(report.ceiling.flaggedBulletRatio * 100)}%）`,
        '',
        '## 上场前三条硬约束',
        '- 视频播放器原则：替代方案与选型代价不要硬塞满简历纸面，保留干净结果钩子，用 90 秒口头讲透。',
        '- 每条保留下来的经历都必须扛住三层追问：L1 个人归属与基线 -> L2 约束条件与替代方案 -> L3 失效模式与因果界限。',
        '- 凡是下面核对不出原值、分母和个人切片的数字，投递前直接收窄或删掉。',
        '',
        `## 保留待防御要点清单（共 ${surviving.length} 条）`,
        '',
      ];

  if (surviving.length === 0) {
    lines.push(
      en
        ? '_No surviving experience/project bullets detected yet. Add or restore at least 2 grounded highlights._'
        : '_当前暂无保留的经历要点，请先保留或补充至少 2 条真实可核验的亮点。_',
      '',
    );
  }

  for (let i = 0; i < surviving.length; i += 1) {
    const item = surviving[i]!;
    const bullet = bulletById.get(item.bulletId);
    const tree = treeByBulletId.get(item.bulletId);
    const checks = options?.drillStates?.[item.bulletId] ?? options?.drillStates?.[item.text];
    const mark = (v?: boolean) => (v ? '[x]' : '[ ]');

    lines.push(
      en
        ? `### ${i + 1}. [L${item.line} · ${item.action.toUpperCase()}] ${item.experienceTitle}`
        : `### ${i + 1}. [L${item.line} · ${item.action.toUpperCase()}] ${item.experienceTitle}`,
      `> ${item.text}`,
      '',
      en ? '**Self-Audit Checkpoints:**' : '**演练自检勾选：**',
      en
        ? `- ${mark(checks?.narrowedScope)} I narrowed scope to my exact slice`
        : `- ${mark(checks?.narrowedScope)} 我已把职责范围收窄到本人独立承担的那一刀`,
      en
        ? `- ${mark(checks?.cutUngrounded)} Cut ungrounded claim (kept trade-offs for live defense)`
        : `- ${mark(checks?.cutUngrounded)} 已删掉无法自圆其说的空话（取舍留待口头拆解）`,
      en
        ? `- ${mark(checks?.statedDenominator)} I can state the denominator & baseline`
        : `- ${mark(checks?.statedDenominator)} 我能说清该指标的原基线、分母、窗口与反指标`,
      '',
      en ? '**Numbers & Baselines to Verify Before Call:**' : '**上场前必须核对的数字与基线口径：**',
      ...(bullet ? formatMetricVerificationNotes(bullet, locale).map((n) => `- ${n}`) : []),
      '',
    );

    if (tree) {
      lines.push(
        en ? '**Expected 3-Tier Probes:**' : '**预期三层面试追问：**',
        `- **L1 (${pickText(tree.probes[0].lensOwner, locale)})**: ${pickText(tree.probes[0].question, locale)}`,
        `- **L2 (${pickText(tree.probes[1].lensOwner, locale)})**: ${pickText(tree.probes[1].question, locale)}`,
        `- **L3 (${pickText(tree.probes[2].lensOwner, locale)})**: ${pickText(tree.probes[2].question, locale)}`,
        '',
      );
    }
  }

  const droppedList = [
    ...cutItems.map((c) => `[L${c.line}] ${c.text}`),
    ...(options?.droppedBullets ?? []),
  ];
  if (droppedList.length > 0) {
    lines.push(
      en ? '## Dropped / Cut Claims (Do Not Volunteer Unprompted)' : '## 已建议裁剪或删除的句子（面试中不要主动展开）',
      ...droppedList.map((d) => `- ${d}`),
      '',
    );
  }

  lines.push(
    en ? '## Matched Interview Compass Drills' : '## 对位 Interview Compass 专项练习入口',
    `- ${en ? 'Role + Stage Profile' : '岗位与阶段上下文'}: ${report.compassBridge.profileUrl}`,
    ...report.compassBridge.items.map(
      (item) =>
        `- Domain ${item.domainLetter} (${pickText(item.domainName, locale)} -> ${pickText(item.leafName, locale)}): ${item.leafUrl} | ${item.suggestedQuestionUrl}`,
    ),
    '',
  );

  return lines.join('\n');
}

function extractRedactionEntities(rawText: string): string[] {
  const entities = new Set<string>();
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    const h1 = /^#\s+(.+)$/.exec(trimmed);
    if (h1?.[1]) {
      const namePart = h1[1].split(/[·|—–-]/)[0]?.trim();
      if (namePart && namePart.length >= 2 && !namePart.startsWith('[')) {
        entities.add(namePart);
      }
    }
    const atOrg = /@\s*([^\s(（,，/|]+(?:\s+[A-Z][^\s(（,，/|]+)?)/.exec(trimmed);
    if (atOrg?.[1]) {
      const org = atOrg[1].trim();
      if (org.length >= 2 && !org.startsWith('[')) {
        entities.add(org);
      }
    }
  }
  return [...entities].sort((a, b) => b.length - a.length);
}

export function sanitizeTextForMentorReview(raw: string, extraEntities: string[] = []): string {
  let out = raw
    .replace(/^#\s+.+$/gm, '# [Candidate]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[EMAIL]')
    .replace(/https?:\/\/\S+/gi, '[URL]')
    .replace(/(?:\+\d{1,3}[\s-]?)?(?:1[3-9]\d{9}|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b)/g, '[PHONE]')
    .replace(/(^|\s)@\s*([^\s(（,，/|]+(?:\s+[^\s(（,，/|]+){0,2})/g, '$1@[Organization]');

  for (const entity of extraEntities) {
    const escaped = entity.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(escaped, 'gi'), '[REDACTED]');
  }
  return out;
}

export function buildSanitizedDiagnosticPacket(
  report: DiagnosticReport,
  options?: {
    originalResumeText?: string;
    drillStates?: Record<string, BulletDrillChecklist>;
  },
): string {
  const locale = report.meta.context.locale;
  const en = locale === 'en';
  const stageLabel = pickText(report.meta.stage.label, locale);
  const roleLabel = pickText(report.meta.role.label, locale);
  const redactionEntities = extractRedactionEntities(report.parsed.rawText);

  const keepN = report.triage.filter((t) => t.action === 'keep').length;
  const narrowN = report.triage.filter((t) => t.action === 'narrow').length;
  const cutN = report.triage.filter((t) => t.action === 'cut').length;

  const drilledCount = Object.values(options?.drillStates ?? {}).filter(
    (s) => s.narrowedScope || s.cutUngrounded || s.statedDenominator,
  ).length;

  const lines: string[] = en
    ? [
        '# Resume Prism — Sanitized Diagnostic Packet (For 1v1 Mentor / Promo Calibration)',
        `Engine: v${report.meta.engineVersion} | Stage: ${stageLabel} | Role: ${roleLabel}`,
        `Modes: Non-Linear=${report.meta.context.nonLinearHistory} | Hobby-Crossover=${report.meta.context.hobbyCrossover}`,
        `20%-30% Editing Ceiling: ${report.ceiling.riskLevel} (flagged bullet ratio: ${Math.round(report.ceiling.flaggedBulletRatio * 100)}%, unanchored claims: ${report.ceiling.unanchoredClaimCount})`,
        `Triage Breakdown: ${keepN} Keep · ${narrowN} Narrow · ${cutN} Cut | Bullets Drilled: ${drilledCount}/${report.triage.length}`,
        '',
        '## Five Reader Spectra (No 0-100 Composite Score)',
        ...report.lenses.map(
          (l) => `- ${l.readerTitle.en}: **${l.posture}** — ${l.observations[0]?.en ?? ''}`,
        ),
        '',
        '## Remaining Risk Flags (PII-Sanitized Excerpts)',
        ...(report.findings.length
          ? report.findings.slice(0, 8).map(
              (f) =>
                `- [L${f.line} | ${f.severity.toUpperCase()} | ${f.ruleId}] "${sanitizeTextForMentorReview(f.bulletText, redactionEntities)}" -> ${f.calibrationPrompt.en}`,
            )
          : ['- 0 active risk flags remaining; ready for live L1 -> L2 -> L3 oral calibration.']),
        '',
        '## Matched Interview Compass Targets',
        `- Profile Context: ${report.compassBridge.profileUrl}`,
        ...report.compassBridge.items.map(
          (item) => `- Domain ${item.domainLetter} (${item.domainName.en} -> ${item.leafName.en}): ${item.leafUrl}`,
        ),
        '',
        '## Questions for 1v1 Calibration Session',
        '1. Which remaining Keep/Narrow bullet still carries the highest Round 1-2 probe risk?',
        '2. Are my personal slices and metric denominators honest and aligned with target level expectations?',
        '',
        'Source: https://liyuk.github.io/resume-prism/ | Field Notes: https://liyuk.com',
      ]
    : [
        '# Resume Prism — 脱敏诊断摘要（用于导师 / 1v1 简历与晋升校准）',
        `引擎版本：v${report.meta.engineVersion} | 目标阶段：${stageLabel} | 目标方向：${roleLabel}`,
        `校准开关：非连续/转岗=${report.meta.context.nonLinearHistory ? '是' : '否'} | 爱好跨界=${report.meta.context.hobbyCrossover ? '是' : '否'}`,
        `20%–30% 改写上限状态：${report.ceiling.riskLevel}（风险句占比 ${Math.round(report.ceiling.flaggedBulletRatio * 100)}%，越界声明 ${report.ceiling.unanchoredClaimCount} 项）`,
        `逐条分诊：${keepN} Keep · ${narrowN} Narrow · ${cutN} Cut | 已完成演练要点：${drilledCount}/${report.triage.length}`,
        '',
        '## 五束审阅光谱（刻意不打 0–100 总分）',
        ...report.lenses.map(
          (l) => `- ${l.readerTitle.zh}：**${l.posture}** — ${l.observations[0]?.zh ?? ''}`,
        ),
        '',
        '## 当前仍待校准的风险点（已脱敏）',
        ...(report.findings.length
          ? report.findings.slice(0, 8).map(
              (f) =>
                `- [L${f.line} | ${f.severity.toUpperCase()} | ${f.ruleId}] “${sanitizeTextForMentorReview(f.bulletText, redactionEntities)}” -> ${f.calibrationPrompt.zh}`,
            )
          : ['- 当前风险警报已清零，可直接进入 L1 -> L2 -> L3 口头深挖与模拟面试。']),
        '',
        '## Interview Compass 对位练习域',
        `- 上下文直达：${report.compassBridge.profileUrl}`,
        ...report.compassBridge.items.map(
          (item) => `- Domain ${item.domainLetter}（${item.domainName.zh} -> ${item.leafName.zh}）：${item.leafUrl}`,
        ),
        '',
        '## 建议在 1v1 校准时重点确认的问题',
        '1. 保留下来的要点里，哪一条在基础面/交叉面最容易在 L2/L3 追问下失守？',
        '2. 个人边界切分与指标分母口径，是否真实匹配目标职级/晋升要求？',
        '',
        '工具入口：https://liyuk.github.io/resume-prism/?lang=zh | Field Notes：https://liyuk.com',
      ];

  if (options?.originalResumeText && options.originalResumeText.trim() !== report.parsed.rawText.trim()) {
    lines.splice(
      4,
      0,
      en
        ? 'Revision Note: Candidate has already edited bullets inline during this self-audit session.'
        : '修改记录：候选人已在本次本地自检中完成部分要点当场收窄与改实。',
    );
  }

  return lines.join('\n');
}
