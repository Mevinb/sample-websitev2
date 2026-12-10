// Captures the cinematic intro at timeline positions. Usage: node scripts/intro-frames.mjs [w] [h] [quality] [outdir] [times...]
import { chromium } from '@playwright/test';
const [w = '1440', h = '900', q = 'mid', out = 'artifacts/intro', ...ts] = process.argv.slice(2);
const times = ts.length ? ts.map(Number) : [0, 12, 21, 37, 45, 60, 66, 82, 88, 98];
const base = process.env.BASE_URL || 'http://127.0.0.1:4322';
const path = process.env.INTRO_PATH || '/';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errors = [];
// Freeze HMR: the dev server is shared with other editors; don't let reloads disturb captures.
await page.routeWebSocket(/.*/, () => {});
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.type() + ': ' + m.text()));
await page.goto(`${base}${path}?intro=1&q=${q}`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => document.querySelector('[data-intro-root]')?.classList.contains('intro-gl-ready') || document.querySelector('[data-intro-root]')?.classList.contains('intro-no-gl'), null, { timeout: 30000 }).catch(() => errors.push('gl not ready'));
await page.waitForTimeout(2500);
const fs = await import('node:fs');
fs.mkdirSync(out, { recursive: true });
for (const t of times) {
  await page.evaluate((t) => {
    const el = document.querySelector('[data-intro-root]');
    const start = el.getBoundingClientRect().top + window.scrollY;
    const len = el.offsetHeight - window.innerHeight;
    window.scrollTo(0, start + len * (t / 100));
  }, t);
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${out}/t${String(t).padStart(3, '0')}.png` });
}
const mode = await page.evaluate(() => [document.documentElement.dataset.intro, document.querySelector('[data-intro-root]').className]);
console.log('mode', mode.join(' | '));
if (errors.length) console.log('ERRORS:\n' + [...new Set(errors)].join('\n'));
await browser.close();
