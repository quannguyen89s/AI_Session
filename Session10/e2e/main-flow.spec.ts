import { expect, test } from '@playwright/test';
import { signUp } from './sign-up';

test('create a task, move it across the board, then delete it', async ({ page }) => {
  const title = `E2E task ${Date.now()}`;
  await signUp(page);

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

test('previews a GitHub issue, saves a task and manages a comment', async ({ page }) => {
  const title = `Imported issue ${Date.now()}`;
  await page.route('**/api/integrations/github/issue', async (route) => {
    expect(route.request().postDataJSON()).toEqual({ url: 'https://github.com/octo/board/issues/42' });
    await route.fulfill({ json: { title, description: 'Details imported from GitHub' } });
  });
  await signUp(page);
  await page.getByText('Import from GitHub', { exact: true }).click();
  await page.getByLabel('Public GitHub issue URL').fill('https://github.com/octo/board/issues/42');
  await page.getByRole('button', { name: 'Fill title and description' }).click();
  await expect(page.getByLabel('Title *')).toHaveValue(title);
  await expect(page.getByLabel('Description')).toHaveValue('Details imported from GitHub');
  await expect(page.getByRole('heading', { name: title })).toHaveCount(0);
  await page.getByRole('button', { name: 'Add task' }).click();

  const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
  await card.getByRole('button', { name: 'Comments', exact: true }).click();
  await card.getByLabel('New comment').fill('Ready to review');
  await card.getByRole('button', { name: 'Post comment' }).click();
  await expect(card.getByText('Ready to review')).toBeVisible();
  await card.getByRole('button', { name: 'Edit comment' }).click();
  await card.getByLabel('Edit comment text').fill('Reviewed');
  await card.getByRole('button', { name: 'Save comment' }).click();
  await expect(card.getByText('Reviewed', { exact: true })).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await card.getByRole('button', { name: 'Delete comment' }).click();
  await expect(card.getByText('No comments yet.')).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await card.getByRole('button', { name: `Delete ${title}` }).click();
  await expect(card).toHaveCount(0);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});
