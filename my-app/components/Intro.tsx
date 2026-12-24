'use client';

import { useLayoutEffect } from 'react';

// The camera's three moves, in milliseconds.
const BUILD = 1400; // close in on the chart, tilted, following the year as it's laid
const HOLD = 200; // a beat on the finished year
const PULL = 1200; // pull back and rise to the top of the page as the site appears around it
const PULL_WIDE = 1600; // on small screens: pull back past the whole page, then settle at the top
const POP = 260; // how long one day's square takes to settle
const FILL = BUILD - POP; // the last square lands as the build ends
const TILT = (-6 * Math.PI) / 180;

type Square = { x: number; y: number; w: number; h: number; fill: string; at: number };
type View = { z: number; angle: number; cx: number; cy: number; opacity: number };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const overshoot = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const between = (a: number, b: number, t: number) => a + (b - a) * t;
const zoom = (a: number, b: number, t: number) => Math.exp(between(Math.log(a), Math.log(b), t));

/**
 * Each time the home page opens, the year of GitHub contributions is laid square by square,
 * seen up close; then the camera pulls back out of the chart and up to the top of the page.
 * Any click, scroll or key skips it, and it never plays for people who prefer less motion.
 *
 * The squares are drawn on a canvas so they stay sharp up close. The page and the canvas are
 * moved together, frame by frame, from one clock, so the squares can't drift off the chart.
 */
