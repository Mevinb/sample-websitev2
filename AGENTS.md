# Agent notes — Prime Axis Solutions v2

- Stack: Astro 7.4 (static), Tailwind 4 (`@tailwindcss/vite`), TypeScript strict, Three.js r187 + postprocessing
  (intro only), GSAP 3.15 (ScrollTrigger + SplitText), Lenis. Package manager: pnpm. Node >= 22.23.
- Commands: `pnpm dev` · `pnpm build` · `pnpm check` (astro check) · `pnpm test` (Playwright against `pnpm preview`
  on port 4329; needs `pnpm build` first and `pnpm exec playwright install chromium --only-shell`).
- Screenshot helpers: `node scripts/shot.mjs <path> <out> <w> <h> <scrollY|full> [--reduced]` and
  `node scripts/intro-frames.mjs <w> <h> <low|mid|high> <outdir> [times 0-100...]` (set `BASE_URL`, `INTRO_PATH`).
  Headless Chromium uses SwiftShader, which drops the intro to the low tier (no bloom); that's expected.
- All copy lives in `src/data/site.ts` (from the client PDF, which must stay out of git because the repo is public).
  Don't invent stats, testimonials, prices or dates.
- Company contact email is `primeaxissolutions4@gmail.com` for all enquiries. Do not publish a company phone
  placeholder or Call/WhatsApp actions; visitor phone fields in enquiry forms are separate.
- Brand: the client's real logo (teal compass star + "PRIME AXIS / SOLUTIONS"). Cut-outs live in `src/assets/brand/`
  (`mark-color|light`, `wordmark-color|light`, `lockup-*`), generated from the supplied artwork; use `<Logo tone>` and
  `<LogoMark variant="color|light|mono">`. The intro samples `public/intro/mark-sample.png` so the particles form
  the real mark.
- Design system: `src/styles/global.css`, logo palette: ink #061317, mist #EEF3F6, brand #134B5B, brand-mid
  #2E6F7F, ice #C8D1DA, steel #68717D, accent #4DB6CC (bright teal, dark surfaces only). `--accent-ui` adapts to
  the surface (brand-mid on light, accent inside `.bg-ink*`, `.intro` or `.surface-dark`). Never use accent text on
  light backgrounds; use `text-accent-ink`. Fonts: Cabinet Grotesk (display), Geist (body; Satoshi lacks ₹ and
  General Sans has a gappy 'f'), Geist Mono. ₹ lives in the latin-ext subset, so keep that subset. Icons: Tabler via `<Icon>` only.
- Shared motion attributes: `data-reveal`, `data-reveal-group`, `data-split`, `data-axis`, `data-scrub-words`;
  `<Disclosure>` is a details/summary accordion animated by `src/scripts/motion.ts`.
- Client logos: `src/assets/clients/*.jpg` (square, shown as circular coins), data in `site.ts` → `clients`. The
  existing review copy is displayed at the owner's request while the clients' exact final wording is collected.
  Logos and listed names are approved; one frozen-food brand name is still missing (`name: null`).
- Consulting, Contact, Academy and Webinar requests validate locally and open a prefilled draft to the company email. Android
  Chrome uses a Gmail package intent with a visible `mailto:` fallback; other phones use their email app, and
  desktop uses Gmail web. The visitor reviews and sends it from their own account. No server sends mail.
- Intro modes are set by an inline script on `<html data-intro="cinematic|static">`; the section hook is
  `[data-intro-root]`. Don't select `[data-intro]`, because it also matches `<html>`.
- Remote: https://github.com/Mevinb/sample-websitev2 (public).
