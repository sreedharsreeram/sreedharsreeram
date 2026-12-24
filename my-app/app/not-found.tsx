import Link from 'next/link';
import { Colophon, RunningHead } from '@/components/Chrome';

export default function NotFound() {
  return (
    <main className="page">
      <RunningHead />
      <div className="column">
        <h1 className="page-title">Not found</h1>
        <p className="page-intro">There&rsquo;s no page at this address.</p>
        <p className="section-more">
          <Link href="/">Go to the home page</Link>
        </p>
      </div>
      <Colophon />
    </main>
  );
}
