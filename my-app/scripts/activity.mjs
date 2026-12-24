// Writes content/activity.json: for each day of the last year, how many commits and pull requests
// went to each org the site knows. Only the org totals are kept, never repository names, so private
// work stays private. Run from my-app/ with GITHUB_TOKEN set, or with the GitHub CLI signed in:
//
//   node scripts/activity.mjs
//
// The token has to be able to see the org repositories, private ones included, or their days
// come out empty.
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const USER = 'sreedharsreeram';
const ORGS = { supermemoryai: 'supermemory', ASUCICREPO: 'aws' };
const TIME_ZONE = 'America/Phoenix'; // the days on the contribution chart are in this time zone

const token = process.env.GITHUB_TOKEN || execSync('gh auth token').toString().trim();
const day = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date(iso));

const query = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      commitContributionsByRepository(maxRepositories: 100) {
        repository { owner { login } }
        contributions(first: 100) { nodes { occurredAt commitCount } }
      }
      pullRequestContributionsByRepository(maxRepositories: 100) {
        repository { owner { login } }
        contributions(first: 100) { nodes { occurredAt } }
      }
    }
  }
}`;

async function ask(from, to) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'User-Agent': 'activity-script' },
    body: JSON.stringify({ query, variables: { login: USER, from: from.toISOString(), to: to.toISOString() } }),
  });
  const body = await response.json();
  if (!response.ok || body.errors) throw new Error(JSON.stringify(body.errors ?? body));
  return body.data.user.contributionsCollection;
}

const days = {};
const add = (date, org, n) => {
  days[date] ??= {};
  days[date][org] = (days[date][org] ?? 0) + n;
};

// A quarter at a time: no repository can have more than 100 days in one, so nothing needs paging.
const end = new Date();
for (let q = 0; q < 4; q++) {
  const to = new Date(end.getTime() - q * 92 * 864e5);
  const from = new Date(Math.max(to.getTime() - 92 * 864e5, end.getTime() - 366 * 864e5));
  const year = await ask(from, to);
  for (const { repository, contributions } of year.commitContributionsByRepository) {
    const org = ORGS[repository.owner.login];
    if (org) for (const node of contributions.nodes) add(day(node.occurredAt), org, node.commitCount);
  }
  for (const { repository, contributions } of year.pullRequestContributionsByRepository) {
    const org = ORGS[repository.owner.login];
    if (org) for (const node of contributions.nodes) add(day(node.occurredAt), org, 1);
  }
}

const sorted = Object.fromEntries(Object.keys(days).sort().map((date) => [date, days[date]]));
writeFileSync(new URL('../content/activity.json', import.meta.url), JSON.stringify({ days: sorted }, null, 1) + '\n');
const totals = Object.values(sorted).reduce((t, d) => {
  for (const [org, n] of Object.entries(d)) t[org] = (t[org] ?? 0) + n;
  return t;
}, {});
console.log(`${Object.keys(sorted).length} days`, totals);
