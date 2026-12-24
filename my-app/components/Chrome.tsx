import Link from 'next/link';
import { person } from '@/content/site';

type Section = 'work' | 'projects' | 'writing' | 'photographs' | 'reading';

/**
 * The site's pages, in the order they're listed everywhere. Projects and Photographs aren't listed
 * while they're being reworked.
 */
export const sections: { id: Section; label: string; href: string }[] = [
  { id: 'work', label: 'Work', href: '/work' },
  { id: 'writing', label: 'Writing', href: '/writing' },
  { id: 'reading', label: 'Reading', href: '/reading' },
];

/** The small header on every page except the home page. */
export function RunningHead({ current }: { current?: Section }) {
  return (
    <header className="running-head">
      <Link href="/" className="running-name">
        Home
      </Link>
      <nav className="site-nav" aria-label="Site">
        {sections.map((section) => (
          <Link
            key={section.id}
            href={section.href}
            aria-current={section.id === current ? 'page' : undefined}
          >
            {section.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function Colophon() {
  return (
    <footer className="colophon">
      <nav className="colophon-links" aria-label="Elsewhere">
        {person.links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            {...(link.href.startsWith('http')
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
