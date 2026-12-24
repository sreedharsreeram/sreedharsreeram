import { getMochi } from '@/lib/mochi';

export const revalidate = 21600; // six hours, as often as he's redrawn

/** Mochi's card, served from this site so it can be shown with an <img>. */
export async function GET() {
  const mochi = await getMochi();
  if (!mochi) return new Response('Mochi is away.', { status: 404 });
  return new Response(mochi.svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400',
      // He's only CSS and shapes: no scripts, nothing loaded from elsewhere.
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:",
    },
  });
}
