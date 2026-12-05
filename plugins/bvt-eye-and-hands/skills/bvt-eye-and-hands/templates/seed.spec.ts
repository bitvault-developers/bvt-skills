// Seed test: the smallest proof that the app is alive. Copy it to start new tests.
import { test, expect } from './support/fixtures';

test('home page loads and fits the screen', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status(), 'home page status').toBeLessThan(400);

  await expect(page).toHaveTitle(/.+/);
  await expect(page.locator('body')).toBeVisible();

  // No sideways scroll at this screen size.
  const width = page.viewportSize()?.width ?? 0;
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth, 'page is wider than the screen').toBeLessThanOrEqual(width + 1);
});
