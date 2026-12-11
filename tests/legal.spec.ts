import { expect, test } from '@playwright/test';

const policies = [
  {
    path: '/terms',
    title: 'Terms & Conditions',
    sectionCount: 9,
    opening: '1.1 Scope of Services',
    ending: '1.9 Governing Law & Exclusive Jurisdiction',
    keyText: 'Prime Axis Solutions does not guarantee loan approval',
  },
  {
    path: '/refund',
    title: 'Refund & Cancellation Policy',
    sectionCount: 5,
    opening: '2.1 Introductory Webinars & Live Workshops',
    ending: '2.5 Chargeback & Payment Dispute Policy',
    keyText: '7 to 14 business days',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy',
    sectionCount: 6,
    opening: '3.1 Information We Collect',
    ending: '3.6 Grievance Officer (Mandatory under Indian Law)',
    keyText: 'Eldhose George',
  },
] as const;

for (const policy of policies) {
  test(`${policy.path} publishes the supplied policy without mobile overflow`, async ({ page }) => {
    const response = await page.goto(policy.path, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: policy.title })).toBeVisible();
    await expect(page.locator('main')).toContainText('Effective date: December 11, 2026');

    const sections = page.locator('main article section[id^="section-"] h2');
    await expect(sections).toHaveCount(policy.sectionCount);
    await expect(sections.first()).toHaveText(policy.opening);
    await expect(sections.last()).toHaveText(policy.ending);
    await expect(page.locator('main article')).toContainText(policy.keyText);
    await expect(page.locator('main article')).not.toContainText('Draft placeholder');
    await expect(page.locator('main article')).not.toContainText(/payment gateway|payment links|payment on primeaxisbiz\.com|PCI-DSS/i);
    if (policy.path === '/refund') {
      await expect(page.locator('main article')).toContainText('Registration and payment are arranged directly with our team after an enquiry.');
    }
    await expect(page.locator('main article a[href="mailto:Info@primeaxisbiz.com"]')).toHaveCount(
      policy.path === '/privacy' ? 2 : 1,
    );

    const width = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: innerWidth }));
    expect(width.content, `${policy.path} overflows the ${width.viewport}px viewport`).toBeLessThanOrEqual(width.viewport);
  });
}
