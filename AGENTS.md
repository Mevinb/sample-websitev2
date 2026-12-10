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
- Design system: `src/styles/global.css` (Ink #0A0C0B / Mist #EEF0EC / one accent Saffron #FF6B1A; use
  `text-saffron-ink` for accent text on light backgrounds). Fonts: Cabinet Grotesk (display), Geist (body; Satoshi lacks ₹ and
  General Sans has a gappy 'f'), Geist Mono. ₹ lives in the latin-ext subset, so keep that subset. Icons: Tabler via `<Icon>` only.
- Shared motion attributes: `data-reveal`, `data-reveal-group`, `data-split`, `data-axis`, `data-scrub-words`;
  `<Disclosure>` is a details/summary accordion animated by `src/scripts/motion.ts`.
- Forms are visual-only by client decision (`EnquiryForm.astro` validates and shows a success state, never sends).
- Intro modes are set by an inline script on `<html data-intro="cinematic|static">`; the section hook is
  `[data-intro-root]`. Don't select `[data-intro]`, because it also matches `<html>`.
- Remote: https://github.com/Mevinb/sample-websitev2 (public).
