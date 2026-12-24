import type { Metadata } from 'next';
import { Colophon, RunningHead } from '@/components/Chrome';
import { Contents } from '@/components/Lists';

export const metadata: Metadata = {
  title: 'Writing',
};

export default function Writing() {
  return (
    <main className="page">
      <RunningHead current="writing" />
      <div className="column">
        <h1 className="page-title">Writing</h1>
        <p className="page-intro">
          Essays on how things work, and reports from the research I do at work.
        </p>
        <Contents />
      </div>
      <Colophon />
    </main>
  );
}
