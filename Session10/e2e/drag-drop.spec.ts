import { expect, test } from '@playwright/test';
import { signUp } from './sign-up';

test('drag a task card from To do to Doing', async ({ page }) => {
  const title = `Drag task ${Date.now()}`;
  await signUp(page);

  await page.getByLabel('Title *').fill(title);
  await page.getByRole('button', { name: 'Add task' }).click();

  const todo = page.getByRole('region', { name: /To do/ });
  const doing = page.getByRole('region', { name: /Doing/ });
  const card = todo.getByRole('listitem').filter({ hasText: title });
  await expect(card).toBeVisible();

  await card.dragTo(doing);
  await expect(doing.getByRole('heading', { name: title })).toBeVisible();
  await expect(todo.getByRole('heading', { name: title })).toHaveCount(0);

  // The move is persisted on the server.
  await page.reload();
  await expect(doing.getByRole('heading', { name: title })).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: `Delete ${title}` }).click();
  await expect(page.getByRole('heading', { name: title })).toHaveCount(0);
});
