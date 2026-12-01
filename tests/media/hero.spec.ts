// README hero recording — run with `npm run media` (see playwright.media.config.ts).
// Records a ~20s tour of the app to docs/media/hero.webm; scripts/video-to-gif.sh then
// turns it into hero.gif (README) and hero.mp4.

import { test, expect, type Locator, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { DEMO_IDS } from '../../demo/demoData.js';
import { dragCardToColumn } from '../helpers/jobs';

const OUT = path.resolve('docs/media');
fs.mkdirSync(OUT, { recursive: true });

async function settle(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(400);
}

// ─── Hero recording ──────────────────────────────────────────────────────────

// Playwright's video doesn't draw the mouse pointer; without one the GIF is hard to
// follow. This injects a fake cursor that tracks real mouse events.
const CURSOR_SCRIPT = `
  window.addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.style.cssText = 'position:fixed;top:0;left:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;' +
      'background:rgba(79,70,229,.35);border:2px solid rgba(79,70,229,.9);pointer-events:none;z-index:2147483647;' +
      'transition:transform .12s ease;transform:translate(-100px,-100px)';
    document.body.appendChild(c);
    let x = -100, y = -100;
    window.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; c.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }, true);
    window.addEventListener('mousedown', () => { c.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(.7)'; }, true);
    window.addEventListener('mouseup', () => { c.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }, true);
  });
`;

async function glideTo(page: Page, target: Locator) {
  const box = await target.boundingBox();
  if (!box) throw new Error('glideTo: target not visible');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 25 });
}

async function glideClick(page: Page, target: Locator) {
  await glideTo(page, target);
  await page.waitForTimeout(250);
  await target.click();
}

test.use({ deviceScaleFactor: 1, video: { mode: 'on', size: { width: 1440, height: 900 } } });

test('hero recording', async ({ page }) => {
  await page.addInitScript(CURSOR_SCRIPT);

  // 1. Discovery: a ranked, scored list of postings.
  await page.goto('/job-search');
  const firstRow = page.locator('[data-testid^="scraped-job-row-"]').first();
  await expect(firstRow).toBeVisible();
  await settle(page);
  await page.mouse.move(700, 450);
  await glideTo(page, firstRow);
  await page.waitForTimeout(1800);

  // 2. Jobs pipeline, kanban view: move a card forward.
  await glideClick(page, page.getByRole('link', { name: 'Jobs' }));
  await glideClick(page, page.getByTestId('view-kanban-button'));
  const card = page.locator('[data-testid^="job-card-"]', { hasText: 'Brightpath' });
  await expect(card).toBeVisible();
  await page.waitForTimeout(800);
  await glideTo(page, card);
  await page.mouse.down();
  await glideTo(page, page.getByTestId('kanban-column-screening'));
  await dragCardToColumn(page, card, page.getByTestId('kanban-column-screening'));
  await page.mouse.up();
  await expect(page.getByTestId('kanban-column-screening')).toContainText('Brightpath');
  await page.waitForTimeout(1200);

  // 3. Job detail: the ATS report, keywords and concrete rewrites.
  await glideClick(page, page.locator('[data-testid^="job-card-"]', { hasText: 'Northwind' }));
  await expect(page.getByTestId('ats-report')).toBeVisible();
  await page.waitForTimeout(1500);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(1500);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(1500);

  // 4. Insights dashboard.
  await glideClick(page, page.getByRole('link', { name: 'Insights' }));
  await expect(page.getByTestId('insights-section-pipeline')).toBeVisible();
  await page.waitForTimeout(1500);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(1500);

  // 5. CV builder with live preview.
  await page.goto(`/cvs/${DEMO_IDS.CV_ID}`);
  await settle(page);
  await page.waitForTimeout(2000);

  const video = page.video();
  await page.close();
  await video?.saveAs(path.join(OUT, 'hero.webm'));
});
