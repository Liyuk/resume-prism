import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  analyzeResume,
  extractTextFromPdfBytes,
  reconstructPdfResumeText,
} from '../src/index.ts';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE_PDF = path.join(ROOT_DIR, 'tests', 'fixtures', 'sample-resume.pdf');
const CLI_PATH = path.join(ROOT_DIR, 'bin', 'resume-prism.mjs');

describe('v1.2.0 Local PDF Text Extraction & Coordinate Reconstruction', () => {
  it('reconstructs reading order by (y, x), normalizes bullets/headers, and preserves CJK lines', () => {
    const outOfOrderPages = [
      {
        pageNumber: 1,
        items: [
          { str: '个人总结', transform: [12, 0, 0, 12, 50, 700], width: 48, height: 12 },
          { str: '林简', transform: [16, 0, 0, 16, 50, 740], width: 32, height: 16 },
          { str: '系统吞吐提升', transform: [10, 0, 0, 10, 162, 660], width: 60, height: 10 },
          { str: '主导全公司网关重构，', transform: [10, 0, 0, 10, 62, 660], width: 100, height: 10 },
          { str: '•', transform: [10, 0, 0, 10, 50, 660], width: 6, height: 10 },
          { str: '工作经历', transform: [12, 0, 0, 12, 50, 680], width: 48, height: 12 },
          { str: '3倍。', transform: [10, 0, 0, 10, 222, 660], width: 20, height: 10 },
        ],
      },
    ];

    const reconstructed = reconstructPdfResumeText(outOfOrderPages);
    assert.equal(reconstructed.hasTextLayer, true);
    assert.ok(reconstructed.text.startsWith('# 林简'));
    assert.ok(reconstructed.text.includes('## 个人总结'));
    assert.ok(reconstructed.text.includes('## 工作经历'));
    assert.ok(reconstructed.text.includes('- 主导全公司网关重构，系统吞吐提升3倍。'));
    assert.equal(reconstructed.bulletCount, 1);
  });

  it('extracts tests/fixtures/sample-resume.pdf via pdfjs-dist and runs 5-lens diagnostics', async () => {
    const pdfBytes = await readFile(FIXTURE_PDF);
    const extracted = await extractTextFromPdfBytes(pdfBytes);

    assert.equal(extracted.pageCount, 1);
    assert.equal(extracted.hasTextLayer, true);
    assert.equal(extracted.bulletCount, 4);
    assert.ok(extracted.text.includes('# Jordan Lin'));
    assert.ok(extracted.text.includes('## EXPERIENCE'));
    assert.ok(
      extracted.text.includes(
        '- Spearheaded company-wide video player architecture, improving performance by 50% and significantly improved team efficiency.',
      ),
    );
    assert.ok(
      extracted.text.includes('- Responsible for maintaining nightly batch scripts and API integration.'),
    );

    const report = analyzeResume({
      resumeText: extracted.text,
      stage: 'mid-senior',
      role: 'frontend',
      locale: 'en',
    });

    assert.equal(report.lenses.length, 5);
    const rules = new Set(report.findings.map((f) => f.ruleId));
    assert.ok(rules.has('attribution-inflation'));
    assert.ok(rules.has('denominator-free-metric'));
    assert.ok(rules.has('ai-veneer-ceiling'));
    assert.ok(rules.has('execution-log'));
    assert.equal(report.ceiling.riskLevel, 'exceeds-defensible-depth');
    assert.ok(report.probeTrees.length >= 2);
  });

  it('supports .pdf input directly in CLI analyze command', () => {
    const stdout = execFileSync(
      process.execPath,
      [CLI_PATH, 'analyze', '--file', FIXTURE_PDF, '--stage', 'mid-senior', '--role', 'frontend', '--lang', 'en', '--format', 'json'],
      { encoding: 'utf8' },
    );
    const report = JSON.parse(stdout);
    assert.equal(report.lenses.length, 5);
    assert.ok(report.findings.some((f: { ruleId: string }) => f.ruleId === 'attribution-inflation'));
  });
});
