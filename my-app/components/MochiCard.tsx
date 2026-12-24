import Image from 'next/image';
import { person } from '@/content/site';
import type { Mochi } from '@/lib/mochi';

/** Mochi's card, set on the page at a slight angle. He makes his entrance when it loads. */
export function MochiCard({ mochi }: { mochi: Mochi }) {
  return (
    <div className="mochi">
      <div className="mochi-float">
        <a
          href={`https://github.com/${person.github}`}
          className="mochi-card"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image src="/mochi.svg" alt={mochi.label} width={830} height={260} unoptimized priority />
        </a>
      </div>
    </div>
  );
}
