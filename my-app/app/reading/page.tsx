import type { Metadata } from 'next';
import { Colophon, RunningHead } from '@/components/Chrome';
import { Books } from '@/components/Lists';

export const metadata: Metadata = {
  title: 'Reading',
};

export default function Reading() {
  return (
    <main className="page">
      <RunningHead current="reading" />
      <div className="column">
        <h1 className="page-title">Reading</h1>
        <p className="page-intro">Books I&apos;ve read and would hand to a friend.</p>
        <Books />
      </div>
      <Colophon />
    </main>
  );
}
