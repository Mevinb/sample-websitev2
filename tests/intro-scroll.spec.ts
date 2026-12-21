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
    await expect(page.getByRole('button', { name: 'Replay intro' })).toBeVisible();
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

test('a new visit shows the brand and services immediately and loads the scene only on request', async ({ page }) => {
  const sceneRequests: string[] = [];
  page.on('request', (request) => {
    if (/\/intro\/mark-sample\.png|\/scene[.-].*\.js/.test(request.url())) sceneRequests.push(request.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  const hero = page.locator('[data-intro-hero]');
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'static');
  await expect(hero.getByText('Prime Axis Solutions', { exact: true })).toBeInViewport();
  await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(hero.getByRole('link', { name: /Explore Consulting Services/ })).toBeInViewport();
  await expect(page.locator('.static-mark')).toHaveAttribute('loading', 'eager');
  await expect(page.locator('.static-mark')).toHaveAttribute('fetchpriority', 'high');
  expect(sceneRequests).toEqual([]);

  await hero.getByRole('button', { name: 'Play intro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'cinematic');
  await expect(page.locator('[data-intro-root]')).toHaveClass(/intro-gl-ready/, { timeout: 30_000 });
  expect(sceneRequests.some((url) => url.includes('/intro/mark-sample.png'))).toBe(true);
});

test('a deep link always skips the intro', async ({ page }) => {
  await page.goto('/?intro=1#main', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'static');
  await expect(page.locator('[data-intro-hero]')).toBeVisible();
  await expect(page.locator('[data-intro-skip]')).toBeHidden();
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the static hero remains usable without overlapping intro controls', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: /Explore Consulting Services/ })).toBeVisible();
    await expect(page.locator('[data-intro-skip]')).toBeHidden();
    await expect(page.locator('[data-intro-ignite]')).toBeHidden();
    await expect(page.locator('[data-intro-replay]')).toBeHidden();
    await expect(page.locator('[data-intro-rail]')).toBeHidden();
  });
});

test('replay query respects reduced motion and avoids loading the scene', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const sceneRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/intro/mark-sample.png')) sceneRequests.push(request.url());
  });
  await page.goto('/?intro=1', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'static');
  await expect(page.locator('html')).not.toHaveAttribute('data-intro-active');
  await expect(page.locator('[data-intro-hero]')).toBeVisible();
  await expect(page.locator('[data-intro-replay]')).toBeHidden();
  expect(sceneRequests).toEqual([]);
});

for (const failure of ['unavailable', 'lost'] as const) {
  test(`WebGL ${failure} reveals the usable static hero`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    if (failure === 'unavailable') {
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
          if (type === 'webgl' || type === 'webgl2') return null;
          return original.call(this, type, ...args);
        } as typeof original;
      });
    }
    await page.goto('/?intro=1&q=low', { waitUntil: 'networkidle' });
    if (failure === 'lost') {
      await expect(page.locator('[data-intro-root]')).toHaveClass(/intro-gl-ready/, { timeout: 30_000 });
      await scrollIntroTo(page, 0.62);
      await expect(page.locator('[data-intro-act="3"]')).toHaveCSS('opacity', '1');
      await page.locator('[data-intro-canvas]').evaluate((canvas) => {
        canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
      });
    }
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'static');
    await expect(page.locator('html')).not.toHaveAttribute('data-intro-active');
    await expect(page.locator('[data-intro-root]')).toHaveClass(/intro-no-gl/);
    await expect(page.locator('[data-intro-replay]')).toBeHidden();
    await expect(page.getByRole('link', { name: /Explore Consulting Services/ })).toBeVisible();
    await expect(page.locator('[data-hero-title]')).toHaveCSS('visibility', 'visible');
    expect((await introGeometry(page)).travel).toBe(0);
    expect(errors).toEqual([]);
  });
}

for (const cinematic of [false, true]) {
  test(`short phone shows the complete ${cinematic ? 'cinematic' : 'static'} hero`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'short phone viewport');
    await page.setViewportSize({ width: 360, height: 640 });
    if (cinematic) {
      await openIntro(page);
      for (const [index, progress] of [0.21, 0.41, 0.62, 0.83].entries()) {
        await scrollIntroTo(page, progress);
        const act = page.locator('[data-intro-act]').nth(index);
        await expect(act).toHaveCSS('opacity', '1');
        await expect(act.locator('.act-title')).toBeInViewport({ ratio: 1 });
        await expect(act.locator('.act-text')).toBeInViewport({ ratio: 1 });
      }
      await scrollIntroTo(page, 1);
    } else await page.goto('/?intro=0', { waitUntil: 'networkidle' });

    const hero = page.locator('[data-intro-hero]');
    await expect(hero).toHaveCSS('visibility', 'visible');
    await expect(hero.locator('[data-hero-item]').first()).toBeInViewport({ ratio: 1 });
    const eyebrow = await hero.locator('[data-hero-item]').first().boundingBox();
    const header = await page.locator('header').boundingBox();
    expect(eyebrow!.y).toBeGreaterThanOrEqual(header!.height);
    const lastLink = hero.getByRole('link', { name: /Explore the Business Academy/ });
    await lastLink.scrollIntoViewIfNeeded();
    await expect(lastLink).toBeInViewport({ ratio: 1 });
    await expect(hero.getByRole('link', { name: /Explore Consulting Services/ })).toBeInViewport({ ratio: 1 });
  });
}
