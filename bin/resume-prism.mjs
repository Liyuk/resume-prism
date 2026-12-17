#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import {
  ENGINE_VERSION,
  SYNTHETIC_PRESETS,
  analyzeResume,
  buildExternalCalibrationPrompt,
  compareRevisions,
  extractTextFromPdfBytes,
  getPresetById,
  pickText,
} from '../src/index.ts';

async function readResumeInputFile(filePath) {
  const resolved = path.resolve(filePath);
  if (resolved.toLowerCase().endsWith('.pdf')) {
    const bytes = await readFile(resolved);
    const extracted = await extractTextFromPdfBytes(bytes);
    if (!extracted.hasTextLayer || !extracted.text.trim()) {
      throw new Error(`No selectable text layer found in PDF: ${filePath}`);
    }
    return extracted.text;
  }
  return readFile(resolved, 'utf8');
}

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--') continue;
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(token);
    }
  }
  return { command: positional[0] ?? 'help', flags };
}

function getLocale(flags) {
  return flags.lang === 'en' ? 'en' : 'zh-CN';
}

async function resolveInputText(flags, defaultVariant = 'before') {
  const locale = getLocale(flags);
  if (typeof flags.file === 'string') {
    const text = await readResumeInputFile(flags.file);
    return {
      text,
      jdText: typeof flags.jd === 'string' ? await readFile(path.resolve(flags.jd), 'utf8') : undefined,
      preset: undefined,
    };
  }
  const preset = getPresetById(typeof flags.preset === 'string' ? flags.preset : 'campus-new-grad');
  const variant = flags.variant === 'after' ? 'after' : defaultVariant;
  const text = locale === 'en' ? preset[variant].en : preset[variant].zh;
  const jdText =
    typeof flags.jd === 'string'
      ? await readFile(path.resolve(flags.jd), 'utf8')
      : locale === 'en'
        ? preset.jdSample.en
        : preset.jdSample.zh;
  return { text, jdText, preset };
}

function formatReportText(report) {
  const locale = report.meta.context.locale;
  const lines = [];
  lines.push(`=== Resume Prism v${report.meta.engineVersion} (${pickText(report.meta.stage.label, locale)} / ${pickText(report.meta.role.label, locale)}) ===`);
  lines.push(pickText(report.meta.policyNote, locale));
  lines.push('');
  lines.push(locale === 'en' ? '--- Five Reader Spectra ---' : '--- 五束审阅光谱 ---');
  for (const lens of report.lenses) {
    lines.push(`[${lens.posture.toUpperCase()}] ${pickText(lens.readerTitle, locale)}`);
    lines.push(`  Q: ${pickText(lens.coreQuestion, locale)}`);
    for (const obs of lens.observations.slice(0, 2)) {
      lines.push(`  - ${pickText(obs, locale)}`);
    }
  }
  lines.push('');
  lines.push(locale === 'en' ? `--- Scanner Findings (${report.findings.length}) & Ceiling (${report.ceiling.riskLevel}) ---` : `--- 风险扫描 (${report.findings.length} 项) & 改写上限 (${report.ceiling.riskLevel}) ---`);
  lines.push(`  ${pickText(report.ceiling.ceilingRuleReminder, locale)}`);
  for (const f of report.findings) {
    lines.push(`  [L${f.line} | ${f.severity.toUpperCase()} | ${f.ruleId}] ${f.bulletText}`);
    lines.push(`    -> ${pickText(f.calibrationPrompt, locale)}`);
  }
  lines.push('');
  lines.push(locale === 'en' ? '--- Keep / Narrow / Cut Triage ---' : '--- Keep / Narrow / Cut 分诊 ---');
  for (const t of report.triage) {
    lines.push(`  [${t.action.toUpperCase()}] L${t.line}: ${t.text}`);
  }
  lines.push('');
  lines.push(locale === 'en' ? '--- Interview Compass Bridge ---' : '--- Interview Compass 对位入口 ---');
  lines.push(`  Profile URL: ${report.compassBridge.profileUrl}`);
  for (const item of report.compassBridge.items) {
    lines.push(`  Domain ${item.domainLetter} (${pickText(item.domainName, locale)} -> ${pickText(item.leafName, locale)}): ${item.leafUrl}`);
    lines.push(`    Question: ${item.suggestedQuestionUrl}`);
  }
  return lines.join('\n');
}

