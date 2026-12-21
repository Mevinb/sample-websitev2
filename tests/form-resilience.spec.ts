import { test, expect } from '@playwright/test';

test('unrecognised enquiry URL values do not break validation or the email draft', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const calls: { url: string; target: string }[] = [];
    const appCalls: { href: string; userGesture: boolean }[] = [];
    Object.defineProperty(window, '__composeCalls', { value: calls });
    Object.defineProperty(window, '__appComposeCalls', { value: appCalls });
    document.addEventListener('click', (event) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('[data-gmail-compose]');
      if (!link) return;
      const href = link.getAttribute('href') ?? '';
      appCalls.push({ href, userGesture: navigator.userActivation.isActive });
      if (href.startsWith('intent:') || href.startsWith('mailto:')) event.preventDefault();
    }, true);
    window.open = (url, target) => {
      calls.push({ url: String(url), target: target ?? '' });
      return null;
    };
  });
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
  const primary = root.locator('[data-gmail-compose]');
  const mailtoHref = await root.locator('[data-mailto-compose]').getAttribute('href');
  const mailtoDraft = new URL(mailtoHref!);
  expect(mailtoDraft.protocol).toBe('mailto:');
  expect(mailtoDraft.pathname).toBe('Info@primeaxisbiz.com');
  expect(mailtoDraft.searchParams.get('body')).toContain('Detailed Project Report & Market Study');
  const primaryHref = await primary.getAttribute('href');
  const calls = await page.evaluate(() => (window as unknown as { __composeCalls: { url: string; target: string }[] }).__composeCalls);
  const appCalls = await page.evaluate(() => (window as unknown as { __appComposeCalls: { href: string; userGesture: boolean }[] }).__appComposeCalls);
  if (info.project.name === 'mobile') {
    expect(calls).toEqual([]);
    expect(appCalls).toEqual([{ href: primaryHref, userGesture: true }]);
    expect(primaryHref).toBe(`intent:${mailtoHref!.slice('mailto:'.length)}#Intent;scheme=mailto;action=android.intent.action.SENDTO;package=com.google.android.gm;end`);
    expect(await primary.getAttribute('target')).toBeNull();
    await expect(root.locator('[data-mailto-compose]')).toBeVisible();
  } else {
    expect(appCalls).toEqual([]);
    expect(calls).toHaveLength(1);
    const gmailDraft = new URL(primaryHref!);
    expect(gmailDraft.origin).toBe('https://mail.google.com');
    expect(gmailDraft.searchParams.get('to')).toBe('Info@primeaxisbiz.com');
    expect(gmailDraft.searchParams.get('body')).toBe(mailtoDraft.searchParams.get('body'));
    expect(await primary.getAttribute('target')).toBe('_blank');
    expect(calls[0]).toEqual({ url: primaryHref, target: '_blank' });
  }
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
      await expect(root.locator('[data-form-fallback] a')).toHaveAttribute('href', 'mailto:Info@primeaxisbiz.com');
      await expect(root.locator('[data-form-fallback] a')).toBeVisible();
    }
  } finally {
    await context.close();
  }
});

test('all advisory services are selectable, including subsidy enquiries', async ({ page }) => {
  await page.goto('/consulting#subsidies', { waitUntil: 'networkidle' });
  const service = page.locator('#consult-form select[name="service"]');
  const options = await service.locator('option[value]:not([value=""])').evaluateAll((nodes) =>
    nodes.map((option) => option.getAttribute('value')),
  );
  const sections = await page.locator('details[data-group="services"]').evaluateAll((nodes) => nodes.map((s) => s.id));
  expect(options).toEqual(sections);
  expect(options).toContain('subsidies');
  await page.locator('#subsidies a[href="#enquiry"]').click();
  await expect(service).toHaveValue('subsidies');
});
