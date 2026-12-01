// README media generator — run with `npm run media`, never part of the test suite
// (see playwright.media.config.ts). Writes to docs/media/:
//   discovery.png, kanban.png, ats-report.png, insights.png, cv-editor.png,
//   observability.png, social-preview.png
// The hero recording lives in hero.spec.ts (runs after this file: alphabetical order,
// one worker — it mutates the dataset, so it must come last).
//
// Assertions here only make sure each page has actually rendered before the shutter
// fires; correctness lives in tests/e2e/.

import { test, expect, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { DEMO_IDS } from '../../demo/demoData.js';

const OUT = path.resolve('docs/media');
fs.mkdirSync(OUT, { recursive: true });

const shot = (page: Page, name: string) => page.screenshot({ path: path.join(OUT, `${name}.png`) });

// Lets lazy data (stores fetching on mount, charts) settle so screenshots never catch
// a spinner.
async function settle(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(400);
}

test.describe('screenshots', () => {
  test('discovery', async ({ page }) => {
    await page.goto('/job-search');
    await expect(page.locator('[data-testid^="scraped-job-row-"]').first()).toBeVisible();
    await settle(page);
    await shot(page, 'discovery');
  });

  test('kanban', async ({ page }) => {
    await page.goto('/jobs');
    await page.getByTestId('view-kanban-button').click();
    await expect(page.getByTestId('kanban-column-interview')).toContainText('Northwind');
    await settle(page);
    // 8 columns don't fit at 1440px: scroll so the story-telling stages (Applied →
    // Offer) are in view, then crop off the empty space under the cards.
    await page.getByTestId('jobs-kanban').evaluate((board: HTMLElement) => {
      const applied = board.querySelector<HTMLElement>('[data-testid="kanban-column-applied"]');
      if (applied) board.scrollLeft = applied.offsetLeft - board.offsetLeft;
    });
    const board = await page.getByTestId('jobs-kanban').boundingBox();
    await page.screenshot({
      path: path.join(OUT, 'kanban.png'),
      clip: { x: 0, y: 0, width: 1440, height: Math.min(900, Math.ceil((board?.y ?? 0) + (board?.height ?? 900) + 32)) },
    });
  });

  test('ats report', async ({ page }) => {
    await page.goto(`/jobs/${DEMO_IDS.firstJobId}`);
    await expect(page.getByTestId('ats-report')).toBeVisible();
    await settle(page);
    // Score + keyword breakdown is the part worth showing; crop to the content column
    // (the page centers a narrow column, leaving wide empty margins at 1440px).
    const report = page.getByTestId('ats-report');
    await report.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    const box = await report.boundingBox();
    if (!box) throw new Error('ats-report not visible');
    await page.screenshot({
      path: path.join(OUT, 'ats-report.png'),
      clip: { x: Math.max(0, box.x - 24), y: 0, width: box.width + 48, height: 900 },
    });
  });

  test('insights', async ({ page }) => {
    await page.goto('/insights');
    await expect(page.getByTestId('insights-section-pipeline')).toBeVisible();
    await settle(page);
    await shot(page, 'insights');
  });

  test('cv editor', async ({ page }) => {
    await page.goto(`/cvs/${DEMO_IDS.CV_ID}`);
    await expect(page.getByText('Alex', { exact: false }).first()).toBeVisible();
    await settle(page);
    await shot(page, 'cv-editor');
  });

  test('observability', async ({ page }) => {
    await page.goto('/observability');
    await expect(page.getByTestId('obs-stat-calls')).toBeVisible();
    await settle(page);
    await shot(page, 'observability');
  });

  // GitHub's social preview (Settings → Social preview): 1280×640, upload by hand.
  test('social preview', async ({ page }) => {
    const kanban = fs.readFileSync(path.join(OUT, 'kanban.png')).toString('base64');
    await page.setViewportSize({ width: 1280, height: 640 });
    await page.setContent(`<!doctype html><html><head><style>
      * { margin: 0; box-sizing: border-box; }
      body { width: 1280px; height: 640px; overflow: hidden; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
             background: linear-gradient(135deg, #eef2ff 0%, #f8fafc 55%, #e0e7ff 100%); display: flex; align-items: center; }
      .copy { width: 520px; padding: 0 56px; }
      .logo { font-size: 56px; }
      h1 { font-size: 64px; color: #1e293b; letter-spacing: -0.02em; margin-top: 8px; }
      p { font-size: 26px; color: #475569; margin-top: 16px; line-height: 1.35; }
      .tags { margin-top: 28px; display: flex; gap: 8px; flex-wrap: wrap; }
      .tags span { font-size: 16px; color: #4338ca; background: #e0e7ff; border-radius: 999px; padding: 6px 14px; }
      img { width: 900px; border-radius: 14px; box-shadow: 0 24px 60px rgba(30, 41, 59, 0.25); border: 1px solid #cbd5e1; }
    </style></head><body>
      <div class="copy">
        <div class="logo">📏</div>
        <h1>Sur-Mesure</h1>
        <p>AI job search. One CV per job — measured, then tailored.</p>
        <div class="tags"><span>Discovery</span><span>ATS scoring</span><span>Kanban</span><span>LaTeX CV</span></div>
      </div>
      <img src="data:image/png;base64,${kanban}">
    </body></html>`);
    await page.screenshot({ path: path.join(OUT, 'social-preview.png') });
  });
});
