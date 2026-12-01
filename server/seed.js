import fsp from 'fs/promises';
import path from 'path';
import { writeJsonAtomic } from './store.js';
import { upsertCandidateRaw } from './scraperCandidatesStore.js';
import { insertCall } from './observabilityStore.js';

/**
 * Writes records straight into a data dir, bypassing the HTTP routes. Shared by the
 * test-only `/api/__test__/seed` hook (server/testHooks.js) and the `npm run demo`
 * seeder (scripts/demo.js), so both put records on disk in exactly the shape the
 * routes later read back.
 *
 * Jobs are written directly rather than through PATCH /api/jobs/:id on purpose: that
 * route auto-appends status_change events at `now`, and both callers need `events`
 * at deliberately spaced timestamps (Insights' pipeline-funnel durations, see
 * lib/insightsFunnel.ts).
 *
 * @param {{ dataDir: string, candidatesDb?: import('node:sqlite').DatabaseSync, observabilityDb?: import('node:sqlite').DatabaseSync }} target
 * @param {{ cvs?: object[], jobs?: object[], companies?: object[], scrapedJobs?: object[], aiCalls?: object[], preferences?: object }} payload
 */
export async function seedData({ dataDir, candidatesDb, observabilityDb }, payload = {}) {
    const { cvs = [], jobs = [], companies = [], scrapedJobs = [], aiCalls = [], preferences } = payload;

    await fsp.mkdir(path.join(dataDir, 'cvs'), { recursive: true });
    for (const cv of cvs) {
        await writeJsonAtomic(path.join(dataDir, 'cvs', `${cv.id}.json`), cv);
    }
    if (jobs.length > 0) {
        await fsp.mkdir(path.join(dataDir, 'jobs'), { recursive: true });
        for (const job of jobs) {
            await writeJsonAtomic(path.join(dataDir, 'jobs', `${job.id}.json`), job);
        }
    }
    if (companies.length > 0) {
        await fsp.mkdir(path.join(dataDir, 'companies'), { recursive: true });
        for (const company of companies) {
            await writeJsonAtomic(path.join(dataDir, 'companies', `${company.id}.json`), company);
        }
    }
    if (preferences) {
        await writeJsonAtomic(path.join(dataDir, 'preferences.json'), preferences);
    }
    if (scrapedJobs.length > 0) {
        if (!candidatesDb) throw new Error('seedData: scrapedJobs given without a candidatesDb');
        for (const candidate of scrapedJobs) upsertCandidateRaw(candidatesDb, candidate);
    }
    if (aiCalls.length > 0) {
        if (!observabilityDb) throw new Error('seedData: aiCalls given without an observabilityDb');
        for (const call of aiCalls) insertCall(observabilityDb, call);
    }

    return {
        cvs: cvs.length,
        jobs: jobs.length,
        companies: companies.length,
        scrapedJobs: scrapedJobs.length,
        aiCalls: aiCalls.length,
        preferences: preferences ? 1 : 0,
    };
}