function formatProbesText(report) {
  const locale = report.meta.context.locale;
  const lines = [];
  lines.push(locale === 'en' ? '=== 3-Tier Cascading Probe Trees (Video Player Test) ===' : '=== 三层递进追问树（视频播放器测试）===');
  for (const tree of report.probeTrees) {
    lines.push('');
    lines.push(`[L${tree.line} | ${tree.triageAction.toUpperCase()} | ${pickText(tree.domainPackLabel, locale)}]`);
    lines.push(`Bullet: ${tree.bulletText}`);
    for (const p of tree.probes) {
      lines.push(`  ${p.tier} (${pickText(p.lensOwner, locale)}): ${pickText(p.question, locale)}`);
    }
    lines.push(`  Note: ${pickText(tree.defenseReminder, locale)}`);
  }
  return lines.join('\n');
}

function formatCompareText(comp) {
  const locale = comp.before.meta.context.locale;
  const lines = [];
  lines.push(locale === 'en' ? '=== Before vs. After Diagnostic Diff ===' : '=== Before vs. After 校准前后对比 ===');
  lines.push(`Critical flags: ${comp.before.findings.filter((f) => f.severity === 'critical').length} -> ${comp.after.findings.filter((f) => f.severity === 'critical').length} (delta ${comp.delta.criticalDelta})`);
  lines.push(`Total flags:    ${comp.before.findings.length} -> ${comp.after.findings.length} (delta ${comp.delta.totalFindingsDelta})`);
  lines.push(`Keep bullets:   ${comp.delta.keepCountBefore} -> ${comp.delta.keepCountAfter}`);
  lines.push(`Cut bullets:    ${comp.delta.cutCountBefore} -> ${comp.delta.cutCountAfter}`);
  lines.push(`Ceiling risk:   ${comp.delta.ceilingBefore} -> ${comp.delta.ceilingAfter}`);
  for (const l of comp.delta.lensesSummary) {
    lines.push(`  Lens ${l.lensId}: ${l.beforePosture} -> ${l.afterPosture}`);
  }
  return lines.join('\n');
}

