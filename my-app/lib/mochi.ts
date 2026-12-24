import { person } from '@/content/site';

/** The card the profile repo's workflow redraws every six hours (see mochi/ at the repo root). */
const SOURCE = `https://raw.githubusercontent.com/${person.github}/${person.github}/main/mochi/mochi-light.svg`;
export const MOCHI_REFRESH = 60 * 60 * 6;

export type Mochi = { svg: string; label: string };

/** Mochi as he was last drawn, or null if GitHub can't be reached or the file isn't a plain SVG. */
export async function getMochi(): Promise<Mochi | null> {
  try {
    const response = await fetch(SOURCE, { next: { revalidate: MOCHI_REFRESH } });
    if (!response.ok) return null;
    const svg = await response.text();
    if (!svg.startsWith('<svg') || /<script|\son[a-z]+\s*=/i.test(svg)) return null;
    const label = svg.match(/<svg\b[^>]*\saria-label="([^"]*)"/)?.[1] ?? '';
    return { svg, label: unescape(label) };
  } catch {
    return null;
  }
}

function unescape(text: string) {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}
