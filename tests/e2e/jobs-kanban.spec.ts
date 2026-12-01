import { test, expect } from '@playwright/test';
import { createCv, createJob, dragCardToColumn, unique } from '../helpers/jobs';

test('T6 - kanban drag applied → interview persists on reload', async ({ page }) => {
  const suffix = unique();
  const cvLabel = `Kanban CV ${suffix}`;
  const company = `Kanban Co ${suffix}`;

  await createCv(page, cvLabel);
  await createJob(page, company, 'DevOps Engineer');

  await page.locator('tr', { hasText: company }).click();
  await expect(page.getByTestId('job-detail')).toBeVisible();
  await page.getByTestId('cv-select').selectOption({ label: cvLabel });
  await page.getByTestId('status-select').selectOption('applied');
  await expect(page.getByTestId('status-select')).toHaveValue('applied');

  await page.goto('/jobs');
  await page.getByTestId('view-kanban-button').click();
  await expect(page.getByTestId('jobs-kanban')).toBeVisible();
  await expect(page.getByTestId('kanban-column-applied')).toContainText(company);

  const card = page.locator('[data-testid^="job-card-"]', { hasText: company });
  await dragCardToColumn(page, card, page.getByTestId('kanban-column-interview'));

  await expect(page.getByTestId('kanban-column-interview')).toContainText(company);
  await expect(page.getByTestId('kanban-column-applied')).not.toContainText(company);

  // The view toggle itself is persisted in localStorage, so a reload should stay on kanban.
  await page.reload();
  await expect(page.getByTestId('jobs-kanban')).toBeVisible();
  await expect(page.getByTestId('kanban-column-interview')).toContainText(company);
  await expect(page.getByTestId('kanban-column-applied')).not.toContainText(company);
});
