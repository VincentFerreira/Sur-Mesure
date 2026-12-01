import { describe, it, expect, afterEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { buildDemoData } from '../../demo/demoData.js';
import { seedData } from '../../server/seed.js';
import { openCandidatesDb } from '../../server/scraperCandidatesStore.js';
import { openObservabilityDb } from '../../server/observabilityStore.js';
import { createCvsRouter } from '../../server/routes.cvs.js';
import { createJobsRouter } from '../../server/routes.jobs.js';
import { createScraperRouter } from '../../server/routes.scraper.js';
import { createObservabilityRouter } from '../../server/routes.observability.js';
import { createPreferencesRouter } from '../../server/routes.preferences.js';
import { isJobStale } from '../../lib/jobStale';
import { JOB_STATUSES, type CvMeta, type Job } from '../../types';

// Close to the real clock on purpose: observabilityStore's insertCall prunes rows older
// than its retention window relative to the *real* now, so a far-past NOW would see
// every seeded AI call deleted on insert.
const NOW = Date.now();

let dataDir: string;
let dbs: { close: () => void }[] = [];

afterEach(() => {
  dbs.forEach((db) => db.close());
  dbs = [];
  if (dataDir) fs.rmSync(dataDir, { recursive: true, force: true });
});

// Seeds the demo dataset into a temp dir and mounts the real routers on it, so the
// assertions below check what the app will actually read back, not just the builder.
async function seededApp() {
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sur-mesure-demo-test-'));
  const candidatesDb = openCandidatesDb(path.join(dataDir, 'scraper-candidates.sqlite'));
  const observabilityDb = openObservabilityDb(path.join(dataDir, 'observability.sqlite'));
  dbs.push(candidatesDb, observabilityDb);
  const seeded = await seedData({ dataDir, candidatesDb, observabilityDb }, buildDemoData(NOW));

  const cvsDir = path.join(dataDir, 'cvs');
  const jobsDir = path.join(dataDir, 'jobs');
  const preferencesFilePath = path.join(dataDir, 'preferences.json');
  const app = express();
  app.use(express.json());
  app.use('/api/cvs', createCvsRouter({ cvsDir, jobsDir }));
  app.use('/api/jobs', createJobsRouter({ jobsDir, cvsDir }));
  app.use('/api/scraper', createScraperRouter({ candidatesDb, jobsDir, preferencesFilePath }));
  app.use('/api/observability', createObservabilityRouter({ observabilityDb }));
  app.use('/api/preferences', createPreferencesRouter({ preferencesFilePath, cvsDir }));
  return { app, seeded };
}

describe('demo dataset', () => {
  it('is deterministic for a given `now`', () => {
    expect(buildDemoData(NOW)).toEqual(buildDemoData(NOW));
  });

  it('loads through the real routes, with every record readable', async () => {
    const { app, seeded } = await seededApp();

    const cvs = (await request(app).get('/api/cvs')).body as CvMeta[];
    const jobs = (await request(app).get('/api/jobs')).body as Job[];
    const candidates = (await request(app).get('/api/scraper/candidates')).body;
    const calls = (await request(app).get('/api/observability/calls')).body;
    const prefs = (await request(app).get('/api/preferences')).body;

    expect(cvs).toHaveLength(seeded.cvs);
    expect(jobs).toHaveLength(seeded.jobs);
    expect(candidates).toHaveLength(seeded.scrapedJobs);
    expect(calls).toHaveLength(seeded.aiCalls);
    expect(cvs.map((c) => c.id)).toContain(prefs.cvId);
  });

  it('fills every pipeline column so the kanban never shows an empty stage', async () => {
    const { app } = await seededApp();
    const jobs = (await request(app).get('/api/jobs')).body as Job[];
    for (const status of JOB_STATUSES) {
      expect(jobs.some((j) => j.status === status), `no demo job in "${status}"`).toBe(true);
    }
  });

  it('never ships a stale ATS score (CV hash and prompt version both match)', async () => {
    const { app } = await seededApp();
    const cvs = (await request(app).get('/api/cvs')).body as CvMeta[];
    const jobs = (await request(app).get('/api/jobs')).body as Job[];
    const scored = jobs.filter((j) => j.ats);
    expect(scored.length).toBeGreaterThan(3);
    for (const job of scored) {
      expect(isJobStale(job, cvs.find((c) => c.id === job.cvId)), `${job.company} is stale`).toBe(false);
    }
  });

  it('links imported candidates to existing jobs', () => {
    const data = buildDemoData(NOW);
    const jobIds = new Set(data.jobs.map((j) => j.id));
    for (const c of data.scrapedJobs.filter((c) => c.status === 'imported')) {
      expect(jobIds.has(c.importedJobId ?? '')).toBe(true);
    }
  });

  it('keeps status-change events chronological and consistent with the job status', () => {
    for (const job of buildDemoData(NOW).jobs as Job[]) {
      const changes = job.events.filter((e) => e.type === 'status_change');
      const times = changes.map((e) => Date.parse(e.at));
      expect(times).toEqual([...times].sort((a, b) => a - b));
      if (changes.length) expect(changes.at(-1)!.to).toBe(job.status);
      expect(times.every((t) => t <= NOW)).toBe(true);
    }
  });

  it('only uses example.com URLs (no real employer is ever linked)', () => {
    const data = buildDemoData(NOW);
    const urls = [...data.jobs.map((j) => j.url), ...data.scrapedJobs.map((c) => c.url), ...data.companies.map((c) => c.website)];
    expect(urls.every((u) => u?.startsWith('https://example.com/'))).toBe(true);
  });
});
