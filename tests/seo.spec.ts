import { test, expect } from '@playwright/test';
import { clients } from '../src/data/site';

const origin = 'https://www.primeaxisbiz.com';
const guides = { dpr: '/dpr-preparation-kochi', loans: '/msme-loan-proposals-kerala' };
const publicPages = ['/', '/consulting', ...Object.values(guides), '/webinar', '/academy', '/about', '/contact', '/privacy', '/terms', '/refund'];
const draftPages = ['/credits'];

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
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', origin + path);
    const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
      scripts.map((script) => JSON.parse(script.textContent!)),
    );
    const company = { '@id': origin + '/#organization' };
    expect(schemas.filter((s) => s['@type'] === 'Organization')).toEqual([
      expect.objectContaining({ ...company, name: 'Prime Axis Solutions', url: origin + '/' }),
    ]);
    if (path === '/') {
      expect(title).toBe('Prime Axis Solutions | Business Consultants in Kochi, Kerala');
      expect(schemas).toContainEqual(expect.objectContaining({
        '@type': 'WebSite', name: 'Prime Axis Solutions', url: origin + '/', publisher: company,
      }));
      if (clients.draft) await expect(page.locator('[data-cc-panels]')).toHaveAttribute('data-nosnippet');
    }
    if (Object.values(guides).includes(path)) {
      expect(schemas).toContainEqual(expect.objectContaining({ '@type': 'Service', url: origin + path, provider: company }));
      expect(schemas.find((s) => s['@type'] === 'BreadcrumbList')?.itemListElement).toEqual(
        ['/', '/consulting', path].map((href, i) => expect.objectContaining({ position: i + 1, item: origin + href })),
      );
    }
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

test('service guides are discoverable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const path of ['/', '/consulting']) {
      await page.goto(path);
      for (const guide of Object.values(guides)) {
        await expect(page.locator(`main a[href="${guide}"]`).first()).toBeAttached();
      }
    }
    for (const path of Object.values(guides)) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('#checklist')).toBeVisible();
    }
  } finally {
    await context.close();
  }
});

for (const [service, guide] of Object.entries(guides)) {
  test(`${service} guide links to the right service without creating duplicate canonicals`, async ({ page }) => {
    await page.goto(guide);
    const checkbox = page.getByRole('checkbox').first();
    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await page.locator(`main a[href="/consulting?service=${service}#enquiry"]`).first().click();
    await expect(page.locator('#consult-form select[name="service"]')).toHaveValue(service);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', origin + '/consulting');
  });
}
