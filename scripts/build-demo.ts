import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ENGINE_VERSION,
  SYNTHETIC_PRESETS,
  SYNTHETIC_SEED,
  compareRevisions,
} from '../src/index.ts';

async function syncVendorPdfJs(rootDir: string): Promise<void> {
  const vendorDir = path.join(rootDir, 'docs', 'vendor', 'pdfjs');
  const legacyBuildDir = path.join(rootDir, 'node_modules', 'pdfjs-dist', 'legacy', 'build');
  await mkdir(vendorDir, { recursive: true });
  await copyFile(path.join(legacyBuildDir, 'pdf.min.mjs'), path.join(vendorDir, 'pdf.min.mjs'));
  await copyFile(path.join(legacyBuildDir, 'pdf.worker.min.mjs'), path.join(vendorDir, 'pdf.worker.min.mjs'));
}

async function main(): Promise<void> {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dataDir = path.join(rootDir, 'docs', 'data');
  await mkdir(dataDir, { recursive: true });
  await syncVendorPdfJs(rootDir);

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
  console.log(`Wrote ${path.relative(rootDir, outPath)} & synced docs/vendor/pdfjs (Seed=${SYNTHETIC_SEED}, presets=${presets.length})`);
}

await main();
