import Link from 'next/link';
import { OrgMark, type Org } from '@/components/OrgMark';
import type { Role } from '@/content/site';
import { elsewhere, reading } from '@/content/site';
import { formatDate, getAllPosts } from '@/lib/blogs';

function external(href: string) {
  return href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}

function span(role: Role) {
  if (role.end === undefined) return `Since ${role.start}`;
  if (role.end === role.start) return String(role.start);
  return `${role.start}–${role.end}`;
}

/**
 * A name as it's shown on Mochi's card: a logo and the name on a scrap of its own colour. `short`
 * is what's written beside the logo when the logo already says part of the name.
 */
export function Chip({
  org,
  href,
  name,
  short,
}: {
  org?: Org;
  href?: string;
  name: string;
  short?: string;
}) {
  const words = short ? (
    <>
      <span aria-hidden="true">{short}</span>
      <span className="sr-only">{name}</span>
    </>
  ) : (
    name
  );
  const inside = (
    <>
      {org && <OrgMark org={org} />}
      {words}
    </>
  );
  return href ? (
    <a href={href} className="org-chip" data-org={org} {...external(href)}>
      {inside}
    </a>
  ) : (
    <span className="org-chip" data-org={org}>
      {inside}
    </span>
  );
}

/** Career, most recent first. Years sit in the margin because this one is a sequence. */
export function Ledger({ roles }: { roles: Role[] }) {
  return (
    <ol className="ledger">
      {roles.map((role) => (
        <li key={role.place} className="ledger-entry">
          <p className="ledger-when">{span(role)}</p>
          <div>
            <h3 className="ledger-place">
              <Chip org={role.org} href={role.href} name={role.place} short={role.short} />
            </h3>
            {role.title && <p className="ledger-title">{role.title}</p>}
            {role.note && <p className="ledger-note">{role.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

type Piece = {
  key: string;
  href: string;
  headline: string;
  subtitle?: string;
  meta: string;
};

function allWriting(): Piece[] {
  const posts: Piece[] = getAllPosts().map((post) => ({
    key: post.slug,
    href: `/writing/${post.slug}`,
    headline: post.headline,
    subtitle: post.summary ?? post.subtitle,
    meta: formatDate(post.date, 'month'),
  }));
  const others: Piece[] = elsewhere.map((piece) => ({
    key: piece.href + piece.title,
    href: piece.href,
    headline: piece.title,
    subtitle: piece.subtitle,
    meta: piece.date ? `${piece.venue}, ${formatDate(piece.date, 'month')}` : piece.venue,
  }));
  return [...posts, ...others];
}

/** Essays and reports, set like a table of contents. */
export function Contents({ limit }: { limit?: number }) {
  const pieces = allWriting().slice(0, limit);
  return (
    <ol className="toc">
      {pieces.map((piece) => {
        const row = (
          <>
            <span className="toc-title">{piece.headline}</span>
            <span className="toc-leader" aria-hidden="true" />
            <span className="toc-meta">{piece.meta}</span>
          </>
        );
        return (
          <li key={piece.key} className="toc-entry">
            {piece.href.startsWith('/') ? (
              <Link href={piece.href} className="toc-row">
                {row}
              </Link>
            ) : (
              <a href={piece.href} className="toc-row" {...external(piece.href)}>
                {row}
              </a>
            )}
            {piece.subtitle && <p className="toc-note">{piece.subtitle}</p>}
          </li>
        );
      })}
    </ol>
  );
}

export function Books() {
  return (
    <ul className="books">
      {reading.map((book) => (
        <li key={book.title}>
          <i>{book.title}</i>, {book.author}
        </li>
      ))}
    </ul>
  );
}
