import { randomUUID } from 'node:crypto';
import { expect, type Page } from '@playwright/test';

export async function signUp(page: Page) {
  await page.goto('/');
  const username = `demo-${randomUUID().slice(0, 12)}`;
  await page.getByRole('button', { name: 'Create an account', exact: true }).click();
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password', { exact: true }).fill('local demo passphrase');
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  return username;
}
