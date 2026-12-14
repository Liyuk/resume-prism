import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SYNTHETIC_PRESETS, analyzeResume, compareRevisions } from '../src/index.ts';

describe('Deterministic Scanner, Triage & 3-Tier Cascading Probes', () => {
  it('detects bilingual attribution inflation, denominator-free metrics, execution logs, and AI veneer', () => {
    const zhBefore = `# 测试候选人
## 工作经历
### 前端实习生 @ 示例公司 (2025.06 - 2025.10)
- 主导全栈 Web 视频播放器从 0 到 1 架构设计，性能提升 50%，显著提升了团队效能。
- 负责直播间弹幕组件日常开发，完成接口联调。`;

    const report = analyzeResume({
      resumeText: zhBefore,
      stage: 'campus',
      role: 'frontend',
      locale: 'zh-CN',
    });

    const ruleIds = new Set(report.findings.map((f) => f.ruleId));
    assert.ok(ruleIds.has('attribution-inflation'));
    assert.ok(ruleIds.has('denominator-free-metric'));
    assert.ok(ruleIds.has('ai-veneer-ceiling'));
    assert.ok(ruleIds.has('execution-log'));
    assert.equal(report.ceiling.riskLevel, 'exceeds-defensible-depth');

    const metricFinding = report.findings.find((f) => f.ruleId === 'denominator-free-metric');
    assert.ok(metricFinding?.qualitativeFallback?.zh.includes('同类产品'));

    assert.ok(report.triage.some((t) => t.action === 'narrow' || t.action === 'cut'));
  });

  it('detects section bloat when an experience lists more than 4 bullets', () => {
    const bloated = `# Engineer
## Experience
### IC @ Corp (2024.01 - 2026.01)
- Bullet one built API service
- Bullet two built UI view
- Bullet three tuned SQL query
- Bullet four migrated Docker files
- Bullet five fixed unit tests`;

    const report = analyzeResume({
      resumeText: bloated,
      stage: 'mid-senior',
      role: 'engineering',
      locale: 'en',
    });
    assert.ok(report.findings.some((f) => f.ruleId === 'section-bloat'));
    assert.ok(report.triage.some((t) => t.action === 'cut'));
  });

  it('generates 3-tier cascading Video Player probes with L1 -> L2 -> L3 depth', () => {
    const report = analyzeResume({
      resumeText: `# Candidate\n## Projects\n### Video Player\n- Built Web video player with HLS/MSE preloading and multi-tab memory limits.`,
      stage: 'campus',
      role: 'frontend',
      locale: 'en',
    });

    assert.ok(report.probeTrees.length >= 1);
    const tree = report.probeTrees[0]!;
    assert.equal(tree.domainPackId, 'video-player');
    assert.equal(tree.probes.length, 3);
    assert.deepEqual(
      tree.probes.map((p) => p.tier),
      ['L1', 'L2', 'L3'],
    );
    assert.ok(tree.probes[1].question.en.toLowerCase().includes('codec'));
    assert.ok(tree.defenseReminder.en.includes('OFF the resume page'));
  });

  it('verifies every Seed=20261214 Before vs After pair drops critical flags to 0 in ZH and EN', () => {
    for (const preset of SYNTHETIC_PRESETS) {
      for (const locale of ['zh-CN', 'en'] as const) {
        const key = locale === 'en' ? 'en' : 'zh';
        const diff = compareRevisions({
          beforeText: preset.before[key],
          afterText: preset.after[key],
          stage: preset.stage,
          role: preset.role,
          nonLinearHistory: preset.defaultNonLinearHistory,
          hobbyCrossover: preset.defaultHobbyCrossover,
          locale,
          jdText: preset.jdSample[key],
        });

        const beforeCritical = diff.before.findings.filter((f) => f.severity === 'critical').length;
        const afterCritical = diff.after.findings.filter((f) => f.severity === 'critical').length;
        assert.ok(beforeCritical > 0, `${preset.id} (${locale}) before should trigger critical flags`);
        assert.equal(afterCritical, 0, `${preset.id} (${locale}) after must have 0 critical flags`);
        assert.equal(diff.after.ceiling.riskLevel, 'within-ceiling');
        assert.ok(diff.delta.keepCountAfter >= 2);
      }
    }
  });
});
