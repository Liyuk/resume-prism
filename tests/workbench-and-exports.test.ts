import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FULL_RESUME_STARTER,
  QUICK_BULLET_STARTER,
  analyzeResume,
  applyInlineBulletRevision,
  buildAllBulletProbeTrees,
  buildInterviewDefenseCheatsheet,
  buildSanitizedDiagnosticPacket,
  exportRevisedResumeMarkdown,
  inspectSingleBullet,
} from '../src/index.ts';

describe('v1.1.0 Interactive Workbench, Inline Bullet Revision & Exports', () => {
  it('re-scores inline bullet revisions live from flagged to within-ceiling (EN & ZH)', () => {
    const enContext = {
      stage: 'mid-senior' as const,
      role: 'frontend' as const,
      nonLinearHistory: false,
      hobbyCrossover: false,
      locale: 'en' as const,
    };

    const riskyEn = inspectSingleBullet(
      'Spearheaded end-to-end architecture of the core video player across the company, improving performance by 50% and significantly improved team efficiency.',
      enContext,
      { section: 'experience', experienceTitle: 'Media Team', line: 3 },
    );
    assert.equal(riskyEn.isClean, false);
    assert.equal(riskyEn.ceilingStatus, 'exceeds-defensible-depth');
    assert.ok(riskyEn.findings.some((f) => f.ruleId === 'attribution-inflation'));
    assert.ok(riskyEn.findings.some((f) => f.ruleId === 'denominator-free-metric'));
    assert.ok(riskyEn.findings.some((f) => f.ruleId === 'ai-veneer-ceiling'));

    const fixedEn = inspectSingleBullet(
      'To reduce playback drop-off during peak-hour lag, personally owned container decoupling and sliding-window GC reclamation across 120 1080p test sessions with 0 OOM crashes and startup latency within comparable product baselines.',
      enContext,
      { section: 'experience', experienceTitle: 'Media Team', line: 3 },
    );
    assert.equal(fixedEn.isClean, true);
    assert.equal(fixedEn.findings.length, 0);
    assert.equal(fixedEn.triage.action, 'keep');
    assert.equal(fixedEn.ceilingStatus, 'within-ceiling');

    const zhContext = {
      stage: 'campus' as const,
      role: 'frontend' as const,
      nonLinearHistory: false,
      hobbyCrossover: false,
      locale: 'zh-CN' as const,
    };
    const riskyZh = inspectSingleBullet(
      '主导全公司核心视频播放器从 0 到 1 架构设计，性能提升 50%，显著提升了团队效能。',
      zhContext,
      { section: 'experience', experienceTitle: '播放组', line: 3 },
    );
    assert.equal(riskyZh.isClean, false);

    const fixedZh = inspectSingleBullet(
      '针对高峰期卡顿导致的播放流失，个人承担前端播放容器解耦与滑动窗口回收模块，在 120 组 1080p 压测样本中实现多开 4 标签页零 OOM 崩溃并将起播耗时压至同类产品稳定水准。',
      zhContext,
      { section: 'experience', experienceTitle: '播放组', line: 3 },
    );
    assert.equal(fixedZh.isClean, true);
    assert.equal(fixedZh.ceilingStatus, 'within-ceiling');
  });

  it('applies inline bullet revisions cleanly to Markdown and JSON Resume and exports revised-resume.md', () => {
    const mdBefore = QUICK_BULLET_STARTER.en;
    const reportBefore = analyzeResume({
      resumeText: mdBefore,
      stage: 'mid-senior',
      role: 'frontend',
      locale: 'en',
    });
    const firstBullet = reportBefore.parsed.bullets[0]!;
    const revisedLine =
      'To reduce playback drop-off caused by multi-tab OOMs, personally owned the sliding-window segment cache eviction module across 120 1080p test sessions with 0 OOM crashes.';

    const revResult = applyInlineBulletRevision(
      mdBefore,
      { line: firstBullet.line, originalText: firstBullet.cleanText },
      revisedLine,
    );
    assert.equal(revResult.applied, true);
    assert.equal(revResult.removedLine, false);
    assert.equal(revResult.sourceFormat, 'markdown');

    const exportedMd = exportRevisedResumeMarkdown(revResult.updatedResumeText);
    assert.ok(exportedMd.includes(`- ${revisedLine}`));
    assert.equal(exportedMd.includes('Spearheaded end-to-end architecture'), false);

    // Cut a bullet completely via empty revision
    const secondBullet = reportBefore.parsed.bullets[1]!;
    const cutResult = applyInlineBulletRevision(
      revResult.updatedResumeText,
      { line: secondBullet.line, originalText: secondBullet.cleanText },
      '',
    );
    assert.equal(cutResult.applied, true);
    assert.equal(cutResult.removedLine, true);

    const reportAfter = analyzeResume({
      resumeText: cutResult.updatedResumeText,
      stage: 'mid-senior',
      role: 'frontend',
      locale: 'en',
    });
    assert.equal(reportAfter.findings.length, 0);
    assert.equal(reportAfter.ceiling.riskLevel, 'within-ceiling');

    // JSON Resume inline revision & Markdown export
    const jsonInput = JSON.stringify({
      basics: { name: 'Ada Chen', label: 'Backend Engineer' },
      work: [
        {
          name: 'FinCore',
          position: 'Backend Engineer',
          startDate: '2024-01',
          endDate: '2026-10',
          highlights: [
            'Spearheaded company-wide payment gateway rebuild improving throughput by 3x.',
          ],
        },
      ],
    });
    const jsonRev = applyInlineBulletRevision(
      jsonInput,
      { originalText: 'Spearheaded company-wide payment gateway rebuild improving throughput by 3x.' },
      'Personally owned the idempotent refund state machine across 2.1M orders over 90 days with zero duplicate payouts.',
    );
    assert.equal(jsonRev.applied, true);
    assert.equal(jsonRev.sourceFormat, 'json-resume');
    const jsonAsMd = exportRevisedResumeMarkdown(jsonRev.updatedResumeText);
    assert.ok(jsonAsMd.includes('# Ada Chen'));
    assert.ok(jsonAsMd.includes('- Personally owned the idempotent refund state machine'));
  });

  it('generates interview-defense-cheatsheet.md and PII-sanitized mentor diagnostic packet (EN & ZH)', () => {
    const resumeWithPii = `# Jordan Wu
## Experience
### Senior Engineer @ AcmePay (jordan.wu@example.com, +1 415-555-0199, https://github.com/jordanwu)
- Spearheaded org-wide checkout rebuild across AcmePay improving conversion by 40%.
- Responsible for maintaining nightly batch scripts.
- To prevent duplicate payouts during gateway timeouts, personally owned the idempotent refund ledger across 4.2M orders over 2 quarters with p99 under 180ms.`;

    const report = analyzeResume({
      resumeText: resumeWithPii,
      stage: 'mid-senior',
      role: 'backend',
      locale: 'en',
    });

    const allTrees = buildAllBulletProbeTrees(report);
    assert.equal(allTrees.length, 3, 'All triage bullets should have L1-L3 probe trees');

    const firstId = report.triage[0]!.bulletId;
    const cheatsheetEn = buildInterviewDefenseCheatsheet(report, {
      drillStates: {
        [firstId]: { narrowedScope: true, cutUngrounded: false, statedDenominator: true },
      },
      droppedBullets: ['[L9] Assisted with legacy CSS updates.'],
    });
    assert.ok(cheatsheetEn.includes('interview-defense-cheatsheet.md'));
    assert.ok(cheatsheetEn.includes('[x] I narrowed scope to my exact slice'));
    assert.ok(cheatsheetEn.includes('[ ] Cut ungrounded claim'));
    assert.ok(cheatsheetEn.includes('[x] I can state the denominator & baseline'));
    assert.ok(cheatsheetEn.includes('[VERIFY BEFORE CALL]'));
    assert.ok(cheatsheetEn.includes('L1 ('));
    assert.ok(cheatsheetEn.includes('L2 ('));
    assert.ok(cheatsheetEn.includes('L3 ('));
    assert.ok(cheatsheetEn.includes('Dropped / Cut Claims'));
    assert.ok(cheatsheetEn.includes('metrics-causality'));

    const packetEn = buildSanitizedDiagnosticPacket(report, {
      originalResumeText: `${resumeWithPii}\n- Extra line`,
      drillStates: {
        [firstId]: { narrowedScope: true, cutUngrounded: false, statedDenominator: false },
      },
    });
    assert.ok(packetEn.includes('Sanitized Diagnostic Packet'));
    assert.equal(packetEn.includes('jordan.wu@example.com'), false);
    assert.equal(packetEn.includes('415-555-0199'), false);
    assert.equal(packetEn.includes('AcmePay'), false);
    assert.ok(packetEn.includes('Bullets Drilled: 1/3'));

    // Chinese coverage check
    const zhReport = analyzeResume({
      resumeText: QUICK_BULLET_STARTER.zh,
      stage: 'mid-senior',
      role: 'engineering',
      locale: 'zh-CN',
    });
    const cheatsheetZh = buildInterviewDefenseCheatsheet(zhReport);
    assert.ok(cheatsheetZh.includes('面试防露馅速查表'));
    assert.ok(cheatsheetZh.includes('上场前必须核对的数字与基线口径'));
    assert.ok(cheatsheetZh.includes('预期三层面试追问'));

    const packetZh = buildSanitizedDiagnosticPacket(zhReport);
    assert.ok(packetZh.includes('脱敏诊断摘要'));
    assert.ok(packetZh.includes('五束审阅光谱'));

    assert.ok(FULL_RESUME_STARTER.zh.includes('## 工作经历'));
    assert.ok(FULL_RESUME_STARTER.en.includes('## Experience'));
  });
});
