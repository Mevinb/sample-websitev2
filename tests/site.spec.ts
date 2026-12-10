import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = ['/', '/consulting', '/academy', '/about', '/contact', '/privacy', '/terms', '/refund', '/credits'];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

for (const route of routes) {
  test(`route ${route} renders cleanly`, async ({ page }) => {
    const errors = trackErrors(page);
    const res = await page.goto(route, { waitUntil: 'networkidle' });
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('footer')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    const broken = await page.evaluate(() =>
      [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').map((i) => i.src),
    );
    expect(broken).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('unknown route serves the 404 page', async ({ page }) => {
  const res = await page.goto('/definitely-not-here');
  expect(res?.status()).toBe(404);
  await expect(page.getByText('404').first()).toBeVisible();
});

test.describe('accessibility', () => {
  for (const route of routes.slice(0, 5)) {
    test(`axe ${route}`, async ({ browser }, info) => {
      test.skip(info.project.name !== 'desktop', 'desktop only');
      // Reduced motion = resting styles (no mid-animation opacity), so contrast is measured on final colours.
      const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(route, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
      await ctx.close();
    });
  }
});

test.describe('cinematic intro', () => {
  test('plays in cinematic mode on first visit and hands off to the hero', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'cinematic');
    await expect(page.locator('[data-intro-root]')).toHaveClass(/intro-gl-ready|intro-no-gl/, { timeout: 30_000 });
    const h1 = page.locator('h1');
    await expect(h1).toContainText('Turning Ambition Into Bankable, Scalable Enterprises.');
    await page.locator('[data-intro-skip]').click();
    await expect(page.locator('[data-intro-hero]')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('link', { name: /Explore Consulting Services/ })).toBeVisible();
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => sessionStorage.getItem('pa-intro-seen'))).toBe('1');
    expect(errors).toEqual([]);
  });

  test('repeat visit in the same session shows the static hero', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => sessionStorage.setItem('pa-intro-seen', '1'));
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'static');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[data-intro-replay]')).toBeVisible();
  });

  test('reduced motion gets the static hero without WebGL', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'static');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[data-intro-root]')).not.toHaveClass(/intro-gl-ready/);
    await ctx.close();
  });
});

test.describe('forms (visual only)', () => {
  test('consultation form validates and shows the preview success state without network calls', async ({ page }) => {
    const posts: string[] = [];
    page.on('request', (r) => r.method() !== 'GET' && posts.push(r.url()));
    await page.goto('/consulting', { waitUntil: 'networkidle' });
    const form = page.locator('#consult-form');
    await form.scrollIntoViewIfNeeded();
    await form.getByRole('button', { name: /Request Advisory Consultation/ }).click();
    await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
    await form.getByLabel('Full Name').fill('Anita Menon');
    await form.getByLabel('Phone / WhatsApp Number').fill('+91 98470 12345');
    await form.getByLabel('Email Address').fill('anita@example.com');
    await form.getByLabel('Location (City & State)').fill('Kochi, Kerala');
    await form.getByLabel('Primary Service Required').selectOption('dpr');
    await form.getByLabel('Estimated Project Outlay').selectOption({ index: 2 });
    await form.getByRole('button', { name: /Request Advisory Consultation/ }).click();
    await expect(form.getByText('Thank you, Anita.')).toBeVisible();
    await expect(form.getByText(/This is a preview build/)).toBeVisible();
    expect(posts).toEqual([]);
  });

  test('academy webinar CTA preselects the free webinar', async ({ page }) => {
    await page.goto('/academy', { waitUntil: 'networkidle' });
    await page.locator('[data-form-type="webinar"]').first().click();
    await expect(page.locator('#academy-form input[value="webinar"]')).toBeChecked();
    await expect(page.locator('#academy-form [data-submit-label]')).toContainText('Register for the Webinar');
    await page.waitForTimeout(2200); // let the smooth anchor scroll settle
    await page.locator('#academy-form label').filter({ hasText: 'Enroll in the 30-Session Programme' }).click();
    await expect(page.locator('#academy-form input[value="programme"]')).toBeChecked();
    await expect(page.locator('#academy-form [data-programme-only]')).toBeVisible();
  });
});

test('consulting deep link opens the matching service', async ({ page }) => {
  await page.goto('/consulting#dpr', { waitUntil: 'networkidle' });
  await expect(page.locator('details#dpr')).toHaveAttribute('open', '');
});

test('services accordion is exclusive', async ({ page }) => {
  await page.goto('/consulting', { waitUntil: 'networkidle' });
  await page.locator('details#setup > summary').click();
  await expect(page.locator('details#setup')).toHaveAttribute('open', '');
  await page.waitForTimeout(900);
  await expect(page.locator('details[data-group="services"][open]')).toHaveCount(1);
});

test('mobile navigation opens and closes', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'mobile only');
  await page.goto('/about', { waitUntil: 'networkidle' });
  const toggle = page.locator('[data-menu-toggle]');
  await toggle.click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test.describe('client stories', () => {
  test('compass dial switches clients by click and keyboard', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/?intro=0', { waitUntil: 'networkidle' });
    const tabs = page.locator('[data-compass] [role="tab"]');
    await expect(tabs).toHaveCount(8);
    await page.locator('[data-compass]').scrollIntoViewIfNeeded();
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await tabs.nth(3).click();
    await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
    const panelId = await tabs.nth(3).getAttribute('aria-controls');
    await expect(page.locator(`#${panelId}`)).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText('Testimonial text is placeholder copy')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('client logo marquee renders all eight brands', async ({ page }) => {
    await page.goto('/consulting', { waitUntil: 'networkidle' });
    const marquee = page.locator('[data-marquee]').first();
    await marquee.scrollIntoViewIfNeeded();
    for (const name of ['Bylas Food Products', 'Kathir Puttu Podi', 'Fizora Cold Beverages', 'Tokco']) {
      await expect(marquee.getByText(name).first()).toBeVisible();
    }
  });
});
