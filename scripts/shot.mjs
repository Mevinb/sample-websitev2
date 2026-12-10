// Usage: node scripts/shot.mjs <path> <outfile> [width] [height] [scrollY|full] [--reduced]
import { chromium } from '@playwright/test';
const [path = '/', out = 'artifacts/shot.png', w = '1440', h = '900', scroll = '0', ...flags] = process.argv.slice(2);
const base = process.env.BASE_URL || 'http://localhost:4321';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({
  viewport: { width: +w, height: +h },
  deviceScaleFactor: 1,
  reducedMotion: flags.includes('--reduced') ? 'reduce' : 'no-preference',
});
const errors = [];
// Freeze HMR: the dev server is shared with other editors; don't let reloads disturb captures.
await page.routeWebSocket(/.*/, () => {});
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(base + path, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
if (scroll === 'full') {
  // reveal everything by scrolling through the page
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 500) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: out, fullPage: true });
} else {
  await page.evaluate((y) => window.scrollTo(0, y), +scroll);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: out });
}
if (errors.length) console.log('ERRORS:', errors.join('\n'));
await browser.close();
