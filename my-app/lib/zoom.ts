/**
 * The camera move between the home page and a section: it zooms into the link you chose, and
 * the section opens zoomed in on its title, then pulls back, the way the home page's intro does.
 */
const KEY = 'zoom-arrival';
const LEAVE_MS = 520;
const ARRIVE_MS = 820;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Where `point` sits inside the page's own box, as a transform-origin. */
function originAt(page: HTMLElement, x: number, y: number) {
  const box = page.getBoundingClientRect();
  return `${x - box.left}px ${y - box.top}px`;
}

function centre(element: Element) {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

/** Zoom the home page into `target`, then call `go`. Returns false if there's nothing to animate. */
export function leave(target: Element, href: string, go: () => void) {
  const page = document.querySelector<HTMLElement>('main.page');
  if (!page || reduced()) return false;
  const c = centre(target);
  const dx = window.innerWidth / 2 - c.x;
  const dy = window.innerHeight / 2 - c.y;
  page.style.transformOrigin = originAt(page, c.x, c.y);
  sessionStorage.setItem(KEY, JSON.stringify({ href, at: Date.now() }));
  const move = page.animate(
    [
      { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
      { opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) rotate(4deg) scale(6)`, opacity: 0 },
    ],
    { duration: LEAVE_MS, easing: 'cubic-bezier(0.55, 0, 0.8, 0.35)', fill: 'forwards' },
  );
  move.onfinish = go;
  return true;
}

/** If the home page just zoomed into this page, open it zoomed in on its title and pull back. */
export function arrive(pathname: string) {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return;
  sessionStorage.removeItem(KEY);
  let note: { href?: string; at?: number } = {};
  try {
    note = JSON.parse(raw);
  } catch {
    return;
  }
  if (note.href !== pathname || Date.now() - (note.at ?? 0) > 10000 || reduced()) return;

  const page = document.querySelector<HTMLElement>('main.page');
  const title = page?.querySelector('.page-title');
  if (!page || !title) return;
  const c = centre(title);
  const dx = window.innerWidth / 2 - c.x;
  const dy = window.innerHeight / 2 - c.y;
  page.style.transformOrigin = originAt(page, c.x, c.y);
  const move = page.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) rotate(-4deg) scale(5)`, opacity: 0 },
      { opacity: 1, offset: 0.3 },
      { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
    ],
    { duration: ARRIVE_MS, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' },
  );
  move.onfinish = () => {
    page.style.transformOrigin = '';
  };
}
