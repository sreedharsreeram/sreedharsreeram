import activity from '@/content/activity.json';
import { ContributionsChart, type ChartDay } from '@/components/ContributionsChart';
import type { Org } from '@/components/OrgMark';
import { getContributions } from '@/lib/github';

// The banner's colours, as Mochi's card paints them (a little warm grey in each), run across the
// year: blue, then teal, then violet. Busier days take more of the colour.
const PAINTS = ['#58b4f5', '#42b8b0', '#8f7dff'].map((c) => mix(c, '#b7a696', 0.2));
const PAPER = '#f6f7f9';
const PAPER_DEEP = '#e8ecf2';
const INK = '#15233f';
const LEVELS = [
  (c: string) => mix(PAPER_DEEP, c, 0.12), // no contributions: the year keeps its shape, faintly
  (c: string) => mix(PAPER, c, 0.38),
  (c: string) => mix(PAPER, c, 0.66),
  (c: string) => c,
  (c: string) => mix(c, INK, 0.38),
];

function mix(a: string, b: string, t: number) {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return (
    '#' +
    [0, 1, 2]
      .map((i) => Math.round(channel(a, i) * (1 - t) + channel(b, i) * t).toString(16).padStart(2, '0'))
      .join('')
  );
}

function along(t: number) {
  const x = Math.min(1, Math.max(0, t)) * (PAINTS.length - 1);
  const i = Math.min(PAINTS.length - 2, Math.floor(x));
  return mix(PAINTS[i], PAINTS[i + 1], x - i);
}

const orgsByDay = activity.days as Record<string, Partial<Record<Org, number>>>;

/** A year of GitHub contributions in the banner's colours. Hovering a day shows where the work went. */
export async function Contributions({ username }: { username: string }) {
  const year = await getContributions(username);
  if (!year) return null;

  const days: ChartDay[] = year.days.map((day) => ({
    date: day.date,
    row: day.row,
    column: day.column,
    label: day.label,
    fill: (LEVELS[day.level] ?? LEVELS[0])(along(day.column / Math.max(1, year.weeks - 1))),
    orgs: orgsByDay[day.date] ?? {},
  }));
  const profile = `https://github.com/${username}`;

  return (
    <figure className="contributions">
      <ContributionsChart days={days} weeks={year.weeks} label={`${year.total} contributions on GitHub in the last year`} />
      <figcaption className="contributions-caption">
        {year.total} contributions on{' '}
        <a href={profile} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>{' '}
        in the last year
      </figcaption>
    </figure>
  );
}