export function Intro() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const page = document.querySelector<HTMLElement>('main.page');
    const chart = document.querySelector<SVGSVGElement>('.contributions .chart > svg');
    if (!page || !chart || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.remove('intro-pending');
      return;
    }

    let stop: (() => void) | null = null;
    let cancelled = false;
    // Measure once the fonts are in, so the text can't reflow and move the chart afterwards.
    document.fonts.ready.then(() => {
      if (!cancelled) stop = play(root, page, chart);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return null;
}

function play(root: HTMLElement, page: HTMLElement, chart: SVGSVGElement) {
  const restoration = history.scrollRestoration;
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  // Everything is measured once, with the page at rest and scrolled to the top.
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const origin = page.getBoundingClientRect();
  const box = chart.getBoundingClientRect();
  const scale = box.width / chart.viewBox.baseVal.width;
  const rects = Array.from(chart.querySelectorAll('rect'));
  const order = rects
    .map((rect, i) => ({ i, x: rect.x.baseVal.value, y: rect.y.baseVal.value }))
    .sort((a, b) => a.x - b.x || a.y - b.y);
  const squares: Square[] = new Array(rects.length);
  order.forEach(({ i }, n) => {
    const rect = rects[i];
    squares[i] = {
      x: box.left + rect.x.baseVal.value * scale,
      y: box.top + rect.y.baseVal.value * scale,
      w: rect.width.baseVal.value * scale,
      h: rect.height.baseVal.value * scale,
      fill: getComputedStyle(rect).fill,
      at: (FILL * n) / Math.max(1, rects.length - 1),
    };
  });
  const weeks = new Set(order.map((o) => o.x)).size || 1;

  // How close the camera starts: a dozen or so weeks across the screen, all seven days in view.
  const fit = Math.min((vw * 0.86) / box.width, (vh * 0.6) / box.height);
  const close = Math.max(
    fit * 1.5,
    Math.min(vw / ((vw >= 700 ? 13 : 6) * (box.width / weeks)), (vh * 0.75) / box.height),
  );
  const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  const startX = box.left + vw / 2 / close; // the year's first week at the left edge
  // Where the chart is already nearly full width (phones), pulling back to normal size is barely a
  // zoom, so the camera pulls back further, until the whole page is in view, then comes in to the top.
  const height = document.documentElement.scrollHeight;
  const overview = fit < 1.5 ? Math.min(fit * 0.7, (vh * 0.92) / height) : 0;
  const pull = overview ? PULL_WIDE : PULL;
  const total = BUILD + HOLD + pull;

  const view = (t: number): View => {
    if (t < BUILD) {
      const e = inOut(t / BUILD);
      return { z: zoom(close, fit, e), angle: TILT * (1 - e), cx: between(startX, middle.x, e), cy: middle.y, opacity: 0 };
    }
    if (t < BUILD + HOLD) return { z: fit, angle: 0, cx: middle.x, cy: middle.y, opacity: 0 };
    const p = (t - BUILD - HOLD) / pull;
    if (overview) {
      const out = inOut(clamp(p / 0.5));
      const settle = inOut(clamp((p - 0.5) / 0.5));
      return {
        z: p < 0.5 ? zoom(fit, overview, out) : zoom(overview, 1, settle),
        angle: 0,
        cx: p < 0.5 ? between(middle.x, vw / 2, out) : vw / 2,
        cy: p < 0.5 ? between(middle.y, height / 2, out) : between(height / 2, vh / 2, settle),
        opacity: inOut(clamp(p / 0.4)),
      };
    }
    const e = inOut(p);
    const rise = inOut(clamp((p - 0.1) / 0.9)); // the zoom leads, the climb follows
    return {
      z: zoom(fit, 1, e),
      angle: 0,
      cx: between(middle.x, vw / 2, rise),
      cy: between(middle.y, vh / 2, rise),
      opacity: inOut(clamp(p / 0.6)),
    };
  };

  // screen = centre of the screen + camera × (point − what the camera looks at)
  const matrix = ({ z, angle, cx, cy }: View) => {
    const a = z * Math.cos(angle);
    const b = z * Math.sin(angle);
    return { a, b, c: -b, d: a, e: vw / 2 - (a * cx - b * cy), f: vh / 2 - (b * cx + a * cy) };
  };

  const canvas = document.createElement('canvas');
  canvas.className = 'intro-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(vw * ratio);
  canvas.height = Math.round(vh * ratio);
  document.body.appendChild(canvas);
  const context = canvas.getContext('2d');

  // Mochi makes his entrance as the page comes into view, not unseen while it was hidden: a fresh
  // copy of his card starts its animation over. It's fetched now so it's ready by then.
  const mochi = document.querySelector<HTMLImageElement>('.mochi-card img');
  const fresh = mochi ? `/mochi.svg?entrance=${Date.now()}` : '';
  if (fresh) new Image().src = fresh;
  let entered = false;
  const enter = () => {
    if (mochi && fresh && !entered) {
      entered = true;
      mochi.src = fresh;
    }
  };

  chart.style.visibility = 'hidden';
  page.style.transformOrigin = '0 0';
  page.style.opacity = '0';
  root.classList.remove('intro-pending');

  // The clock: an animation with nothing to animate, so it can be finished, paused or sought.
  const clock = page.animate([], { duration: total, fill: 'forwards' });

  let frame = 0;
  let pulling = false;
  const draw = () => {
    const t = Math.min(total, Number(clock.currentTime ?? total));
    const v = view(t);
    const m = matrix(v);

    // The page only shows once the camera pulls back; until then it stays put, out of sight.
    if (t >= BUILD + HOLD) {
      if (!pulling) {
        pulling = true;
        page.style.willChange = 'transform, opacity'; // painted once at this size, then only moved
        enter();
      }
      // The page is transformed about its own corner, so shift the camera into its coordinates.
      const e = m.e + m.a * origin.left + m.c * origin.top - origin.left;
      const f = m.f + m.b * origin.left + m.d * origin.top - origin.top;
      page.style.transform = `matrix(${m.a}, ${m.b}, ${m.c}, ${m.d}, ${e}, ${f})`;
      page.style.opacity = String(v.opacity);
    }

    if (context) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(m.a * ratio, m.b * ratio, m.c * ratio, m.d * ratio, m.e * ratio, m.f * ratio);
      for (const square of squares) {
        const p = clamp((t - square.at) / POP);
        if (p <= 0) continue;
        const s = overshoot(p);
        const w = square.w * s;
        const h = square.h * s;
        context.globalAlpha = clamp(p * 2);
        context.fillStyle = square.fill;
        const x = square.x + (square.w - w) / 2;
        const y = square.y + (square.h - h) / 2 - (1 - p) * square.h * 0.6;
        context.beginPath();
        // The same rounded corners as the chart's squares, so the hand-over at the end is seamless.
        if (context.roundRect) context.roundRect(x, y, w, h, w * 0.15);
        else context.rect(x, y, w, h);
        context.fill();
      }
    }
    frame = requestAnimationFrame(draw);
  };
  draw();

  const skip = () => clock.finish();
  const events = ['pointerdown', 'wheel', 'keydown', 'touchstart'] as const;
  events.forEach((name) => window.addEventListener(name, skip, { passive: true }));

  const end = () => {
    cancelAnimationFrame(frame);
    events.forEach((name) => window.removeEventListener(name, skip));
    clock.cancel();
    canvas.remove();
    page.style.transform = '';
    page.style.transformOrigin = '';
    page.style.opacity = '';
    page.style.willChange = '';
    chart.style.visibility = '';
    enter();
    history.scrollRestoration = restoration;
    root.classList.remove('intro-pending');
  };
  clock.onfinish = end;
  return end;
}