async function runMcpServer() {
  const tools = [
    {
      name: 'analyze_resume',
      description: 'Read-only 5-lens diagnostic, anti-AI-bloat & denominator scan, Keep/Narrow/Cut triage, and 20-30% ceiling evaluation. Returns NO 0-100 score and NO rewritten bullets.',
      inputSchema: {
        type: 'object',
        required: ['resumeText'],
        properties: {
          resumeText: { type: 'string' },
          stage: { type: 'string', enum: ['intern', 'campus', 'mid-senior', 'em'] },
          role: { type: 'string', enum: ['engineering', 'frontend', 'backend', 'mobile', 'ai-engineer', 'data'] },
          nonLinearHistory: { type: 'boolean' },
          hobbyCrossover: { type: 'boolean' },
          locale: { type: 'string', enum: ['zh-CN', 'en'] },
          jdText: { type: 'string' },
        },
      },
    },
    {
      name: 'generate_probes',
      description: 'Read-only 3-tier cascading interview follow-up probe generator (Video Player Test: L1 Ownership -> L2 Mechanism -> L3 Failure/Causality).',
      inputSchema: {
        type: 'object',
        required: ['resumeText'],
        properties: {
          resumeText: { type: 'string' },
          stage: { type: 'string', enum: ['intern', 'campus', 'mid-senior', 'em'] },
          role: { type: 'string', enum: ['engineering', 'frontend', 'backend', 'mobile', 'ai-engineer', 'data'] },
          locale: { type: 'string', enum: ['zh-CN', 'en'] },
        },
      },
    },
    {
      name: 'compare_revisions',
      description: 'Read-only diagnostic diff between an over-packaged before draft and an evidence-grounded after draft.',
      inputSchema: {
        type: 'object',
        required: ['beforeText', 'afterText'],
        properties: {
          beforeText: { type: 'string' },
          afterText: { type: 'string' },
          stage: { type: 'string', enum: ['intern', 'campus', 'mid-senior', 'em'] },
          role: { type: 'string', enum: ['engineering', 'frontend', 'backend', 'mobile', 'ai-engineer', 'data'] },
          locale: { type: 'string', enum: ['zh-CN', 'en'] },
        },
      },
    },
    {
      name: 'bridge_interview_compass',
      description: 'Maps flagged resume gaps to Liyuk/interview-compass A-H capability domains, 1-4 evidence anchors, live URLs, and a zero-ghostwriting Defense Brief.',
      inputSchema: {
        type: 'object',
        required: ['resumeText'],
        properties: {
          resumeText: { type: 'string' },
          stage: { type: 'string', enum: ['intern', 'campus', 'mid-senior', 'em'] },
          role: { type: 'string', enum: ['engineering', 'frontend', 'backend', 'mobile', 'ai-engineer', 'data'] },
          locale: { type: 'string', enum: ['zh-CN', 'en'] },
        },
      },
    },
  ];

  const rl = readline.createInterface({ input: process.stdin, terminal: false });

  const reply = (id, result) => {
    process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, result })}\n`);
  };

  const replyError = (id, code, message) => {
    process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } })}\n`);
  };

  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let msg;
    try {
      msg = JSON.parse(trimmed);
    } catch {
      replyError(null, -32700, 'Parse error');
      continue;
    }

    if (msg.method === 'notifications/initialized') continue;

    if (msg.method === 'initialize') {
      reply(msg.id, {
        protocolVersion: '2025-03-26',
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'resume-prism', version: ENGINE_VERSION },
      });
      continue;
    }

    if (msg.method === 'ping') {
      reply(msg.id, {});
      continue;
    }

    if (msg.method === 'tools/list') {
      reply(msg.id, { tools });
      continue;
    }

    if (msg.method === 'tools/call') {
      const name = msg.params?.name;
      const args = msg.params?.arguments ?? {};
      try {
        if (name === 'analyze_resume') {
          const report = analyzeResume(args);
          reply(msg.id, {
            content: [{ type: 'text', text: JSON.stringify(report) }],
            isError: false,
          });
        } else if (name === 'generate_probes') {
          const report = analyzeResume(args);
          reply(msg.id, {
            content: [{ type: 'text', text: JSON.stringify({ probeTrees: report.probeTrees, ceiling: report.ceiling }) }],
            isError: false,
          });
        } else if (name === 'compare_revisions') {
          const diff = compareRevisions(args);
          reply(msg.id, {
            content: [{ type: 'text', text: JSON.stringify(diff.delta) }],
            isError: false,
          });
        } else if (name === 'bridge_interview_compass') {
          const report = analyzeResume(args);
          reply(msg.id, {
            content: [{ type: 'text', text: JSON.stringify({ compassBridge: report.compassBridge, externalPrompt: buildExternalCalibrationPrompt(report) }) }],
            isError: false,
          });
        } else {
          replyError(msg.id, -32601, `Unknown tool: ${String(name)}`);
        }
      } catch (err) {
        reply(msg.id, {
          content: [{ type: 'text', text: String(err instanceof Error ? err.message : err) }],
          isError: true,
        });
      }
      continue;
    }

    if (msg.id !== undefined) {
      replyError(msg.id, -32601, `Method not found: ${String(msg.method)}`);
    }
  }
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

  if (command === 'mcp') {
    await runMcpServer();
    return;
  }

  if (command === 'build-demo') {
    const tscBin = path.join(rootDir, 'node_modules', '.bin', 'tsc');
    execFileSync(tscBin, ['-p', path.join(rootDir, 'tsconfig.demo.json')], { stdio: 'inherit' });
    execFileSync(process.execPath, [path.join(rootDir, 'scripts', 'build-demo.ts')], { stdio: 'inherit' });
    return;
  }

  if (command === 'analyze') {
    const { text, jdText, preset } = await resolveInputText(flags, 'before');
    const report = analyzeResume({
      resumeText: text,
      stage: typeof flags.stage === 'string' ? flags.stage : preset?.stage ?? 'mid-senior',
      role: typeof flags.role === 'string' ? flags.role : preset?.role ?? 'engineering',
      nonLinearHistory: Boolean(flags['non-linear']) || Boolean(preset?.defaultNonLinearHistory),
      hobbyCrossover: Boolean(flags.hobby) || Boolean(preset?.defaultHobbyCrossover),
      locale: getLocale(flags),
      jdText,
    });
    if (flags.format === 'json') console.log(JSON.stringify(report, null, 2));
    else if (flags.format === 'md') console.log(report.compassBridge.defenseBriefMarkdown);
    else console.log(formatReportText(report));
    return;
  }

  if (command === 'probes') {
    const { text, jdText, preset } = await resolveInputText(flags, 'before');
    const report = analyzeResume({
      resumeText: text,
      stage: typeof flags.stage === 'string' ? flags.stage : preset?.stage ?? 'mid-senior',
      role: typeof flags.role === 'string' ? flags.role : preset?.role ?? 'engineering',
      nonLinearHistory: Boolean(flags['non-linear']) || Boolean(preset?.defaultNonLinearHistory),
      hobbyCrossover: Boolean(flags.hobby) || Boolean(preset?.defaultHobbyCrossover),
      locale: getLocale(flags),
      jdText,
    });
    if (flags.format === 'json') console.log(JSON.stringify(report.probeTrees, null, 2));
    else if (flags.format === 'md') console.log(buildExternalCalibrationPrompt(report));
    else console.log(formatProbesText(report));
    return;
  }

  if (command === 'compare') {
    const locale = getLocale(flags);
    let beforeText;
    let afterText;
    let stage = typeof flags.stage === 'string' ? flags.stage : 'mid-senior';
    let role = typeof flags.role === 'string' ? flags.role : 'engineering';
    let nonLinear = Boolean(flags['non-linear']);
    let hobby = Boolean(flags.hobby);
    let jdText;

    if (typeof flags.before === 'string' && typeof flags.after === 'string') {
      beforeText = await readResumeInputFile(flags.before);
      afterText = await readResumeInputFile(flags.after);
    } else {
      const preset = getPresetById(typeof flags.preset === 'string' ? flags.preset : 'campus-new-grad');
      beforeText = locale === 'en' ? preset.before.en : preset.before.zh;
      afterText = locale === 'en' ? preset.after.en : preset.after.zh;
      stage = typeof flags.stage === 'string' ? flags.stage : preset.stage;
      role = typeof flags.role === 'string' ? flags.role : preset.role;
      nonLinear = nonLinear || preset.defaultNonLinearHistory;
      hobby = hobby || preset.defaultHobbyCrossover;
      jdText = locale === 'en' ? preset.jdSample.en : preset.jdSample.zh;
    }

    const comp = compareRevisions({
      beforeText,
      afterText,
      stage,
      role,
      nonLinearHistory: nonLinear,
      hobbyCrossover: hobby,
      locale,
      jdText,
    });
    if (flags.format === 'json') console.log(JSON.stringify(comp.delta, null, 2));
    else console.log(formatCompareText(comp));
    return;
  }

  console.log(`resume-prism v${ENGINE_VERSION}

Usage:
  resume-prism analyze (--file <path> | --preset <id>) [--variant before|after] [--stage intern|campus|mid-senior|em] [--role engineering|frontend|backend|mobile|ai-engineer|data] [--jd <path>] [--non-linear] [--hobby] [--lang zh-CN|en] [--format text|md|json]
  resume-prism probes  (--file <path> | --preset <id>) [--variant before|after] [--stage ...] [--role ...] [--lang zh-CN|en] [--format text|md|json]
  resume-prism compare (--preset <id> | --before <path> --after <path>) [--stage ...] [--role ...] [--lang zh-CN|en] [--format text|json]
  resume-prism build-demo
  resume-prism mcp

Presets (Seed=20261214):
  ${SYNTHETIC_PRESETS.map((p) => p.id).join(', ')}
`);
}

await main();
