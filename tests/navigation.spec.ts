import { expect, test } from '@playwright/test';

test.describe('mobile navigation accessibility', () => {
  test.use({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });

  test.beforeEach(async ({ page }) => {
    await page.goto('/about', { waitUntil: 'networkidle' });
  });

  test('keeps keyboard focus in the menu and restores the page on Escape', async ({ page }) => {
    const toggle = page.locator('[data-menu-toggle]');
    const header = page.locator('[data-nav]');
    const menu = page.locator('#mobile-menu');
    const logo = page.getByRole('navigation', { name: 'Primary' }).locator(':scope > a');
    const lastLink = menu.locator('a').last();

    await toggle.click();
    await expect(header).toHaveAttribute('role', 'dialog');
    await expect(menu.locator('a').first()).toBeFocused();
    await expect(page.locator('main')).toHaveJSProperty('inert', true);

    await lastLink.focus();
    await page.keyboard.press('Tab');
    await expect(logo).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(lastLink).toBeFocused();

    // Even a programmatic focus attempt must not reach the covered page.
    await page.locator('main a').first().evaluate((link: HTMLElement) => link.focus());
    await expect(lastLink).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toHaveJSProperty('inert', true);
    await expect(page.locator('main')).toHaveJSProperty('inert', false);
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
    await expect(menu).toBeHidden();
  });

  test('can reach the contact details on a short screen and reopen at the first link', async ({ page }) => {
    const toggle = page.locator('[data-menu-toggle]');
    const menu = page.locator('#mobile-menu');
    await toggle.click();
    const email = menu.getByRole('link', { name: 'Info@primeaxisbiz.com' });
    await email.focus();
    await expect(email).toBeInViewport();
    expect(await menu.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await toggle.click();
    await expect(menu.locator('a').first()).toBeFocused();
    await expect(menu.locator('a').first()).toBeInViewport();
    expect(await menu.evaluate((element) => element.scrollTop)).toBe(0);
  });

  test('resizing to desktop closes the menu and leaves the page usable', async ({ page }) => {
    const toggle = page.locator('[data-menu-toggle]');
    await toggle.click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#mobile-menu')).toBeHidden();
    await expect(page.locator('main')).toHaveJSProperty('inert', false);
    await expect(page.getByRole('navigation', { name: 'Primary' }).locator('a[aria-current="page"]')).toBeFocused();
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
    await page.setViewportSize({ width: 320, height: 568 });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-menu a').first()).toBeFocused();
  });
});

test('exactly one main navigation link identifies each active page', async ({ page }, info) => {
  // Use the site's canonical links. Vercel handles slash redirects; Astro preview rejects them.
  for (const path of ['/', '/consulting', '/webinar', '/academy', '/about', '/contact']) {
    await page.goto(`${path}?intro=0`, { waitUntil: 'networkidle' });
    const navigation = info.project.name === 'mobile'
      ? page.locator('#mobile-menu > div > ul')
      : page.getByRole('navigation', { name: 'Primary' }).locator('ul');
    const activeLink = navigation.locator('a[aria-current="page"]');
    await expect(activeLink).toHaveCount(1);
    await expect(activeLink).toHaveAttribute('href', path.replace(/\/$/, '') || '/');
  }
});

test('service guides identify the consulting section and keep breadcrumb navigation', async ({ page }, info) => {
  for (const path of ['/dpr-preparation-kochi', '/msme-loan-proposals-kerala']) {
    await page.goto(path);
    const menu = info.project.name === 'mobile' ? page.locator('#mobile-menu') : page.getByRole('navigation', { name: 'Primary' });
    await expect(menu.locator('a[aria-current="location"]')).toHaveAttribute('href', '/consulting');
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).locator('[aria-current="page"]')).toHaveCount(1);
  }
});
