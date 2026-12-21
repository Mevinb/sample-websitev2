# Prime Axis Solutions — website (v2)

The Prime Axis Solutions site covers a business consultancy (MSME & agri loans ₹2 Cr+, DPRs,
subsidies, business setup) and its 30-session Business Academy, Edappally, Kochi.

- **Stack:** Astro 7 (static output) · TypeScript · Tailwind CSS 4 · Three.js (cinematic intro only) · GSAP 3
  (ScrollTrigger, SplitText) · Lenis smooth scroll.
- **Pages:** `/` (optional 3D intro), `/consulting`, `/dpr-preparation-kochi`, `/msme-loan-proposals-kerala`,
  `/webinar`, `/academy`, `/about`, `/contact`, `/privacy`,
  `/terms`, `/refund`, `/credits`, 404.
- **Brand:** the client's compass logo and its teal palette. The logo cut-outs are in `src/assets/brand/`; client
  logos for the "Client Compass" testimonials and the logo marquee are in `src/assets/clients/`.
- **Copy sources:** `src/data/consulting-services.ts` for the service guides and `src/data/site.ts` (from the client's website copy blueprint PDF, which is intentionally not
  committed). Client decisions applied: the introductory webinar is **₹199 per participant** and business
  consulting is **₹1,000 for 30 minutes**. All four enquiry forms open prepared Gmail app drafts on Android
  Chrome, with an email-app fallback; other phones use their email app and desktop uses Gmail web. The visitor
  reviews and sends the draft. The Academy form prepares either the ₹199 webinar or ₹25,000 programme inquiry.
  3D is used in the intro only.

## Run

Requires Node 22.23+ and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:4321
pnpm build        # static site in dist/
pnpm preview      # serve dist/
```

Fonts (Cabinet Grotesk from Fontshare; Geist and Geist Mono from Fontsource) are downloaded and self-hosted
by Astro's font API at build time, so the first build needs network access.

## Checks

```bash
pnpm check                                   # astro check (TypeScript + .astro diagnostics)
pnpm exec playwright install chromium --only-shell
pnpm build && pnpm test                      # Playwright: routes, intro modes, forms, accordions, a11y (axe)
```

## The cinematic intro

`src/components/intro/CinematicIntro.astro` + `src/scripts/intro/*`.

- A 700svh section (320svh on phones, about 2.2 screens of scrolling) with a sticky stage. One GSAP
  timeline (0–100 "units") is scrubbed by scroll and drives both the DOM narration and the Three.js scene.
- One particle system (custom shaders) morphs through four states, mirroring "How We Work": **field** (terrain)
  → **blueprint** (lattice, unit wireframe, report sheets) → **capital** (growth columns, ₹ counter) →
  **direction** (the real Prime Axis compass mark, sampled pixel-by-pixel from the logo, assembling from the centre
  out so the rising arrow lands last). It then hands off to the home hero (the page's H1).
- Three.js loads lazily after the narration is interactive. Quality tiers (particle count, pixel ratio, bloom)
  come from device hints, and a frame-time watchdog steps down on slow devices. Force a tier with `?intro=1&q=low|mid|high`.
- **Static mode** is the default on desktop and mobile. The homepage shows its heading, services and
  consulting and academy links immediately. Select "Play intro" or visit `/?intro=1` to load the cinematic sequence.
  Reduced motion, missing WebGL and deep links always keep the static hero. At the end of the sequence
  "Replay intro" returns to the beginning.
- "Skip intro" fast-scrolls to the hero; the chapter rail jumps between acts.
- If WebGL fails or its context is lost, the intro switches to the usable static hero. Short screens
  can scroll through the complete hero content without clipping its heading or buttons.

Enquiry forms become interactive after their local handlers are ready. If JavaScript is unavailable,
the direct email link remains available and the form does not submit contact details into the page URL.

## Content still needed from the client

The Privacy, Terms and Refund pages use the client-supplied legal policy PDF effective December 11, 2026. Stand-in imagery is labelled in the UI. Existing client review copy is displayed at the owner's request while exact final wording is collected.

The company publishes `Info@primeaxisbiz.com` for all enquiries and does not publish a phone number.

1. Exact office address / map pin (the map currently searches "Edappally, Kochi, Kerala").
2. Founder portrait and the firm's own photography (stand-ins are CC0, see `/credits`). A vector (SVG) version of
   the logo would sharpen it at very large sizes; the current cut-outs come from the 1600px PNG.
3. Exact final testimonial wording from each client and the brand name of the frozen-foods
   client (snowflake-and-rooster shield logo).
4. Webinar and batch dates. Registration and payment are arranged with the team after an enquiry, so the site does not need payment links.
5. Client-approved details before naming specific government schemes in service copy.
6. Confirmation that `Info@primeaxisbiz.com` is an active receiving mailbox, and review of the legal policy's technical-data, learning-portal and EMI statements against the actual service workflow. The published payment wording follows the enquiry-first process.

## Search indexing

The homepage identifies Prime Axis Solutions in Kochi. Both service guides link to the consulting form
with their service preselected. Their examples illustrate planning questions without claiming client outcomes.
The eight marketing pages and three legal policies are listed at `https://www.primeaxisbiz.com/sitemap.xml`.
The homepage declares a WebSite whose publisher is the same Organization referenced by the service pages.
Keep unconfirmed profile URLs and the approximate office pin out of the structured data.
Draft testimonial text stays visible at the owner's request, with `data-nosnippet` until the quotes are confirmed.
Image credits and the 404 page use `noindex` and are excluded from the sitemap. `robots.txt` allows crawlers to read
those pages so the `noindex` rule is visible. Canonical URLs use `https://www.primeaxisbiz.com`.
After deployment, check the domain property in Search Console and submit the sitemap if it is missing.
Inspect the homepage, consulting overview and both service URLs. Compare the indexed URL with the canonical,
then track the exact company name and non-brand consulting searches separately. Search engines determine rankings.

## Deploy

`pnpm build` outputs a static `dist/` that works on any static host (Netlify, Vercel, Cloudflare Pages, S3/CloudFront).
`site` in `astro.config.mjs` is set to the primary domain, `https://www.primeaxisbiz.com`.

For Vercel, `vercel.json` serves `dist/` and rewrites extensionless page URLs to Astro's HTML files
(for example, `/webinar` serves `webinar.html`). `cleanUrls` stays disabled because the project's
existing dashboard rewrite targets `.html` files; enabling its redirects would create a loop.
The repository rewrite also covers new pages without extending the dashboard's manual page list.
