import { expect, test } from '@playwright/test';

test('create a task, move it across the board, then delete it', async ({ page }) => {
  const title = `E2E task ${Date.now()}`;
  await page.goto('/');

  await page.getByLabel('Title *').fill(title);
  await page.getByLabel('Assignee', { exact: true }).fill('Lan');
  await page.getByRole('button', { name: 'Add task' }).click();

  const todo = page.getByRole('region', { name: /To do/ });
  await expect(todo.getByRole('heading', { name: title })).toBeVisible();

  // Scope to this test's own card: the E2E database keeps tasks from earlier runs.
  await todo.getByRole('listitem').filter({ hasText: title }).getByRole('button', { name: 'Doing →' }).click();
  const doing = page.getByRole('region', { name: /Doing/ });
  await expect(doing.getByRole('heading', { name: title })).toBeVisible();

  await page.reload();
  await expect(doing.getByRole('heading', { name: title })).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: `Delete ${title}` }).click();
  await expect(page.getByRole('heading', { name: title })).toHaveCount(0);
});
