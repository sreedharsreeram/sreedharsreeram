'use client';

import { usePathname } from 'next/navigation';
import { useLayoutEffect } from 'react';
import { arrive } from '@/lib/zoom';

/** Finishes the home page's zoom on whichever section it went to, before that page is painted. */
export function Arrival() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    arrive(pathname);
  }, [pathname]);
  return null;
}
