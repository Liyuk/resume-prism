import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ENGINE_VERSION,
  SYNTHETIC_PRESETS,
  SYNTHETIC_SEED,
  compareRevisions,
} from '../src/index.ts';

async function main(): Promise<void> {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dataDir = path.join(rootDir, 'docs', 'data');
  await mkdir(dataDir, { recursive: true });

  const presets = SYNTHETIC_PRESETS.map((preset) => {
    const zh = compareRevisions({
      beforeText: preset.before.zh,
      afterText: preset.after.zh,
      stage: preset.stage,
      role: preset.role,
      nonLinearHistory: preset.defaultNonLinearHistory,
      hobbyCrossover: preset.defaultHobbyCrossover,
      locale: 'zh-CN',
      jdText: preset.jdSample.zh,
    });
    const en = compareRevisions({
      beforeText: preset.before.en,
      afterText: preset.after.en,
      stage: preset.stage,
      role: preset.role,
      nonLinearHistory: preset.defaultNonLinearHistory,
      hobbyCrossover: preset.defaultHobbyCrossover,
      locale: 'en',
      jdText: preset.jdSample.en,
    });

    return {
      id: preset.id,
      seed: preset.seed,
      stage: preset.stage,
      role: preset.role,
      title: preset.title,
      summaryDelta: {
        zh: zh.delta,
        en: en.delta,
      },
    };
  });

  const snapshot = {
    version: ENGINE_VERSION,
    seed: SYNTHETIC_SEED,
    invariants: {
      compositeScore: false,
      hireVerdict: false,
      oneClickRewrite: false,
      serverUpload: false,
    },
    presets,
  };

  const outPath = path.join(dataDir, 'seed-snapshot.json');
  await writeFile(outPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${path.relative(rootDir, outPath)} (Seed=${SYNTHETIC_SEED}, presets=${presets.length})`);
}

await main();
