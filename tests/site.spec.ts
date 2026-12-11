import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = ['/', '/consulting', '/webinar', '/academy', '/about', '/contact', '/privacy', '/terms', '/refund', '/credits'];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

type ComposeCall = { url: string; target: string; features: string; userGesture: boolean };
type AppComposeCall = { href: string; userGesture: boolean; successVisible: boolean };

async function captureComposeCalls(page: Page) {
  // Keep this test local: inspect the draft without launching an external app or contacting Gmail.
  await page.addInitScript(() => {
    const calls: ComposeCall[] = [];
    const appCalls: AppComposeCall[] = [];
    Object.defineProperty(window, '__composeCalls', { value: calls });
    Object.defineProperty(window, '__appComposeCalls', { value: appCalls });
    document.addEventListener('click', (event) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('[data-gmail-compose]');
      if (!link) return;
      const href = link.getAttribute('href') ?? '';
      appCalls.push({
        href,
        userGesture: navigator.userActivation.isActive,
        successVisible: !link.closest<HTMLElement>('[data-enquiry-success]')?.classList.contains('hidden'),
      });
      if (href.startsWith('intent:') || href.startsWith('mailto:')) event.preventDefault();
    }, true);
    window.open = (url, target, features) => {
      calls.push({
        url: String(url),
        target: target ?? '',
        features: features ?? '',
        userGesture: navigator.userActivation.isActive,
      });
      return null;
    };
  });
}

async function composeCalls(page: Page): Promise<ComposeCall[]> {
  return page.evaluate(() => (window as unknown as { __composeCalls: ComposeCall[] }).__composeCalls);
}

async function appComposeCalls(page: Page): Promise<AppComposeCall[]> {
  return page.evaluate(() => (window as unknown as { __appComposeCalls: AppComposeCall[] }).__appComposeCalls);
}

