import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SYNTHETIC_PRESETS,
  analyzeResume,
  buildExternalCalibrationPrompt,
  getPresetById,
} from '../src/index.ts';

describe('Five Reader Spectra & Hard Anti-Score / Anti-Ghostwriting Invariants', () => {
  it('never emits a 0-100 composite score, hire verdict, or 1-click rewritten bullets', () => {
    for (const preset of SYNTHETIC_PRESETS) {
      for (const locale of ['zh-CN', 'en'] as const) {
        const report = analyzeResume({
          resumeText: preset.before[locale === 'en' ? 'en' : 'zh'],
          stage: preset.stage,
          role: preset.role,
          nonLinearHistory: preset.defaultNonLinearHistory,
          hobbyCrossover: preset.defaultHobbyCrossover,
          locale,
          jdText: preset.jdSample[locale === 'en' ? 'en' : 'zh'],
        });

        assert.equal(report.lenses.length, 5);
        assert.deepEqual(
          report.lenses.map((l) => l.lensId),
          ['hr-screener', 'fundamentals', 'cross-check', 'hiring-manager', 'skip-level'],
        );

        const rawJson = JSON.stringify(report);
        assert.equal('overallScore' in (report as unknown as Record<string, unknown>), false);
        assert.equal('hireVerdict' in (report as unknown as Record<string, unknown>), false);
        assert.equal('rewrittenResume' in (report as unknown as Record<string, unknown>), false);
        assert.equal(/overallScore|hireProbability|atsScore|rewrittenBullet/i.test(rawJson), false);

        const prompt = buildExternalCalibrationPrompt(report);
        assert.ok(
          prompt.includes('严禁替我改写') || prompt.includes('DO NOT rewrite my resume'),
          'External prompt must prohibit ghostwriting',
        );
      }
    }
  });

  it('calibrates stage expectations between Intern/Campus, Mid-Senior, and EM', () => {
    const icLogResume = `# Alex
## Experience
### Software Engineer @ Acme (2023.01 - 2026.01)
- Implemented 12 CRUD endpoints and fixed SQL query bugs in React and Node.js.
- Wrote unit tests and handled sprint tickets.`;

    const internReport = analyzeResume({
      resumeText: icLogResume,
      stage: 'intern',
      role: 'engineering',
      locale: 'en',
    });
    const emReport = analyzeResume({
      resumeText: icLogResume,
      stage: 'em',
      role: 'engineering',
      locale: 'en',
    });

    assert.equal(
      emReport.findings.some((f) => f.ruleId === 'stage-mismatch' && f.severity === 'critical'),
      true,
      'EM stage must raise critical stage-mismatch when resource/people mobilization is absent',
    );
    assert.equal(
      emReport.lenses[4].posture,
      'probe-heavy',
      'Skip-level lens must mark IC-only EM draft as probe-heavy',
    );
    assert.notEqual(
      internReport.lenses[0].observations[0]?.en,
      emReport.lenses[0].observations[0]?.en,
    );
  });

  it('activates Non-Linear History and Hobby-to-Pro Crossover checks explicitly', () => {
    const hobbyResume = `# Kai
## Experience
### Indie Modder & Fan Community Organizer (2024.01 - 2026.06)
- Ran community fan project campaigns and grew Discord participation across 15,000 players.`;

    const hobbyReport = analyzeResume({
      resumeText: hobbyResume,
      stage: 'campus',
      role: 'engineering',
      hobbyCrossover: true,
      locale: 'en',
    });
    assert.equal(
      hobbyReport.findings.some((f) => f.ruleId === 'hobby-boundary-gap'),
      true,
    );
    assert.ok(
      hobbyReport.lenses[4].calibrationPrompts.some((p) => p.en.toLowerCase().includes('commercial model')),
      'Skip-level lens must include 4 crossover reality checks',
    );

    const gapResume = `# Sam
## Experience
### Engineer @ Alpha (2024.01 - 2025.06)
- Worked on search tooling during lateral shift after team restructuring.`;

    const gapWithSpin = analyzeResume({
      resumeText: `# Sam\n## Experience\n### Engineer @ Alpha\n- Built internal search scripts.`,
      stage: 'mid-senior',
      role: 'backend',
      nonLinearHistory: true,
      locale: 'en',
    });
    assert.equal(
      gapWithSpin.findings.some((f) => f.ruleId === 'non-linear-narrative'),
      true,
    );

    const gapPlain = analyzeResume({
      resumeText: gapResume,
      stage: 'mid-senior',
      role: 'backend',
      nonLinearHistory: true,
      locale: 'en',
    });
    assert.equal(
      gapPlain.findings.some((f) => f.ruleId === 'non-linear-narrative'),
      false,
      'Plain objective context statement should satisfy non-linear narrative check',
    );
  });

  it('parses JSON Resume (resume.json) and flags missing JD compliance constraints', () => {
    const jsonResume = JSON.stringify({
      basics: { name: 'Pat Lee', label: 'Backend Engineer' },
      work: [
        {
          name: 'PayCore',
          position: 'Backend Engineer',
          startDate: '2023-01',
          endDate: '2026-01',
          highlights: [
            'Spearheaded company-wide payment gateway rebuild improving latency by 45%.',
          ],
        },
      ],
    });
    const report = analyzeResume({
      resumeText: jsonResume,
      stage: 'mid-senior',
      role: 'backend',
      locale: 'en',
      jdText: 'Requires PCI compliance, audit trails, and reconciliation.',
    });

    assert.equal(report.parsed.sourceFormat, 'json-resume');
    assert.equal(report.jdAlignment.complianceRequired, true);
    assert.equal(report.jdAlignment.complianceSignalsInResume, false);
    assert.ok(report.findings.some((f) => f.ruleId === 'attribution-inflation'));
    assert.ok(report.findings.some((f) => f.ruleId === 'denominator-free-metric'));
  });

  it('provides Seed 20261214 lookup fallback cleanly', () => {
    assert.equal(getPresetById('nonexistent').id, 'campus-new-grad');
  });
});
