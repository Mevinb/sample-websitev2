import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const mapRequest = 'https://www.google.com/maps?**';

test('interactive map waits for consent and describes an opened frame accurately', async ({ page }) => {
  let requests = 0;
  await page.route(mapRequest, async (route) => {
    requests += 1;
    await route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Map test</title><p>Test map</p>' });
  });
  await page.goto('/contact', { waitUntil: 'networkidle' });
  const map = page.locator('[data-map]');
  await expect(map.locator('iframe')).toHaveCount(0);
  expect(requests).toBe(0);
  await expect(page.getByRole('link', { name: /Open in Google Maps/ })).toBeVisible();

  await map.locator('[data-map-load]').click();
  await expect(map).toHaveAttribute('data-map-loaded', 'true');
  await expect(map.locator('[data-map-placeholder]')).toBeHidden();
  await expect(map.locator('[data-map-status]')).toHaveText('Map opened. If it does not display, use Open in Google Maps.');
  await expect(map.locator('[data-map-load]')).not.toHaveAttribute('aria-busy', 'true');
  expect(requests).toBe(1);
});

test('stalled map keeps its placeholder and can retry without claiming it loaded', async ({ page }) => {
  let requests = 0;
  await page.route(mapRequest, async (route) => {
    requests += 1;
    // Deliberately withhold the first response. Neither attempt contacts Google.
    if (requests === 1) return;
    await route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Map retry</title><p>Test map</p>' });
  });
  await page.goto('/contact', { waitUntil: 'networkidle' });
  const map = page.locator('[data-map]');
  const button = map.locator('[data-map-load]');
  await button.click();
  await expect(button).toBeDisabled();
  await expect(button).toHaveAttribute('aria-busy', 'true');
  await expect(button).toHaveText(/Try loading map again/, { timeout: 10_000 });
  await expect(button).toBeEnabled();
  await expect(button).not.toHaveAttribute('aria-busy', 'true');
  await expect(map.locator('iframe')).toHaveCount(0);
  await expect(map).not.toHaveAttribute('data-map-loaded', 'true');
  await expect(map.locator('[data-map-placeholder]')).toBeVisible();
  await expect(map.locator('[data-map-feedback]')).toBeVisible();
  await expect(map.locator('[data-map-status]')).toContainText('The map could not be loaded.');
  await expect(page.getByRole('link', { name: /Open in Google Maps/ })).toBeVisible();

  await button.click();
  await expect(map).toHaveAttribute('data-map-loaded', 'true');
  await expect(map.locator('[data-map-placeholder]')).toBeHidden();
  expect(requests).toBe(2);
});
