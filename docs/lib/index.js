import { buildCompassBridge } from "./bridge/interview-compass.js";
import { COMPASS_DOMAINS, ENGINE_VERSION, ROLE_PROFILES, STAGE_PROFILES, normalizeRoleId, normalizeStageId, pickText, } from "./catalog.js";
import { diagnoseFiveLenses } from "./engine/lenses.js";
import { generateCascadingProbes } from "./engine/probes.js";
import { scanResume } from "./engine/scanner.js";
import { SYNTHETIC_PRESETS, SYNTHETIC_SEED, getPresetById } from "./fixtures/seed-20261214.js";
import { analyzeJdAlignment, parseResume } from "./parser.js";
import { extractTextFromPdfBytes, reconstructPdfPageRows, reconstructPdfResumeText, } from "./pdf.js";
import { buildExternalCalibrationPrompt } from "./prompts.js";
import { FULL_RESUME_STARTER, QUICK_BULLET_STARTER, applyInlineBulletRevision, buildAllBulletProbeTrees, buildInterviewDefenseCheatsheet, buildSanitizedDiagnosticPacket, exportRevisedResumeMarkdown, inspectSingleBullet, sanitizeTextForMentorReview, } from "./workbench.js";
export * from "./types.js";
export { COMPASS_DOMAINS, ENGINE_VERSION, FULL_RESUME_STARTER, QUICK_BULLET_STARTER, ROLE_PROFILES, STAGE_PROFILES, SYNTHETIC_PRESETS, SYNTHETIC_SEED, applyInlineBulletRevision, buildAllBulletProbeTrees, buildExternalCalibrationPrompt, buildInterviewDefenseCheatsheet, buildSanitizedDiagnosticPacket, exportRevisedResumeMarkdown, extractTextFromPdfBytes, getPresetById, inspectSingleBullet, normalizeRoleId, normalizeStageId, pickText, reconstructPdfPageRows, reconstructPdfResumeText, sanitizeTextForMentorReview, };
export function analyzeResume(input) {
    const stage = normalizeStageId(input.stage ?? 'mid-senior');
    const role = normalizeRoleId(input.role ?? 'engineering');
    const locale = input.locale === 'en' ? 'en' : 'zh-CN';
    const context = {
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
export function compareRevisions(input) {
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
                afterPosture: after.lenses[idx].posture,
            })),
        },
    };
}
