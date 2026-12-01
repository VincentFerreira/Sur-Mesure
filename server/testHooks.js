import fsp from 'fs/promises';
import path from 'path';
import { seedData } from './seed.js';

// Test-only endpoints for Playwright/integration setup. Never registered
// outside test runs, so they can't be hit in a real deployment.
export function testHooksEnabled() {
    return process.env.NODE_ENV === 'test' || process.env.YARB_TEST_HOOKS === '1';
}

// Note: /api/__test__/reset below still wipes `dataDir` recursively, which would
// delete the scraper-candidates/observability .sqlite files out from under a *live*
// server's already-open `candidatesDb`/`observabilityDb` handles. Not fixed here:
// `reset` is never called against a real running server in this codebase
// (grep-verified) — only inside __tests__/server/testHooks.test.ts's own short-lived,
// throwaway app, which opens a fresh db per test and never asserts anything about
// scraper-candidates/ai_calls across a reset.
export function registerTestHooks(app, { dataDir, candidatesDb, observabilityDb }) {
    if (!testHooksEnabled()) return;

    app.post('/api/__test__/reset', async (_req, res) => {
        await fsp.rm(dataDir, { recursive: true, force: true });
        await fsp.mkdir(path.join(dataDir, 'cvs'), { recursive: true });
        res.json({ success: true });
    });

    app.post('/api/__test__/seed', async (req, res) => {
        const { cvs = [], scrapedJobs = [], jobs = [] } = req.body ?? {};
        // See server/seed.js for why jobs are written straight to disk.
        const seeded = await seedData({ dataDir, candidatesDb }, { cvs, scrapedJobs, jobs });
        res.json({ success: true, seeded: { cvs: seeded.cvs, scrapedJobs: seeded.scrapedJobs, jobs: seeded.jobs } });
    });
}
