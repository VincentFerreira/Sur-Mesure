#!/usr/bin/env node
// `npm run demo` — try Sur-Mesure in two minutes, with no API key, no `claude` CLI and
// no LaTeX install.
//
//   1. (Re)creates an isolated data dir (default ./data-demo, never your real ./data)
//      filled with the sample dataset from demo/demoData.js.
//   2. Starts the usual `npm start` pair against it, with the offline providers:
//        VITE_ATS_PROVIDER=fake   CV import / ATS scoring without a real AI call
//        SCRAPER_PROVIDER=fake    Discovery search + qualification without network
//        VITE_DEMO_MODE=1         shows the "demo mode" banner in the app shell
//
// Flags:
//   --seed-only        seed and exit (used by playwright.media.config.ts)
//   --data-dir <path>  seed somewhere else than ./data-demo

import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { buildDemoData } from '../demo/demoData.js';
import { seedData } from '../server/seed.js';
import { openCandidatesDb } from '../server/scraperCandidatesStore.js';
import { openObservabilityDb } from '../server/observabilityStore.js';

// Written into every dir this script creates. The dir is wiped on each run, so we
// refuse to touch a non-empty dir that doesn't carry it — a mistyped
// `--data-dir data` must never delete someone's real CVs and jobs.
const MARKER = '.sur-mesure-demo';

const args = process.argv.slice(2);
const seedOnly = args.includes('--seed-only');
const dirFlag = args.indexOf('--data-dir');
const dataDir = path.resolve(dirFlag !== -1 && args[dirFlag + 1] ? args[dirFlag + 1] : 'data-demo');

function resetDataDir(dir) {
  if (fs.existsSync(dir) && fs.readdirSync(dir).length > 0) {
    if (!fs.existsSync(path.join(dir, MARKER))) {
      console.error(`✖ ${dir} is not empty and was not created by the demo seeder — refusing to wipe it.`);
      process.exit(1);
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, MARKER), 'Created by scripts/demo.js — wiped and re-seeded on every `npm run demo`.\n');
}

resetDataDir(dataDir);
const candidatesDb = openCandidatesDb(path.join(dataDir, 'scraper-candidates.sqlite'));
const observabilityDb = openObservabilityDb(path.join(dataDir, 'observability.sqlite'));
const seeded = await seedData({ dataDir, candidatesDb, observabilityDb }, buildDemoData());
candidatesDb.close();
observabilityDb.close();

console.log(`✔ Demo data ready in ${path.relative(process.cwd(), dataDir) || dataDir}: ${seeded.cvs} CVs, ${seeded.jobs} jobs, ${seeded.scrapedJobs} discovered postings, ${seeded.aiCalls} logged AI calls.`);

if (!seedOnly) {
  console.log('▶ Starting Sur-Mesure in demo mode — open http://localhost:3000\n');
  const child = spawn('npm', ['start'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      YARB_DATA_DIR: dataDir,
      VITE_ATS_PROVIDER: 'fake',
      SCRAPER_PROVIDER: 'fake',
      VITE_DEMO_MODE: '1',
    },
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
  child.on('exit', (code) => process.exit(code ?? 0));
}
