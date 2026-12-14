import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeResume, getPresetById } from '../src/index.ts';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI_PATH = path.join(ROOT_DIR, 'bin', 'resume-prism.mjs');

describe('Interview Compass Bridge, CLI Subcommands & Read-Only MCP Mode', () => {
  it('generates verified bilingual Liyuk/interview-compass URLs and Domain C/H anchors', () => {
    const preset = getPresetById('staff-commerce-architect');
    const zhReport = analyzeResume({
      resumeText: preset.before.zh,
      stage: preset.stage,
      role: preset.role,
      locale: 'zh-CN',
    });
    const enReport = analyzeResume({
      resumeText: preset.before.en,
      stage: preset.stage,
      role: preset.role,
      locale: 'en',
    });

    assert.equal(
      zhReport.compassBridge.profileUrl,
      'https://liyuk.github.io/interview-compass/zh/?profileRole=backend&profileStage=senior-engineer',
    );
    assert.equal(
      enReport.compassBridge.profileUrl,
      'https://liyuk.github.io/interview-compass/?profileRole=backend&profileStage=senior-engineer',
    );

    const domainLetters = new Set(zhReport.compassBridge.items.map((i) => i.domainLetter));
    assert.ok(domainLetters.has('C'), 'Domain C (metrics causality) must be mapped');
    assert.ok(domainLetters.has('H'), 'Domain H (attribution & integrity) must be mapped');

    for (const item of enReport.compassBridge.items) {
      assert.match(item.domainUrl, /^https:\/\/liyuk\.github\.io\/interview-compass\/capabilities\/[a-z-]+\/$/);
      assert.match(item.leafUrl, /^https:\/\/liyuk\.github\.io\/interview-compass\/capabilities\/[a-z-]+\/[a-z-]+\/$/);
      assert.match(item.suggestedQuestionUrl, /^https:\/\/liyuk\.github\.io\/interview-compass\/questions\/[a-z0-9-]+\/$/);
      assert.ok(item.evidenceAnchorsMirror.level1.en.startsWith('Level 1'));
      assert.ok(item.evidenceAnchorsMirror.level4.en.startsWith('Level 4'));
    }
  });

  it('executes CLI analyze, probes, and compare subcommands cleanly', () => {
    const analyzeOut = execFileSync(
      process.execPath,
      [CLI_PATH, 'analyze', '--preset', 'campus-new-grad', '--lang', 'en', '--format', 'json'],
      { encoding: 'utf8' },
    );
    const parsedAnalyze = JSON.parse(analyzeOut);
    assert.equal(parsedAnalyze.lenses.length, 5);
    assert.equal(parsedAnalyze.meta.context.stage, 'campus');

    const probesOut = execFileSync(
      process.execPath,
      [CLI_PATH, 'probes', '--preset', 'campus-new-grad', '--lang', 'zh-CN', '--format', 'json'],
      { encoding: 'utf8' },
    );
    const parsedProbes = JSON.parse(probesOut);
    assert.ok(Array.isArray(parsedProbes) && parsedProbes.length >= 1);
    assert.equal(parsedProbes[0].probes.length, 3);

    const compareOut = execFileSync(
      process.execPath,
      [CLI_PATH, 'compare', '--preset', 'engineering-manager', '--lang', 'en', '--format', 'json'],
      { encoding: 'utf8' },
    );
    const parsedCompare = JSON.parse(compareOut);
    assert.ok(parsedCompare.criticalDelta < 0);
  });

  it('runs read-only stdio MCP server (initialize, tools/list, tools/call)', () => {
    const sample = getPresetById('campus-new-grad').before.en;
    const rpcInput = [
      JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }),
      JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
      JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }),
      JSON.stringify({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'analyze_resume',
          arguments: { resumeText: sample, stage: 'campus', role: 'frontend', locale: 'en' },
        },
      }),
      JSON.stringify({
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: {
          name: 'bridge_interview_compass',
          arguments: { resumeText: sample, stage: 'campus', role: 'frontend', locale: 'en' },
        },
      }),
    ].join('\n');

    const stdout = execFileSync(process.execPath, [CLI_PATH, 'mcp'], {
      input: rpcInput,
      encoding: 'utf8',
    });

    const responses = stdout
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));

    assert.equal(responses.length, 4);
    assert.equal(responses[0].result.serverInfo.name, 'resume-prism');
    assert.equal(responses[1].result.tools.length, 4);
    assert.equal(responses[2].result.isError, false);
    const toolReport = JSON.parse(responses[2].result.content[0].text);
    assert.equal(toolReport.lenses.length, 5);
    assert.equal(responses[3].result.isError, false);
    const bridgePayload = JSON.parse(responses[3].result.content[0].text);
    assert.ok(bridgePayload.compassBridge.items.length >= 2);
  });
});
