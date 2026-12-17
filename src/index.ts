import { buildCompassBridge } from './bridge/interview-compass.ts';
import {
  COMPASS_DOMAINS,
  ENGINE_VERSION,
  ROLE_PROFILES,
  STAGE_PROFILES,
  normalizeRoleId,
  normalizeStageId,
  pickText,
} from './catalog.ts';
import { diagnoseFiveLenses } from './engine/lenses.ts';
import { generateCascadingProbes } from './engine/probes.ts';
import { scanResume } from './engine/scanner.ts';
import { SYNTHETIC_PRESETS, SYNTHETIC_SEED, getPresetById } from './fixtures/seed-20261214.ts';
import { analyzeJdAlignment, parseResume } from './parser.ts';
import {
  extractTextFromPdfBytes,
  reconstructPdfPageRows,
  reconstructPdfResumeText,
} from './pdf.ts';
import type {
  PdfExtractOptions,
  PdfExtractionResult,
  PdfJsDocumentProxy,
  PdfJsModuleLike,
  PdfPageInput,
  PdfPositionedItem,
  PdfRawTextItem,
} from './pdf.ts';
import { buildExternalCalibrationPrompt } from './prompts.ts';
import {
  FULL_RESUME_STARTER,
  QUICK_BULLET_STARTER,
  applyInlineBulletRevision,
  buildAllBulletProbeTrees,
  buildInterviewDefenseCheatsheet,
  buildSanitizedDiagnosticPacket,
  exportRevisedResumeMarkdown,
  inspectSingleBullet,
  sanitizeTextForMentorReview,
} from './workbench.ts';
import type {
  BulletDrillChecklist,
  InlineRevisionResult,
  SingleBulletAudit,
} from './workbench.ts';
import type {
  ContextOptions,
  DiagnosticReport,
  Locale,
  StageId,
  TargetRole,
} from './types.ts';

export * from './types.ts';
export type {
  BulletDrillChecklist,
  InlineRevisionResult,
  PdfExtractOptions,
  PdfExtractionResult,
  PdfJsDocumentProxy,
  PdfJsModuleLike,
  PdfPageInput,
  PdfPositionedItem,
  PdfRawTextItem,
  SingleBulletAudit,
};
export {
  COMPASS_DOMAINS,
  ENGINE_VERSION,
  FULL_RESUME_STARTER,
  QUICK_BULLET_STARTER,
  ROLE_PROFILES,
  STAGE_PROFILES,
  SYNTHETIC_PRESETS,
  SYNTHETIC_SEED,
  applyInlineBulletRevision,
  buildAllBulletProbeTrees,
  buildExternalCalibrationPrompt,
  buildInterviewDefenseCheatsheet,
  buildSanitizedDiagnosticPacket,
  exportRevisedResumeMarkdown,
  extractTextFromPdfBytes,
  getPresetById,
  inspectSingleBullet,
  normalizeRoleId,
  normalizeStageId,
  pickText,
  reconstructPdfPageRows,
  reconstructPdfResumeText,
  sanitizeTextForMentorReview,
};

export interface AnalyzeInput {
  resumeText: string;
  stage?: StageId | string;
  role?: TargetRole | string;
  nonLinearHistory?: boolean;
  hobbyCrossover?: boolean;
  locale?: Locale;
  jdText?: string;
}

export function analyzeResume(input: AnalyzeInput): DiagnosticReport {
  const stage = normalizeStageId(input.stage ?? 'mid-senior');
  const role = normalizeRoleId(input.role ?? 'engineering');
  const locale: Locale = input.locale === 'en' ? 'en' : 'zh-CN';

  const context: ContextOptions = {
    stage,
    role,
    nonLinearHistory: Boolean(input.nonLinearHistory),
    hobbyCrossover: Boolean(input.hobbyCrossover),
    locale,
    ...(input.jdText !== undefined ? { jdText: input.jdText } : {}),
  };

  const parsed = parseResume(input.resumeText);
  const jdAlignment = analyzeJdAlignment(parsed, context);
  const scan = scanResume(parsed, context);
  const lenses = diagnoseFiveLenses(parsed, scan, jdAlignment, context);
  const probeTrees = generateCascadingProbes(parsed, scan.findings, scan.triage, context, 4);
  const compassBridge = buildCompassBridge(parsed, scan.findings, probeTrees, context);

  return {
    meta: {
      engineVersion: ENGINE_VERSION,
      stage: STAGE_PROFILES[stage],
      role: ROLE_PROFILES[role],
      context,
      policyNote: {
        zh: '零总分、零录用预测、零一键代写、零服务端上传：所有结果仅供人工校准与面试演练。',
        en: 'Zero 0-100 score, zero hire/reject verdict, zero 1-click ghostwriting, zero server upload: diagnostic reflection only.',
      },
    },
    parsed,
    jdAlignment,
    lenses,
    findings: scan.findings,
    triage: scan.triage,
    ceiling: scan.ceiling,
    probeTrees,
    compassBridge,
  };
}

export interface RevisionComparison {
  before: DiagnosticReport;
  after: DiagnosticReport;
  delta: {
    criticalDelta: number;
    totalFindingsDelta: number;
    keepCountBefore: number;
    keepCountAfter: number;
    cutCountBefore: number;
    cutCountAfter: number;
    ceilingBefore: DiagnosticReport['ceiling']['riskLevel'];
    ceilingAfter: DiagnosticReport['ceiling']['riskLevel'];
    lensesSummary: Array<{
      lensId: DiagnosticReport['lenses'][number]['lensId'];
      beforePosture: DiagnosticReport['lenses'][number]['posture'];
      afterPosture: DiagnosticReport['lenses'][number]['posture'];
    }>;
  };
}

export function compareRevisions(input: {
  beforeText: string;
  afterText: string;
  stage?: StageId | string;
  role?: TargetRole | string;
  nonLinearHistory?: boolean;
  hobbyCrossover?: boolean;
  locale?: Locale;
  jdText?: string;
}): RevisionComparison {
  const before = analyzeResume({
    resumeText: input.beforeText,
    stage: input.stage,
    role: input.role,
    nonLinearHistory: input.nonLinearHistory,
    hobbyCrossover: input.hobbyCrossover,
    locale: input.locale,
    jdText: input.jdText,
  });
  const after = analyzeResume({
    resumeText: input.afterText,
    stage: input.stage,
    role: input.role,
    nonLinearHistory: input.nonLinearHistory,
    hobbyCrossover: input.hobbyCrossover,
    locale: input.locale,
    jdText: input.jdText,
  });

  const beforeCrit = before.findings.filter((f) => f.severity === 'critical').length;
  const afterCrit = after.findings.filter((f) => f.severity === 'critical').length;

  return {
    before,
    after,
    delta: {
      criticalDelta: afterCrit - beforeCrit,
      totalFindingsDelta: after.findings.length - before.findings.length,
      keepCountBefore: before.triage.filter((t) => t.action === 'keep').length,
      keepCountAfter: after.triage.filter((t) => t.action === 'keep').length,
      cutCountBefore: before.triage.filter((t) => t.action === 'cut').length,
      cutCountAfter: after.triage.filter((t) => t.action === 'cut').length,
      ceilingBefore: before.ceiling.riskLevel,
      ceilingAfter: after.ceiling.riskLevel,
      lensesSummary: before.lenses.map((lens, idx) => ({
        lensId: lens.lensId,
        beforePosture: lens.posture,
        afterPosture: after.lenses[idx]!.posture,
      })),
    },
  };
}
