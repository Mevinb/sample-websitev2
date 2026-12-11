import { test, expect } from '@playwright/test';

test('unrecognised enquiry URL values do not break validation or the Gmail draft', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => { window.open = () => null; });
  await page.goto(`/consulting?${new URLSearchParams({ service: '"]', type: '\"' })}`, { waitUntil: 'networkidle' });
  const root = page.locator('#consult-form');
  await expect(root.locator('form')).not.toHaveAttribute('inert');
  await expect(root.getByLabel('Primary Service Required')).toHaveValue('');
  await root.getByRole('button', { name: 'Request Advisory Consultation' }).click();
  await expect(root.getByLabel('Full Name')).toHaveAttribute('aria-invalid', 'true');
  await root.getByLabel('Full Name').fill('Anita Menon');
  await root.getByLabel('Phone / WhatsApp Number').fill('9847012345');
  await root.getByLabel('Email Address').fill('anita@example.com');
  await root.getByLabel('Location (City & State)').fill('Kochi');
  await root.getByLabel('Primary Service Required').selectOption('dpr');
  await root.getByLabel('Estimated Project Outlay').selectOption({ index: 1 });
  await root.getByRole('button', { name: 'Request Advisory Consultation' }).click();
  await expect(root.locator('[data-enquiry-success]')).toBeVisible();
  const draft = new URL((await root.locator('[data-gmail-compose]').getAttribute('href'))!);
  expect(draft.searchParams.get('to')).toBe('primeaxissolutions4@gmail.com');
  expect(draft.searchParams.get('body')).toContain('Detailed Project Report & Market Study');
  expect(errors).toEqual([]);
});

test('valid programme and service deep links still preselect their options', async ({ page }) => {
  await page.goto('/consulting?service=dpr', { waitUntil: 'networkidle' });
  await expect(page.locator('#consult-form').getByLabel('Primary Service Required')).toHaveValue('dpr');
  await page.goto('/academy?type=programme', { waitUntil: 'networkidle' });
  await expect(page.locator('#academy-form input[value="programme"]')).toBeChecked();
  await expect(page.locator('#academy-form [data-programme-only]')).toBeVisible();
});

test('a damaged fragment does not prevent consulting service navigation', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/consulting#%E0%A4%A', { waitUntil: 'networkidle' });
  await page.evaluate(() => { location.hash = 'dpr'; });
  await expect(page.locator('details#dpr')).toHaveAttribute('open', '');
  expect(errors).toEqual([]);
});

test('forms offer email instead of native submission when JavaScript is unavailable', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    for (const route of ['/consulting', '/contact', '/academy', '/webinar']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const root = page.locator('[data-enquiry]');
      await expect(root.locator('form')).toHaveAttribute('inert', '');
      await expect(root.locator('button[type="submit"]')).toBeDisabled();
      await expect(root.locator('[data-form-fallback] a')).toHaveAttribute('href', 'mailto:primeaxissolutions4@gmail.com');
      await expect(root.locator('[data-form-fallback] a')).toBeVisible();
    }
  } finally {
    await context.close();
  }
});
