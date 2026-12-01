import { defineConfig, devices } from '@playwright/test';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';

// `npm run media` — regenerates the README screenshots and hero GIF (docs/media/).
//
// Not part of the test suite: lives outside tests/e2e/, so neither `npm run test:e2e`
// nor CI ever runs it. It boots its own client+API pair on dedicated ports (distinct
// from dev's 3000/3001 and e2e's 3100/3101, see tests/helpers/apiUrl.ts) against a
// throwaway data dir seeded with the same sample dataset as `npm run demo`
// (demo/demoData.js), with the offline providers — so the media never shows anyone's
// real CVs or jobs, and never needs an API key.
export const MEDIA_CLIENT_PORT = 3200;
export const MEDIA_API_PORT = 3201;

// Created once in the main process and handed to workers through the environment
// (the config file is re-evaluated in each worker).
process.env.SUR_MESURE_MEDIA_DATA_DIR ??= path.join(mkdtempSync(path.join(tmpdir(), 'sur-mesure-media-')), 'data');
const dataDir = process.env.SUR_MESURE_MEDIA_DATA_DIR;

export default defineConfig({
  testDir: './tests/media',
  // Screenshots share one seeded dataset and the hero recording mutates it (drags a
  // card, computes a score): run strictly in order, one at a time.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  reporter: [['list']],
  outputDir: 'test-results/media',
  use: {
    baseURL: `http://localhost:${MEDIA_CLIENT_PORT}`,
    ...devices['Desktop Chrome'],
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: 'light',
    locale: 'en-US',
    timezoneId: 'Europe/Paris',
  },
  projects: [{ name: 'chromium' }],
  webServer: [
    {
      command: 'npm run dev',
      url: `http://localhost:${MEDIA_CLIENT_PORT}`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        CLIENT_PORT: String(MEDIA_CLIENT_PORT),
        API_PORT: String(MEDIA_API_PORT),
        VITE_ATS_PROVIDER: 'fake',
      },
    },
    {
      // Seed first, then serve: the seeder refuses to wipe a dir it didn't create.
      command: `node scripts/demo.js --seed-only --data-dir "${dataDir}" && node server.js`,
      url: `http://localhost:${MEDIA_API_PORT}/health`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        API_PORT: String(MEDIA_API_PORT),
        YARB_DATA_DIR: dataDir,
        SCRAPER_PROVIDER: 'fake',
        PDFLATEX_PATH: process.env.PDFLATEX_PATH ?? '/usr/bin/pdflatex',
      },
    },
  ],
});
