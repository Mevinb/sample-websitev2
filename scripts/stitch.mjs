// Stitched "full page" (works around full-page capture glitches with sticky/pinned sections).
// Usage (from project root): node scripts/stitch.mjs "/?intro=0" out.png 1440 900 [--reduced]
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
const [path = '/?intro=0', out = 'artifacts/home/stitched.png', w = '1440', h = '900', ...flags] = process.argv.slice(2);
const tmp = '/tmp/stitch-' + process.pid;
mkdirSync(tmp, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, reducedMotion: flags.includes('--reduced') ? 'reduce' : 'no-preference' });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto((process.env.BASE_URL || 'http://127.0.0.1:4322') + path, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const H = await page.evaluate(() => document.documentElement.scrollHeight);
const files = [];
for (let y = 0; y < H; y += +h) {
  const yy = Math.min(y, H - +h);
  await page.evaluate((v) => window.scrollTo(0, v), yy);
  await page.waitForTimeout(1100);
  const f = `${tmp}/${String(files.length).padStart(3, '0')}.png`;
  await page.screenshot({ path: f });
  files.push([f, y - yy]);
}
await browser.close();
const py = `
import sys, json
from PIL import Image
files = json.loads(sys.argv[1]); out = sys.argv[2]; H = int(sys.argv[3]); h = int(sys.argv[4])
ims = [(Image.open(f), crop) for f, crop in files]
W = ims[0][0].size[0]
canvas = Image.new('RGB', (W, H), 'white')
y = 0
for im, crop in ims:
    part = im.crop((0, crop, W, h))
    canvas.paste(part, (0, y)); y += part.size[1]
canvas.save(out)
`;
execFileSync(process.env.HOME + '/.local/bin/python3.12', ['-c', py, JSON.stringify(files), out, String(H), h]);
rmSync(tmp, { recursive: true, force: true });
console.log('stitched', out, 'H', H, 'frames', files.length);
if (errors.length) console.log('ERRORS:', errors.join('\n'));
