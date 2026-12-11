import { test, expect, type Page } from '@playwright/test';

async function openIntro(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // SwiftShader + the low tier gives a repeatable functional check, not a hardware FPS measurement.
  await page.goto('/?intro=1&q=low', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'cinematic');
  await expect(page.locator('[data-intro-root]')).toHaveClass(/intro-gl-ready|intro-no-gl/, { timeout: 30_000 });
  return errors;
}

async function introGeometry(page: Page) {
  return page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('[data-intro-root]')!;
    const stage = root.querySelector<HTMLElement>('[data-intro-stage]')!;
    const travel = root.offsetHeight - stage.offsetHeight;
    return { travel, screens: travel / stage.offsetHeight };
  });
}

async function scrollIntroTo(page: Page, progress: number) {
  await page.evaluate((fraction) => {
    const root = document.querySelector<HTMLElement>('[data-intro-root]')!;
    const stage = root.querySelector<HTMLElement>('[data-intro-stage]')!;
    window.scrollTo(0, root.offsetTop + (root.offsetHeight - stage.offsetHeight) * fraction);
  }, progress);
}

for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 800 }]) {
  test(`mobile intro reaches every act and hero within a short scroll at ${viewport.width}px`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'phone scroll distance and narration coverage');
    await page.setViewportSize(viewport);
    const errors = await openIntro(page);
    const geometry = await introGeometry(page);
    // The introduction should take about two screens of movement on a phone.
    expect(geometry.screens).toBeGreaterThan(2);
    expect(geometry.screens).toBeLessThanOrEqual(2.3);

    for (const [index, progress] of [0.21, 0.41, 0.62, 0.83].entries()) {
      await scrollIntroTo(page, progress);
      const act = page.locator('[data-intro-act]').nth(index);
      await expect(act).toHaveCSS('visibility', 'visible');
      await expect(act).toHaveCSS('opacity', '1');
      await expect(act.locator('.act-title')).toBeInViewport();
      await expect(act.locator('.act-text')).toHaveCSS('opacity', '1');
    }

    await scrollIntroTo(page, 1);
    await expect(page.locator('[data-intro-hero]')).toHaveCSS('visibility', 'visible');
    await expect(page.getByRole('link', { name: /Explore Consulting Services/ })).toBeVisible();
    await expect(page.locator('html')).not.toHaveAttribute('data-intro-active');
    await expect.poll(() => page.evaluate(() => sessionStorage.getItem('pa-intro-seen'))).toBe('1');
    expect(errors).toEqual([]);
  });
}

test('desktop intro keeps its existing scroll distance', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop intro pacing stays the same');
  const errors = await openIntro(page);
  const geometry = await introGeometry(page);
  expect(geometry.screens).toBeGreaterThanOrEqual(5.9);
  expect(geometry.screens).toBeLessThanOrEqual(6.1);
  expect(errors).toEqual([]);
});
