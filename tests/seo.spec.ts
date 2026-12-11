import { test, expect } from '@playwright/test';

const origin = 'https://www.primeaxisbiz.com';
const publicPages = ['/', '/consulting', '/webinar', '/academy', '/about', '/contact'];
const draftPages = ['/privacy', '/terms', '/refund', '/credits'];

test('public pages are indexable with distinct canonical metadata', async ({ page }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const path of publicPages) {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('meta[name="robots"][content*="noindex"]'), path).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute('href', `${origin}${path === '/' ? '/' : path}`);
    await expect(page.locator('h1'), path).toHaveCount(1);

    const title = await page.title();
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(title.length, path).toBeGreaterThan(15);
    expect(description?.length ?? 0, path).toBeGreaterThan(50);
    expect(titles.has(title), `duplicate title on ${path}`).toBe(false);
    expect(descriptions.has(description!), `duplicate description on ${path}`).toBe(false);
    titles.add(title);
    descriptions.add(description!);
  }
});

test('draft and error pages remain out of search', async ({ page }) => {
  for (const path of draftPages) {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute('content', /noindex/);
  }
  const response = await page.goto('/not-a-real-page', { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('robots and sitemap publish exactly the indexable pages', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain(`Sitemap: ${origin}/sitemap.xml`);
  expect(robotsText).not.toMatch(/^Disallow:\s*\/$/m);

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  expect(new Set(urls)).toEqual(new Set(publicPages.map((path) => `${origin}${path}`)));
  expect(urls).toHaveLength(publicPages.length);
});
