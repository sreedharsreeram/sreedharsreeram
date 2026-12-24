/**
 * Everything on the site that isn't a long-form essay lives here.
 * Essays are Markdown files in content/blogs.
 */

import type { Org } from '@/components/OrgMark';

export const person = {
  name: 'Sreeram Sreedhar',
  place: 'Tempe, Arizona',
  github: 'sreedharsreeram',
  links: [
    { label: 'Email', href: 'mailto:ssreedh9@asu.edu' },
    { label: 'X', href: 'https://x.com/_ssreeram09' },
    { label: 'GitHub', href: 'https://github.com/sreedharsreeram' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/sreeram-sreedhar' },
  ],
};

export type Role = {
  place: string;
  /** Whose logo goes on the place's chip. */
  org?: Org;
  /** The words beside the logo, when the logo already says part of the name. */
  short?: string;
  href?: string;
  title?: string;
  start: number;
  /** Leave out for a role that's ongoing. */
  end?: number;
  note?: string;
};

export const work: Role[] = [
  {
    place: 'AWS Cloud Innovation Center at ASU',
    org: 'aws',
    short: 'Cloud Innovation Center, ASU',
    href: 'https://smartchallenges.asu.edu/',
    title: 'Full-stack developer',
    start: 2025,
    note: 'Web apps for government agencies and nonprofits.',
  },
  {
    place: 'Supermemory',
    org: 'supermemory',
    short: 'supermemory',
    href: 'https://supermemory.ai',
    title: 'Researcher',
    start: 2025,
    note: 'Memory and context infrastructure for AI agents. Joined as a research intern working on retrieval, then stayed on to work on benchmarks and integrations.',
  },
  {
    place: 'Semantic Computing Lab, ASU',
    org: 'semantic',
    short: 'Semantic Computing Lab',
    href: 'https://projects.engineering.asu.edu/sudokn/',
    title: 'Research assistant',
    start: 2024,
    note: 'LLM agents that test web interfaces on their own. Before that, querying knowledge graphs for SUDOKN, which connects buyers with manufacturers.',
  },
  {
    place: 'Dell Technologies',
    org: 'dell',
    short: 'Technologies',
    title: 'Intern, Global Office of the CTO',
    start: 2025,
    end: 2025,
    note: 'Applied AI.',
  },
  {
    place: 'Arizona State University',
    org: 'asu',
    href: 'https://asu.edu',
    title: 'B.S. in Computer Science',
    start: 2023,
    end: 2027,
  },
];

/** Writing published somewhere other than this site. */
export type ExternalPiece = {
  title: string;
  subtitle?: string;
  href: string;
  venue: string;
  date?: string;
};

export const elsewhere: ExternalPiece[] = [
  {
    title: '#1 on MemoryBench',
    subtitle: 'How we made Supermemory the best in latency, quality and cost',
    href: 'https://supermemory.ai/research',
    venue: 'Supermemory research',
    date: '2025-11-01',
  },
];

export type Book = { title: string; author: string };

export const reading: Book[] = [
  { title: 'Inference Engineering', author: 'Philip Kiely' },
  { title: 'The Alchemist', author: 'Paulo Coelho' },
  { title: 'How to Win Friends and Influence People', author: 'Dale Carnegie' },
];
