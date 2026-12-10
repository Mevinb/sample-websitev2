// Site-wide motion layer: Lenis smooth scroll synced with GSAP ScrollTrigger,
// scroll reveals, axis-line draws, split-line headings, word scrubs and animated disclosures.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export { gsap, ScrollTrigger, SplitText };

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

export function scrollToTarget(target: number | string | HTMLElement, opts: { immediate?: boolean; duration?: number } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { offset: 0, immediate: opts.immediate, duration: opts.duration ?? 1.6 });
    return;
  }
  const y =
    typeof target === 'number'
      ? target
      : (typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target)?.getBoundingClientRect().top! + window.scrollY;
  window.scrollTo({ top: y, behavior: opts.immediate || reducedMotion ? 'auto' : 'smooth' });
}

function initLenis() {
  if (reducedMotion) return;
  lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true,
    anchors: true, // offset comes from html { scroll-padding-top }
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function initReveals() {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    const step = Number(group.dataset.revealGroup) || 90;
    group.querySelectorAll<HTMLElement>(':scope [data-reveal]').forEach((el, i) => {
      el.style.setProperty('--reveal-delay', `${i * step}ms`);
    });
  });
  if (reducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
  );
  items.forEach((el) => io.observe(el));
}

function initAxisLines() {
  if (reducedMotion) return;
  document.querySelectorAll<HTMLElement>('[data-axis]').forEach((el) => {
    gsap.fromTo(
      el,
      { '--axis-progress': 0 },
      {
        '--axis-progress': 1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 45%', scrub: 0.6 },
      },
    );
  });
}

// aria-label is only valid on headings; other elements keep their real text nodes for assistive tech.
const ariaMode = (el: HTMLElement) => (/^H[1-6]$/.test(el.tagName) ? 'auto' : 'none');

function initSplitHeadings() {
  if (reducedMotion) return;
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      aria: ariaMode(el),
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 110,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      },
    });
  });
}

function initWordScrub() {
  document.querySelectorAll<HTMLElement>('[data-scrub-words]').forEach((el) => {
    if (reducedMotion) return;
    const split = SplitText.create(el, { type: 'words', wordsClass: 'scrub-word', aria: ariaMode(el) });
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.05,
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.5 },
      },
    );
  });
}

function initDisclosures() {
  document.querySelectorAll<HTMLDetailsElement>('details[data-disclosure]').forEach((details) => {
    const summary = details.querySelector<HTMLElement>(':scope > summary');
    const body = details.querySelector<HTMLElement>(':scope > .disclosure-body');
    if (!summary || !body) return;

    const close = (el: HTMLDetailsElement) => {
      const b = el.querySelector<HTMLElement>(':scope > .disclosure-body');
      if (!b || !el.open) return;
      if (reducedMotion) {
        el.open = false;
        return;
      }
      gsap.fromTo(
        b,
        { height: b.offsetHeight },
        {
          height: 0,
          duration: 0.6,
          ease: 'expo.inOut',
          onComplete: () => {
            el.open = false;
            gsap.set(b, { clearProps: 'height' });
            ScrollTrigger.refresh();
          },
        },
      );
    };

    summary.addEventListener('click', (e) => {
      e.preventDefault();
      if (details.open) {
        close(details);
        return;
      }
      const group = details.dataset.group;
      if (group) {
        document
          .querySelectorAll<HTMLDetailsElement>(`details[data-disclosure][data-group="${group}"]`)
          .forEach((other) => other !== details && close(other));
      }
      details.open = true;
      details.dispatchEvent(new CustomEvent('disclosure:open', { bubbles: true }));
      if (reducedMotion) return;
      gsap.fromTo(
        body,
        { height: 0 },
        {
          height: body.scrollHeight,
          duration: 0.8,
          ease: 'expo.out',
          onComplete: () => {
            gsap.set(body, { clearProps: 'height' });
            ScrollTrigger.refresh();
          },
        },
      );
    });
  });
}

let started = false;
export function initMotion() {
  if (started) return;
  started = true;
  initLenis();
  initReveals();
  initAxisLines();
  initSplitHeadings();
  initWordScrub();
  initDisclosures();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
