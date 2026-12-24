import type { Metadata } from 'next';
import { Colophon, RunningHead } from '@/components/Chrome';
import { Ledger } from '@/components/Lists';
import { work } from '@/content/site';

export const metadata: Metadata = {
  title: 'Work',
};

export default function Work() {
  return (
    <main className="page">
      <RunningHead current="work" />
      <div className="column">
        <h1 className="page-title">Work</h1>
        <p className="page-intro">Where I&apos;ve worked and studied, most recent first.</p>
        <Ledger roles={work} />
      </div>
      <Colophon />
    </main>
  );
}
