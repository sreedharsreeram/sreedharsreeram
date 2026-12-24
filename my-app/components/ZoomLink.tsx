'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { MouseEvent, ReactNode } from 'react';
import { leave } from '@/lib/zoom';

/**
 * A link on the home page that zooms into itself before going to its section. It zooms into the
 * element marked data-zoom-target inside it, or the whole link. Clicks with a modifier key, or
 * from someone who prefers less motion, go through as normal links.
 */
export function ZoomLink({
  href,
  className,
  label,
  children,
}: {
  href: string;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const router = useRouter();

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.currentTarget;
    const target = link.querySelector('[data-zoom-target]') ?? link;
    router.prefetch(href);
    if (leave(target, href, () => router.push(href))) event.preventDefault();
  };

  return (
    <Link href={href} className={className} aria-label={label} onClick={onClick}>
      {children}
    </Link>
  );
}
