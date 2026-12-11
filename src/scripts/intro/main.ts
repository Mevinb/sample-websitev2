// Cinematic intro orchestrator: scroll timeline (GSAP ScrollTrigger, scrubbed) → scene uniforms + DOM narration.
// Three.js is loaded lazily so the narration, poster and hero are interactive immediately.
import { gsap, ScrollTrigger, SplitText, scrollToTarget } from '@/scripts/motion';
import type { IntroScene, IntroState } from './scene';

const SEEN_KEY = 'pa-intro-seen';
const END = 100; // timeline length in "units"; camera keyframes use the same scale
const HERO_AT = 90; // hero frame starts here
const CHAPTERS = [8, 30, 52, 74];

export function initIntro() {
  const root = document.querySelector<HTMLElement>('[data-intro-root]');
  if (!root) return;
  const html = document.documentElement;

  root.querySelector('[data-intro-replay]')?.addEventListener('click', () => {
    try {
      sessionStorage.removeItem(SEEN_KEY);
    } catch {
      /* ignore */
    }
    if (html.dataset.intro === 'cinematic') scrollToTarget(0, { duration: 2.4 });
    else location.href = '/?intro=1';
  });

  if (html.dataset.intro !== 'cinematic') return;
  initCinematic(root, html);
}

function initCinematic(root: HTMLElement, html: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-intro-stage]')!;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-intro-canvas]')!;
  const ignite = root.querySelector<HTMLElement>('[data-intro-ignite]')!;
  const acts = [...root.querySelectorAll<HTMLElement>('[data-intro-act]')];
  const counter = root.querySelector<HTMLElement>('[data-intro-counter]')!;
  const counterValue = root.querySelector<HTMLElement>('[data-counter-value]')!;
  const hero = root.querySelector<HTMLElement>('[data-intro-hero]')!;
  const heroTitle = root.querySelector<HTMLElement>('[data-hero-title]')!;
  const heroItems = [...hero.querySelectorAll<HTMLElement>('[data-hero-item]')];
  const topbar = root.querySelector<HTMLElement>('[data-intro-topbar]')!;
  const rail = root.querySelector<HTMLElement>('[data-intro-rail]')!;
  const railFill = root.querySelector<HTMLElement>('[data-rail-fill]')!;
  const barFill = root.querySelector<HTMLElement>('[data-bar-fill]')!;
  const chapterBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-rail-chapter]')];

  const state: IntroState = {
    cam: 0,
    t0: 0,
    t1: 0,
    t2: 0,
    t3: 0,
    axisDraw: 0,
    axisAlpha: 1,
    latticeDraw: 0,
    latticeAlpha: 0,
    buildDraw: 0,
    buildAlpha: 0,
    dim: 1,
  };

  /* ------------------------------------------------ narration helpers */
  const splits: SplitText[] = [];
  const splitWords = (el: HTMLElement) => {
    const split = SplitText.create(el, { type: 'words', mask: 'words' });
    splits.push(split);
    return split.words as HTMLElement[];
  };

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: root,
      start: 'top top',
      // A short screen can need a taller hero. Finish before the stage scrolls away,
      // leaving the rest of that hero reachable with ordinary document scrolling.
      end: () => `+=${Math.max(1, root.offsetHeight - stage.offsetHeight)}`,
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  });
  tl.to({}, { duration: END }, 0);

  const actIn = (el: HTMLElement, at: number) => {
    const kicker = el.querySelector<HTMLElement>('.act-kicker')!;
    const words = splitWords(el.querySelector<HTMLElement>('.act-title')!);
    const text = el.querySelector<HTMLElement>('.act-text')!;
    tl.set(el, { autoAlpha: 1, y: 0 }, at);
    tl.fromTo(kicker, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1.6, ease: 'power2.out', immediateRender: false }, at);
    tl.fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: 2.2, stagger: 0.12, ease: 'power3.out', immediateRender: false }, at + 0.2);
    tl.fromTo(text, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 2, ease: 'power2.out', immediateRender: false }, at + 1.2);
  };
  const actOut = (el: HTMLElement, at: number) => {
    tl.to(el, { autoAlpha: 0, y: -36, duration: 2.6, ease: 'power2.in' }, at);
  };

  /* ------------------------------------------------ timeline */
  // Ignition
  tl.to(ignite, { autoAlpha: 0, y: -24, duration: 4, ease: 'power2.in' }, 2);
  tl.to(state, { t0: 1, duration: 9 }, 7);
  tl.to(state, { axisAlpha: 0, duration: 7 }, 13);

  // Act I — field
  actIn(acts[0], 14);
  actOut(acts[0], 26);

  // Act II — blueprint
  tl.to(state, { t1: 1, duration: 9 }, 29);
  tl.to(state, { latticeAlpha: 1, duration: 3 }, 30);
  tl.to(state, { latticeDraw: 1, duration: 11 }, 31);
  tl.to(state, { buildAlpha: 1, duration: 2 }, 34);
  tl.to(state, { buildDraw: 1, duration: 10 }, 34);
  actIn(acts[1], 35);
  actOut(acts[1], 48);

  // Act III — capital
  tl.to(state, { t2: 1, duration: 10 }, 51);
  tl.to(state, { latticeAlpha: 0.35, duration: 5 }, 51);
  tl.to(state, { buildAlpha: 0, duration: 4 }, 51);
  actIn(acts[2], 55);
  tl.set(counter, { autoAlpha: 1 }, 55);
  tl.fromTo(counter, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 2, ease: 'power2.out', immediateRender: false }, 55);
  const money = { v: 0 };
  tl.to(
    money,
    {
      v: 2,
      duration: 10,
      ease: 'power1.inOut',
      onUpdate: () => {
        counterValue.textContent = money.v.toFixed(2);
      },
    },
    56,
  );
  actOut(acts[2], 69);
  tl.to(counter, { autoAlpha: 0, y: -30, duration: 2.6, ease: 'power2.in' }, 69);

  // Act IV — axis mark
  tl.to(state, { t3: 1, duration: 11 }, 73);
  tl.to(state, { latticeAlpha: 0, duration: 4 }, 73);
  actIn(acts[3], 79);
  actOut(acts[3], 87);

  // Handoff to hero
  tl.to(state, { dim: 0.62, duration: 6 }, 89);
  tl.to([topbar, rail], { autoAlpha: 0, duration: 3 }, 86);
  tl.set(hero, { autoAlpha: 1 }, HERO_AT);
  const heroWords = splitWords(heroTitle);
  tl.fromTo(heroItems[0], { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 2, ease: 'power2.out', immediateRender: false }, HERO_AT);
  tl.fromTo(heroWords, { yPercent: 110 }, { yPercent: 0, duration: 2.4, stagger: 0.1, ease: 'power3.out', immediateRender: false }, HERO_AT + 0.3);
  heroItems.slice(1).forEach((el, i) => {
    tl.fromTo(el, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 2, ease: 'power2.out', immediateRender: false }, HERO_AT + 1.6 + i * 0.6);
  });
  gsap.set([heroItems, heroWords], { autoAlpha: 0 });
  gsap.set(heroWords, { autoAlpha: 1, yPercent: 110 });

  /* ------------------------------------------------ progress UI + state flags */
  let lastChapter = -1;
  let seen = false;
  const onProgress = () => {
    const t = tl.time();
    const fill = gsap.utils.clamp(0, 1, (t - CHAPTERS[0]) / (HERO_AT - 2 - CHAPTERS[0]));
    railFill.style.transform = `scaleY(${fill})`;
    barFill.style.transform = `scaleX(${fill})`;
    const ch = t < CHAPTERS[0] ? -1 : CHAPTERS.findLastIndex((c) => t >= c);
    if (ch !== lastChapter) {
      chapterBtns.forEach((b, i) => {
        b.classList.toggle('is-active', i === ch);
        if (i === ch) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      lastChapter = ch;
    }
    if (t < HERO_AT - 2) html.setAttribute('data-intro-active', '');
    else html.removeAttribute('data-intro-active');
    if (!seen && t >= HERO_AT) {
      seen = true;
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {
        /* ignore */
      }
    }
  };
  tl.eventCallback('onUpdate', onProgress);
  onProgress();

  const scrollToTime = (t: number, duration = 1.8) => {
    const st = tl.scrollTrigger!;
    scrollToTarget(st.start + (st.end - st.start) * (t / END), { duration });
  };
  root.querySelector('[data-intro-skip]')?.addEventListener('click', () => scrollToTime(END - 3, 2.2));
  chapterBtns.forEach((b) => b.addEventListener('click', () => scrollToTime(Number(b.dataset.at) + 6)));

  /* ------------------------------------------------ WebGL scene (lazy) */
  let scene: IntroScene | null = null;
  let visible = true;
  let running = false;
  let failed = false;
  let resizeObserver: ResizeObserver | null = null;
  let intersectionObserver: IntersectionObserver | null = null;
  const clock = { start: performance.now() };

  const fail = () => {
    if (failed) return;
    failed = true;
    const previousHeight = root.offsetHeight;
    const introTop = root.getBoundingClientRect().top + window.scrollY;
    const previousScroll = window.scrollY;
    root.classList.add('intro-no-gl');
    root.classList.remove('intro-gl-ready');
    running = false;
    gsap.ticker.remove(tick);
    gsap.killTweensOf(state);
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    scene?.dispose();
    scene = null;
    // Complete and remove the narration so a failed renderer cannot leave a long,
    // empty introduction with its only useful links hidden.
    tl.progress(1);
    tl.scrollTrigger?.kill();
    tl.kill();
    splits.forEach((split) => split.revert());
    gsap.set([hero, ...heroItems], { clearProps: 'opacity,visibility,transform' });
    html.dataset.intro = 'static';
    html.dataset.introReason = 'webgl';
    html.removeAttribute('data-intro-active');
    ScrollTrigger.refresh();
    const target = previousScroll >= introTop + previousHeight
      ? previousScroll - (previousHeight - root.offsetHeight)
      : Math.min(previousScroll, introTop);
    scrollToTarget(target, { immediate: true });
  };

  const resize = () => {
    if (!scene) return;
    const r = stage.getBoundingClientRect();
    scene.resize(Math.max(1, r.width), Math.max(1, r.height));
  };

  const tick = () => {
    if (!scene || !running || !visible || document.hidden) return;
    state.cam = tl.time();
    scene.update(state, (performance.now() - clock.start) / 1000);
    scene.render();
  };

  Promise.all([import('./scene'), loadMarkSample('/intro/mark-sample.png')])
    .then(([{ IntroScene: Scene, detectTier }, markSample]) => {
      try {
        scene = new Scene(canvas, detectTier(), markSample);
      } catch (err) {
        console.warn('[intro] WebGL unavailable, using static art.', err);
        fail();
        return;
      }
      scene.onContextLost = fail;
      resize();
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(stage);
      running = true;
      gsap.ticker.add(tick);
      // Ignition: draw the axis out of the point (time-based, before any scroll).
      gsap.to(state, { axisDraw: 1, duration: 2.4, ease: 'expo.inOut', delay: 0.15 });
      requestAnimationFrame(() => !failed && root.classList.add('intro-gl-ready'));

      if (matchMedia('(pointer: fine)').matches) {
        window.addEventListener(
          'pointermove',
          (e) => scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1),
          { passive: true },
        );
      }
      intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) scene?.resetTiming();
      });
      intersectionObserver.observe(root);
      document.addEventListener('visibilitychange', () => !document.hidden && scene?.resetTiming());
    })
    .catch((err) => {
      console.warn('[intro] failed to load scene', err);
      fail();
    });

  // Fonts change line breaks in the split headings → recompute trigger positions once ready.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/** Reads the logo mark's opaque pixels as [x, y, luminance] triplets (x/y normalised to -0.5..0.5). */
async function loadMarkSample(url: string): Promise<Float32Array | null> {
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, w, h).data;
    const size = Math.max(w, h);
    const out: number[] = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (data[i + 3] < 140) continue;
        const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        out.push((x - w / 2) / size, (y - h / 2) / size, lum);
      }
    }
    return out.length ? new Float32Array(out) : null;
  } catch {
    return null;
  }
}
