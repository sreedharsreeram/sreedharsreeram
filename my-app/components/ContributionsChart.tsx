'use client';

import { useState, type PointerEvent } from 'react';
import { ORG_NAMES, OrgMark, type Org } from '@/components/OrgMark';

export type ChartDay = {
  date: string;
  row: number;
  column: number;
  label: string;
  fill: string;
  orgs: Partial<Record<Org, number>>;
};

const CELL = 10;
const GAP = 3;
const STEP = CELL + GAP;

/** The squares, and a note over whichever one the pointer is on: the day, and where the work went. */
export function ContributionsChart({ days, weeks, label }: { days: ChartDay[]; weeks: number; label: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const width = weeks * STEP - GAP;
  const height = 7 * STEP - GAP;
  const day = hover === null ? null : days[hover];

  const onPointerOver = (event: PointerEvent<SVGSVGElement>) => {
    const index = (event.target as Element).getAttribute('data-i');
    if (index !== null) setHover(Number(index));
  };

  // The note sits above the square, slid sideways so it stays inside the chart at either end.
  const across = day ? (day.column * STEP + CELL / 2) / width : 0;
  const orgs = day ? (Object.keys(day.orgs) as Org[]) : [];

  return (
    <div className="chart" onPointerLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} onPointerOver={onPointerOver}>
        {days.map((d, i) => (
          <rect key={d.date} data-i={i} x={d.column * STEP} y={d.row * STEP} width={CELL} height={CELL} rx={1.5} fill={d.fill} />
        ))}
        {day && (
          <rect
            className="chart-focus"
            x={day.column * STEP - 1}
            y={day.row * STEP - 1}
            width={CELL + 2}
            height={CELL + 2}
            rx={2.5}
          />
        )}
      </svg>
      {day && (
        <div
          className="chart-note"
          style={{ left: `${across * 100}%`, top: `${((day.row * STEP) / height) * 100}%`, translate: `${-across * 100}% 0` }}
        >
          {orgs.length > 0 && (
            <span className="chart-orgs">
              {orgs.map((org) => (
                <span key={org} className={org === 'aws' ? 'chart-org chart-org-aws' : 'chart-org chart-org-supermemory'}>
                  <OrgMark org={org} />
                  {/* AWS's logo already says its name; supermemory's mark needs the word beside it. */}
                  {org === 'aws' ? <span className="sr-only">{ORG_NAMES.aws}</span> : ORG_NAMES.supermemory}
                  <span className="chart-count">{day.orgs[org]}</span>
                </span>
              ))}
            </span>
          )}
          <span className="chart-day">{day.label.replace(/\.$/, '')}</span>
        </div>
      )}
    </div>
  );
}