function mailtoFromAndroidGmailIntent(href: string): string {
  const match = href.match(/^intent:([^#]+)#Intent;scheme=mailto;action=android\.intent\.action\.SENDTO;package=com\.google\.android\.gm;end$/);
  expect(match).not.toBeNull();
  return `mailto:${match![1]}`;
}

async function expectPreparedEnquiryDraft(page: Page, root: ReturnType<Page['locator']>, mobile: boolean) {
  const result = root.locator('[data-enquiry-success]');
  await expect(result).toBeVisible();
  await expect(result).toContainText(/draft/i);
  await expect(result).not.toContainText(/This is a preview build|Thank you, /i);
  await expect(root.locator('form')).toBeHidden();
  const primary = result.locator('[data-gmail-compose]');
  const fallback = result.locator('[data-mailto-compose]');
  await expect(primary).toBeVisible();
  await expect(fallback).toBeVisible();
  const mailtoHref = await fallback.getAttribute('href');
  const draft = new URL(mailtoHref!);
  expect(draft.protocol).toBe('mailto:');
  expect(draft.pathname).toBe('primeaxissolutions4@gmail.com');
  const subject = draft.searchParams.get('subject');
  const body = draft.searchParams.get('body');
  expect(subject).toBeTruthy();
  expect(body).toBeTruthy();

  const primaryHref = await primary.getAttribute('href');
  if (mobile) {
    await expect(primary).toContainText('Open Gmail app');
    expect(await primary.getAttribute('target')).toBeNull();
    expect(mailtoFromAndroidGmailIntent(primaryHref!)).toBe(mailtoHref);
    expect(await composeCalls(page)).toEqual([]);
    const calls = await appComposeCalls(page);
    expect(calls.at(-1)).toEqual({ href: primaryHref, userGesture: true, successVisible: true });
  } else {
    expect(await appComposeCalls(page)).toEqual([]);
    const gmail = new URL(primaryHref!);
    expect(gmail.origin).toBe('https://mail.google.com');
    expect(gmail.pathname).toBe('/mail/');
    expect(gmail.searchParams.get('view')).toBe('cm');
    expect(gmail.searchParams.get('fs')).toBe('1');
    expect(gmail.searchParams.get('to')).toBe(draft.pathname);
    expect(gmail.searchParams.get('su')).toBe(subject);
    expect(gmail.searchParams.get('body')).toBe(body);
    expect(await primary.getAttribute('target')).toBe('_blank');
    const calls = await composeCalls(page);
    expect(calls.at(-1)).toEqual({ url: primaryHref, target: '_blank', features: 'noopener,noreferrer', userGesture: true });
  }
  return { subject: subject!, body: body! };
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
  for (const route of routes.slice(0, 6)) {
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

test.describe('enquiry forms', () => {
  test('consultation form validates and opens a complete email draft with usable fallbacks', async ({ page }, info) => {
    const mobile = info.project.name === 'mobile';
    await captureComposeCalls(page);
    const posts: string[] = [];
    page.on('request', (r) => r.method() !== 'GET' && posts.push(r.url()));
    await page.goto('/consulting', { waitUntil: 'networkidle' });
    const form = page.locator('#consult-form');
    const submit = form.getByRole('button', { name: /Request Advisory Consultation/ });
    await form.scrollIntoViewIfNeeded();
    await submit.click();
    await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
    expect(await composeCalls(page)).toEqual([]);

    const summary = 'We need a DPR for “A&B”.\nExpansion budget: ₹2.5 crore + working capital.\nPlease include export planning & permits.';
    await form.getByLabel('Full Name').fill('Anita Ménon');
    await form.getByLabel('Phone / WhatsApp Number').fill('+91 98470 12345');
    await form.getByLabel('Email Address').fill('anita+consulting@example.com');
    await form.getByLabel('Company / Proposed Venture Name').fill('A&B Foods + Ventures');
    await form.getByLabel('Location (City & State)').fill('Kochi, Kerala');
    await form.getByLabel('Primary Service Required').selectOption('dpr');
    await form.getByLabel('Estimated Project Outlay').selectOption('₹2 Crore – ₹5 Crore');
    await form.getByLabel('Brief Project Summary').fill(summary);
    await submit.click();

    const success = form.locator('[data-enquiry-success]');
    await expect(success).toBeVisible();
    await expect(success).toContainText(/draft/i);
    await expect(success).not.toContainText(/This is a preview build/);
    await expect(form.locator('form')).toBeHidden();
    const gmailFallback = success.locator('[data-gmail-compose]');
    const mailtoFallback = success.locator('[data-mailto-compose]');
    await expect(gmailFallback).toBeVisible();
    if (mobile) {
      await expect(gmailFallback).toContainText('Open Gmail app');
      await expect(mailtoFallback).toBeVisible();
    } else {
      await expect(mailtoFallback).toBeVisible();
    }
    const primaryHref = await gmailFallback.getAttribute('href');
    const mailtoHref = await mailtoFallback.getAttribute('href');
    const emailDraft = new URL(mailtoHref!);
    expect(emailDraft.protocol).toBe('mailto:');
    expect(emailDraft.pathname).toBe('primeaxissolutions4@gmail.com');
    expect(emailDraft.searchParams.get('subject')).toMatch(/consult/i);
    const body = emailDraft.searchParams.get('body')!;
    for (const label of ['Full Name', 'Phone', 'Email', 'Company', 'Location', 'Service', 'Estimated Project Outlay', 'Consultation Fee', 'Project Summary']) {
      expect(body.toLowerCase()).toContain(label.toLowerCase());
    }
    for (const value of [
      'Anita Ménon', '+91 98470 12345', 'anita+consulting@example.com', 'A&B Foods + Ventures', 'Kochi, Kerala',
      'Detailed Project Report & Market Study', '₹2 Crore – ₹5 Crore', '₹1,000 for 30 minutes', summary,
    ]) {
      expect(body).toContain(value);
    }
    const calls = await composeCalls(page);
    const appCalls = await appComposeCalls(page);
    if (mobile) {
      expect(calls).toEqual([]);
      expect(appCalls).toHaveLength(1);
      expect(appCalls[0]).toEqual({ href: primaryHref, userGesture: true, successVisible: true });
      expect(mailtoFromAndroidGmailIntent(primaryHref!)).toBe(mailtoHref);
      expect(await gmailFallback.getAttribute('target')).toBeNull();
    } else {
      expect(appCalls).toEqual([]);
      expect(calls).toHaveLength(1);
      expect(calls[0].userGesture).toBe(true);
      const gmailDraft = new URL(primaryHref!);
      expect(gmailDraft.origin).toBe('https://mail.google.com');
      expect(gmailDraft.pathname).toBe('/mail/');
      expect(gmailDraft.searchParams.get('view')).toBe('cm');
      expect(gmailDraft.searchParams.get('fs')).toBe('1');
      expect(gmailDraft.searchParams.get('to')).toBe('primeaxissolutions4@gmail.com');
      expect(gmailDraft.searchParams.get('su')).toBe(emailDraft.searchParams.get('subject'));
      expect(gmailDraft.searchParams.get('body')).toBe(body);
      expect(await gmailFallback.getAttribute('target')).toBe('_blank');
      expect(calls[0].url).toBe(primaryHref);
      expect(calls[0].target).toBe('_blank');
      expect(calls[0].features).toContain('noopener');
      expect(calls[0].features).toContain('noreferrer');
    }

    await form.getByRole('button', { name: 'Edit details' }).click();
    await expect(form.getByLabel('Full Name')).toHaveValue('Anita Ménon');
    await expect(form.getByLabel('Company / Proposed Venture Name')).toHaveValue('A&B Foods + Ventures');
    await expect(form.getByLabel('Brief Project Summary')).toHaveValue(summary);
    await expect(form.getByLabel('Primary Service Required')).toHaveValue('dpr');
    await expect(form.getByLabel('Estimated Project Outlay')).toHaveValue('₹2 Crore – ₹5 Crore');
    await form.getByLabel('Brief Project Summary').fill('Updated plan: add café equipment & ₹5 lakh inventory.');
    await submit.click();
    const updatedCalls = await composeCalls(page);
    const updatedAppCalls = await appComposeCalls(page);
    if (mobile) {
      expect(updatedCalls).toEqual([]);
      expect(updatedAppCalls).toHaveLength(2);
      expect(updatedAppCalls[1].userGesture).toBe(true);
      expect(updatedAppCalls[1].successVisible).toBe(true);
    } else {
      expect(updatedCalls).toHaveLength(2);
      expect(updatedAppCalls).toEqual([]);
    }
    const updatedHref = mobile ? mailtoFromAndroidGmailIntent(updatedAppCalls[1].href) : updatedCalls[1].url;
    const updatedBody = new URL(updatedHref).searchParams.get('body')!;
    expect(updatedBody).toContain('Updated plan: add café equipment & ₹5 lakh inventory.');
    expect(updatedBody).not.toContain(summary);
    expect(posts).toEqual([]);
  });

  test('Android Chrome Desktop site mode still opens a fully prepared Gmail app draft', async ({ browser }, info) => {
    test.skip(info.project.name !== 'desktop', 'custom Android Desktop site context runs once');
    const context = await browser.newContext({
      viewport: { width: 980, height: 1740 },
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await captureComposeCalls(page);
    try {
      await page.goto('/consulting', { waitUntil: 'networkidle' });
      const device = await page.evaluate(() => ({
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        touchPoints: navigator.maxTouchPoints,
        coarse: matchMedia('(pointer: coarse)').matches,
      }));
      expect(device.userAgent).not.toMatch(/Android/i);
      expect(device.platform).toMatch(/Linux/i);
      expect(device.touchPoints).toBeGreaterThan(0);
      expect(device.coarse).toBe(true);

      const form = page.locator('#consult-form');
      await form.getByLabel('Full Name').fill('Priya Shah');
      await form.getByLabel('Phone / WhatsApp Number').fill('9876543210');
      await form.getByLabel('Email Address').fill('priya@example.com');
      await form.getByLabel('Company / Proposed Venture Name').fill('Maple Foods');
      await form.getByLabel('Location (City & State)').fill('Pune, Maharashtra');
      await form.getByLabel('Primary Service Required').selectOption('dpr');
      await form.getByLabel('Estimated Project Outlay').selectOption('₹2 Crore – ₹5 Crore');
      await form.getByLabel('Brief Project Summary').fill('Prepare a DPR for a new packaged foods plant.');
      await form.getByRole('button', { name: /Request Advisory Consultation/ }).click();

      const success = form.locator('[data-enquiry-success]');
      await expect(success).toBeVisible();
      const primary = success.locator('[data-gmail-compose]');
      await expect(primary).toContainText('Open Gmail app');
      const intentHref = await primary.getAttribute('href');
      const mailtoHref = await success.locator('[data-mailto-compose]').getAttribute('href');
      expect(mailtoFromAndroidGmailIntent(intentHref!)).toBe(mailtoHref);
      expect(await composeCalls(page)).toEqual([]);
      expect(await appComposeCalls(page)).toEqual([{ href: intentHref, userGesture: true, successVisible: true }]);

      const draft = new URL(mailtoHref!);
      expect(draft.pathname).toBe('primeaxissolutions4@gmail.com');
      expect(draft.searchParams.get('subject')).toBe('Business consultation request: Maple Foods');
      const body = draft.searchParams.get('body')!;
      for (const detail of [
        'Priya Shah', '9876543210', 'priya@example.com', 'Maple Foods', 'Pune, Maharashtra',
        'Detailed Project Report & Market Study', '₹2 Crore – ₹5 Crore', '₹1,000 for 30 minutes',
        'Prepare a DPR for a new packaged foods plant.',
      ]) expect(body).toContain(detail);
    } finally {
      await context.close();
    }
  });

  test('consultation draft clearly marks omitted optional information', async ({ page }) => {
    await captureComposeCalls(page);
    await page.goto('/consulting', { waitUntil: 'networkidle' });
    const form = page.locator('#consult-form');
    await form.getByLabel('Full Name').fill('Anita Menon');
    await form.getByLabel('Phone / WhatsApp Number').fill('+91 98470 12345');
    await form.getByLabel('Email Address').fill('anita@example.com');
    await form.getByLabel('Location (City & State)').fill('Kochi, Kerala');
    await form.getByLabel('Primary Service Required').selectOption('setup');
    await form.getByLabel('Estimated Project Outlay').selectOption({ index: 1 });
    await form.getByRole('button', { name: /Request Advisory Consultation/ }).click();
    await expect(form.locator('[data-enquiry-success]')).toBeVisible();
    const calls = await composeCalls(page);
    const appCalls = await appComposeCalls(page);
    const draftHref = appCalls.length ? mailtoFromAndroidGmailIntent(appCalls[0].href) : calls[0].url;
    expect(calls.length + appCalls.length).toBe(1);
    const body = new URL(draftHref).searchParams.get('body')!;
    expect(body).toMatch(/Company[^\n]*:\s*Not provided/i);
    expect(body).toMatch(/Project Summary:\s*Not provided/i);
    expect(body).toContain('Business Setup & Scaling');
  });

  test('contact form validates and opens a complete email draft for both inquiry types', async ({ page }, info) => {
    const mobile = info.project.name === 'mobile';
    await captureComposeCalls(page);
    const posts: string[] = [];
    page.on('request', (request) => request.method() !== 'GET' && posts.push(request.url()));
    await page.goto('/contact', { waitUntil: 'networkidle' });
    const root = page.locator('#contact-form');
    const submit = root.locator('[data-submit-label]');
    await expect(submit).toContainText('Open Email Draft');

    await root.scrollIntoViewIfNeeded();
    await submit.click();
    await expect(root.getByLabel('Full Name')).toHaveAttribute('aria-invalid', 'true');
    await expect(root.locator('[data-enquiry-success]')).toBeHidden();
    expect(await composeCalls(page)).toEqual([]);
    expect(await appComposeCalls(page)).toEqual([]);

    const message = 'Please advise on an A&B expansion.\nBudget: ₹2.5 crore + working capital.';
    await root.getByLabel('Full Name').fill('Anita Ménon');
    await root.getByLabel('Phone / WhatsApp Number').fill('+91 98470 12345');
    await root.getByLabel('Email Address').fill('anita+contact@example.com');
    await root.getByLabel('City / Location').fill('Thrissur, Kerala');
    await root.getByLabel('Your Message / Inquiry Details').fill(message);
    await submit.click();

    const success = root.locator('[data-enquiry-success]');
    await expect(success).toBeVisible();
    await expect(success).toContainText(/draft/i);
    await expect(success).not.toContainText(/preview build|not sent or stored/i);
    await expect(root.locator('form')).toBeHidden();
    const primary = success.locator('[data-gmail-compose]');
    const fallback = success.locator('[data-mailto-compose]');
    await expect(primary).toBeVisible();
    await expect(fallback).toBeVisible();
    const primaryHref = await primary.getAttribute('href');
    const mailtoHref = await fallback.getAttribute('href');
    const draft = new URL(mailtoHref!);
    expect(draft.protocol).toBe('mailto:');
    expect(draft.pathname).toBe('primeaxissolutions4@gmail.com');
    expect(draft.searchParams.get('subject')).toMatch(/contact|inquiry/i);
    expect(draft.searchParams.get('subject')).toContain('Business Consulting & Loan Facilitation');
    const body = draft.searchParams.get('body')!;
    for (const label of ['Inquiry Type', 'Full Name', 'Phone', 'Email', 'City', 'Message']) {
      expect(body.toLowerCase()).toContain(label.toLowerCase());
    }
    for (const value of [
      'Business Consulting & Loan Facilitation', 'Anita Ménon', '+91 98470 12345',
      'anita+contact@example.com', 'Thrissur, Kerala', message,
    ]) expect(body).toContain(value);

    const calls = await composeCalls(page);
    const appCalls = await appComposeCalls(page);
    if (mobile) {
      expect(calls).toEqual([]);
      expect(appCalls).toEqual([{ href: primaryHref, userGesture: true, successVisible: true }]);
      expect(mailtoFromAndroidGmailIntent(primaryHref!)).toBe(mailtoHref);
      await expect(primary).toContainText('Open Gmail app');
      expect(await primary.getAttribute('target')).toBeNull();
    } else {
      expect(appCalls).toEqual([]);
      expect(calls).toHaveLength(1);
      expect(calls[0]).toMatchObject({ url: primaryHref, target: '_blank', userGesture: true });
      const gmailDraft = new URL(primaryHref!);
      expect(gmailDraft.origin).toBe('https://mail.google.com');
      expect(gmailDraft.pathname).toBe('/mail/');
      expect(gmailDraft.searchParams.get('view')).toBe('cm');
      expect(gmailDraft.searchParams.get('to')).toBe('primeaxissolutions4@gmail.com');
      expect(gmailDraft.searchParams.get('su')).toBe(draft.searchParams.get('subject'));
      expect(gmailDraft.searchParams.get('body')).toBe(body);
    }

    await root.getByRole('button', { name: 'Edit details' }).click();
    await expect(root.getByLabel('Full Name')).toHaveValue('Anita Ménon');
    await root.locator('input[name="type"][value="academy"]').check({ force: true });
    await root.getByLabel('Your Message / Inquiry Details').fill('Please send the next webinar dates.');
    await submit.click();
    await expect(success).toBeVisible();
    const updatedHref = await fallback.getAttribute('href');
    const updatedDraft = new URL(updatedHref!);
    expect(updatedDraft.searchParams.get('subject')).toContain('30-Session Business Academy & Webinars');
    const updatedBody = updatedDraft.searchParams.get('body')!;
    expect(updatedBody).toContain('30-Session Business Academy & Webinars');
    expect(updatedBody).toContain('Please send the next webinar dates.');
    expect(updatedBody).not.toContain(message);
    if (mobile) {
      const updatedAppCalls = await appComposeCalls(page);
      expect(updatedAppCalls).toHaveLength(2);
      expect(updatedAppCalls[1]).toEqual({ href: await primary.getAttribute('href'), userGesture: true, successVisible: true });
      expect(mailtoFromAndroidGmailIntent(updatedAppCalls[1].href)).toBe(updatedHref);
    } else {
      const updatedCalls = await composeCalls(page);
      expect(updatedCalls).toHaveLength(2);
      expect(updatedCalls[1].userGesture).toBe(true);
      expect(new URL(updatedCalls[1].url).searchParams.get('body')).toBe(updatedBody);
    }
    expect(posts).toEqual([]);
  });

  test('academy webinar CTA preselects the ₹199 webinar', async ({ page }) => {
    await page.goto('/academy', { waitUntil: 'networkidle' });
    await expect(page.locator('#webinar')).toContainText('₹199');
    await expect(page.locator('main')).not.toContainText(/free\s+(?:introductory\s+)?webinar|(?:introductory\s+)?webinar\s+is\s+free/i);
    await expect(page.locator('#academy-form')).not.toContainText(/free/i);
    await page.locator('[data-form-type="webinar"]').first().click();
    await expect(page.locator('#academy-form input[value="webinar"]')).toBeChecked();
    await expect(page.locator('#academy-form [data-submit-label]')).toContainText('Open Email Draft');
    await page.waitForTimeout(2200); // let the smooth anchor scroll settle
    await page.locator('#academy-form label').filter({ hasText: 'Enquire About the 30-Session Programme' }).click();
    await expect(page.locator('#academy-form input[value="programme"]')).toBeChecked();
    await expect(page.locator('#academy-form [data-programme-only]')).toBeVisible();
    await expect(page.locator('#academy-form [data-submit-label]')).toContainText('Open Email Draft');
  });

  test('webinar registration validates and opens a complete ₹199 email draft', async ({ page }, info) => {
    await captureComposeCalls(page);
    const posts: string[] = [];
    page.on('request', (request) => request.method() !== 'GET' && posts.push(request.url()));
    await page.goto('/webinar', { waitUntil: 'networkidle' });
    const form = page.locator('#webinar-form');
    const submit = form.getByRole('button', { name: 'Open Email Draft' });
    await form.scrollIntoViewIfNeeded();
    await submit.click();
    await expect(form.getByLabel('Full Name')).toHaveAttribute('aria-invalid', 'true');
    await expect(form.getByText('Please enter your full name.')).toBeVisible();
    expect(await composeCalls(page)).toEqual([]);
    expect(await appComposeCalls(page)).toEqual([]);
    await form.getByLabel('Full Name').fill('Anita Ménon');
    await form.getByLabel('Phone / WhatsApp Number').fill('+91 98470 12345');
    await form.getByLabel('Email Address').fill('anita+webinar@example.com');
    await form.getByLabel('City / Location').fill('Thrissur, Kerala');
    await form.getByLabel('Your business idea or current venture (optional)').fill('A&B Foods: exports + local stores.');
    await submit.click();
    const { subject, body } = await expectPreparedEnquiryDraft(page, form, info.project.name === 'mobile');
    expect(subject).toBe('Introductory webinar inquiry: Anita Ménon');
    for (const detail of [
      'Enquiry Type: Introductory Business Webinar', 'Listed Fee: ₹199 per participant',
      'Full Name: Anita Ménon', 'Phone / WhatsApp: +91 98470 12345',
      'Email: anita+webinar@example.com', 'City / Location: Thrissur, Kerala',
      'Business Idea / Current Venture:', 'A&B Foods: exports + local stores.',
    ]) expect(body).toContain(detail);
    expect(body).not.toContain('Bajaj Finserv EMI assistance requested');
    expect((await composeCalls(page)).length + (await appComposeCalls(page)).length).toBe(1);
    expect(posts).toEqual([]);
  });

  test('academy form prepares distinct webinar and programme drafts including EMI choice', async ({ page }, info) => {
    await captureComposeCalls(page);
    const posts: string[] = [];
    page.on('request', (request) => request.method() !== 'GET' && posts.push(request.url()));
    await page.goto('/academy?type=webinar', { waitUntil: 'networkidle' });
    const form = page.locator('#academy-form');
    const submit = form.getByRole('button', { name: 'Open Email Draft' });
    await expect(form.locator('input[name="type"][value="webinar"]')).toBeChecked();
    await expect(form.locator('[data-programme-only]')).toBeHidden();
    await submit.click();
    await expect(form.getByLabel('Full Name')).toHaveAttribute('aria-invalid', 'true');
    expect(await composeCalls(page)).toEqual([]);
    expect(await appComposeCalls(page)).toEqual([]);
    await form.getByLabel('Full Name').fill('Nikhil Thomas');
    await form.getByLabel('Phone / WhatsApp Number').fill('9876543210');
    await form.getByLabel('Email Address').fill('nikhil+academy@example.com');
    await form.getByLabel('City / Location').fill('Kochi');
    await form.getByLabel('Your business idea or current venture (optional)').fill('Bakery & café venture.');
    await submit.click();

    const webinarDraft = await expectPreparedEnquiryDraft(page, form, info.project.name === 'mobile');
    expect(webinarDraft.subject).toBe('Introductory webinar inquiry: Nikhil Thomas');
    for (const detail of [
      'Enquiry Type:', 'Enquire About the Introductory Webinar · ₹199', 'Listed Fee: ₹199 per participant',
      'Full Name: Nikhil Thomas', 'Phone / WhatsApp: 9876543210',
      'Email: nikhil+academy@example.com', 'City / Location: Kochi',
      'Business Idea / Current Venture:', 'Bakery & café venture.',
    ]) expect(webinarDraft.body).toContain(detail);
    expect(webinarDraft.body).not.toContain('Bajaj Finserv EMI assistance requested');

    await form.getByRole('button', { name: 'Edit details' }).click();
    await expect(form.getByLabel('Full Name')).toHaveValue('Nikhil Thomas');
    await expect(form.getByLabel('Your business idea or current venture (optional)')).toHaveValue('Bakery & café venture.');
    await form.locator('input[name="type"][value="programme"]').check({ force: true });
    await expect(form.locator('[data-programme-only]')).toBeVisible();
    await form.locator('input[name="emi"]').check();
    await form.getByLabel('Your business idea or current venture (optional)').fill('A 30-session plan for a new café.');
    await submit.click();

    const programmeDraft = await expectPreparedEnquiryDraft(page, form, info.project.name === 'mobile');
    expect(programmeDraft.subject).toBe('Business Academy programme inquiry: Nikhil Thomas');
    for (const detail of [
      'Enquiry Type:', 'Enquire About the 30-Session Programme', 'Listed Fee: ₹25,000 for the programme',
      'Full Name: Nikhil Thomas', 'Phone / WhatsApp: 9876543210',
      'Email: nikhil+academy@example.com', 'City / Location: Kochi',
      'Business Idea / Current Venture:', 'A 30-session plan for a new café.',
      'Bajaj Finserv EMI assistance requested: Yes',
    ]) expect(programmeDraft.body).toContain(detail);
    expect(programmeDraft.body).not.toContain('Bakery & café venture.');
    await form.getByRole('button', { name: 'Edit details' }).click();
    await form.locator('input[name="emi"]').uncheck();
    await submit.click();
    const noEmiDraft = await expectPreparedEnquiryDraft(page, form, info.project.name === 'mobile');
    expect(noEmiDraft.subject).toBe(programmeDraft.subject);
    expect(noEmiDraft.body).toContain('Bajaj Finserv EMI assistance requested: No');
    expect(noEmiDraft.body).not.toContain('Bajaj Finserv EMI assistance requested: Yes');
    expect((await composeCalls(page)).length + (await appComposeCalls(page)).length).toBe(3);
    expect(posts).toEqual([]);
  });
});

for (const [source, label] of [
  ['/', 'Enquire About the Business Academy'],
  ['/about', 'Enquire About the Business Academy'],
  ['/academy', 'Enquire About the Next Batch'],
] as const) {
  test(`${source} programme CTA opens Academy with programme selected`, async ({ page }) => {
    await page.goto(`${source}?intro=0`, { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: label, exact: true }).last().click();
    await expect(page).toHaveURL(/\/academy\?type=programme#register$/);
    const form = page.locator('#academy-form');
    await expect(form.locator('input[name="type"][value="programme"]')).toBeChecked();
    await expect(form.locator('[data-programme-only]')).toBeVisible();
    await expect(form.getByRole('button', { name: 'Open Email Draft' })).toBeEnabled();
  });
}

test('Academy webinar CTA changes a preselected programme back to the ₹199 webinar', async ({ page }) => {
  await page.goto('/academy?type=programme', { waitUntil: 'networkidle' });
  const form = page.locator('#academy-form');
  await expect(form.locator('input[name="type"][value="programme"]')).toBeChecked();
  await page.locator('#webinar [data-form-type="webinar"]').click();
  await expect(page).toHaveURL(/\/academy\?type=programme#register$/);
  await expect(form.locator('input[name="type"][value="webinar"]')).toBeChecked();
  await expect(form.locator('[data-programme-only]')).toBeHidden();
  await expect(form.getByRole('button', { name: 'Open Email Draft' })).toBeEnabled();
});

test('Webinar follows Consulting in navigation and opens the webinar page', async ({ page }, info) => {
  await page.goto('/about', { waitUntil: 'networkidle' });
  const mobile = info.project.name === 'mobile';
  if (mobile) await page.locator('[data-menu-toggle]').click();
  const links = mobile
    ? page.locator('#mobile-menu > div > ul a')
    : page.getByRole('navigation', { name: 'Primary' }).locator('ul a');
  expect(await links.evaluateAll((items) => items.map((item) => item.getAttribute('href')))).toEqual([
    '/', '/consulting', '/webinar', '/academy', '/about', '/contact',
  ]);
  await links.filter({ hasText: /^Webinar$/ }).click();
  await expect(page).toHaveURL(/\/webinar\/?$/);
  await expect(page.locator('h1')).toContainText(/webinar/i);
  const activeLink = mobile
    ? page.locator('#mobile-menu a[href="/webinar"]')
    : page.getByRole('navigation', { name: 'Primary' }).locator('ul a[href="/webinar"]');
  await expect(activeLink).toHaveAttribute('aria-current', 'page');
});

for (const width of [1024, 1280, 1440]) {
  test(`header navigation fits at ${width}px`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'desktop viewport coverage');
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/webinar', { waitUntil: 'networkidle' });
    const nav = page.getByRole('navigation', { name: 'Primary' });
    const list = nav.locator('ul');
    const toggle = page.locator('[data-menu-toggle]');
    if (width < 1280) {
      await expect(list).toBeHidden();
      await expect(toggle).toBeVisible();
    } else {
      await expect(list).toBeVisible();
      await expect(toggle).toBeHidden();
      const logoBounds = await nav.locator(':scope > a').boundingBox();
      const listBounds = await list.boundingBox();
      const actionsBounds = await nav.locator(':scope > div').boundingBox();
      expect(logoBounds).not.toBeNull();
      expect(listBounds).not.toBeNull();
      expect(actionsBounds).not.toBeNull();
      expect(logoBounds!.x + logoBounds!.width).toBeLessThanOrEqual(listBounds!.x + 1);
      expect(listBounds!.x + listBounds!.width).toBeLessThanOrEqual(actionsBounds!.x + 1);
    }
    const navBounds = await nav.boundingBox();
    expect(navBounds).not.toBeNull();
    expect(navBounds!.x).toBeGreaterThanOrEqual(0);
    expect(navBounds!.x + navBounds!.width).toBeLessThanOrEqual(width);
  });
}

test('webinar page shows the ₹199 admission fee without free webinar claims', async ({ page }) => {
  await page.goto('/webinar', { waitUntil: 'networkidle' });
  const main = page.locator('main');
  await expect(main).toContainText('₹199');
  await expect(main).not.toContainText(/free\s+(?:introductory\s+)?webinar|(?:introductory\s+)?webinar\s+is\s+free/i);
});

test('consulting enquiry states ₹1,000 for a 30-minute consultation', async ({ page }) => {
  await page.goto('/consulting', { waitUntil: 'networkidle' });
  const enquiry = page.locator('#enquiry');
  const consultation = enquiry.locator('dd').filter({ hasText: '₹1,000' });
  await expect(consultation).toHaveText('₹1,000 for 30 minutes');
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
    await expect(page.locator(`#${panelId}`)).toContainText('The market study changed which blends we launched first.');
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true');
    const nextPanelId = await tabs.nth(4).getAttribute('aria-controls');
    await expect(page.locator(`#${nextPanelId}`)).toContainText('The Academy sessions gave us a costing system');
    await expect(page.getByText('Testimonial text is placeholder copy', { exact: false })).toHaveCount(0);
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
