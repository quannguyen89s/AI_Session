import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { signUp } from './sign-up';

for (const viewport of [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone 375px', width: 375, height: 667 },
]) {
  test(`board has no WCAG A/AA violations (${viewport.name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const auth = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(auth.violations.map((v) => v.id)).toEqual([]);
    await signUp(page);
    if (viewport.width < 672) {
      await expect(page.getByRole('heading', { name: 'Tasks', exact: true })).toBeInViewport();
      await expect(page.getByLabel('Title *')).toBeHidden();
      const composer = page.getByRole('button', { name: 'New task', exact: true });
      await composer.click();
      await expect(page.getByRole('button', { name: 'Hide task form' })).toHaveAttribute('aria-expanded', 'true');
    }
    const title = `Accessibility check ${viewport.name} ${Date.now()}`;
    await page.getByLabel('Title *').fill(title);
    await page.getByLabel('Due date').fill('2000-01-01');
    await page.getByRole('button', { name: 'Add task' }).click();
    const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
    await expect(card.getByText('Overdue')).toBeVisible();
    await card.getByRole('button', { name: 'Comments', exact: true }).click();
    await expect(card.getByLabel('New comment')).toBeEnabled();

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
    page.once('dialog', (dialog) => dialog.accept());
    await card.getByRole('button', { name: `Delete ${title}` }).click();
    await expect(card).toHaveCount(0);
  });
}

test('page does not scroll horizontally at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await signUp(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
