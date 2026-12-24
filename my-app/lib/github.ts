export type ContributionDay = {
  date: string;
  /** Day of the week, 0 = Sunday. */
  row: number;
  /** Week, oldest first. */
  column: number;
  /** GitHub's intensity bucket, 0 to 4. */
  level: number;
  /** GitHub's own description, e.g. "3 contributions on March 29th." */
  label: string;
};

export type ContributionYear = {
  total: string;
  days: ContributionDay[];
  weeks: number;
};

/**
 * Reads the public contribution calendar GitHub shows on a profile page.
 * No token needed; it includes private work if the profile is set to show it.
 * Refreshes twice a day. Returns null if GitHub can't be reached or the
 * markup changes, so the page can fall back to something else.
 */
export async function getContributions(username: string): Promise<ContributionYear | null> {
  try {
    const response = await fetch(`https://github.com/users/${username}/contributions`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; personal-site)' },
      next: { revalidate: 60 * 60 * 12 },
    });
    if (!response.ok) return null;
    const html = await response.text();

    const labels = new Map<string, string>();
    for (const match of html.matchAll(/for="(contribution-day-component-\d+-\d+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      labels.set(match[1], match[2].trim());
    }

    const days: ContributionDay[] = [];
    for (const match of html.matchAll(/<td\b[^>]*>/g)) {
      const tag = match[0];
      const date = tag.match(/data-date="([^"]+)"/)?.[1];
      const id = tag.match(/id="(contribution-day-component-(\d+)-(\d+))"/);
      const level = tag.match(/data-level="(\d)"/)?.[1];
      if (!date || !id || level === undefined) continue;
      days.push({
        date,
        row: Number(id[2]),
        column: Number(id[3]),
        level: Number(level),
        label: labels.get(id[1]) ?? date,
      });
    }
    if (days.length === 0) return null;

    const total =
      html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1] ??
      String(days.filter((day) => day.level > 0).length);

    return {
      total,
      days,
      weeks: Math.max(...days.map((day) => day.column)) + 1,
    };
  } catch {
    return null;
  }
}
