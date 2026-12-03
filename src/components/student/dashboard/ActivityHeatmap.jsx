'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/shared/ui';

const RANGES = [
  { key: '7d', label: '7 Days', days: 7 },
  { key: '30d', label: '30 Days', days: 30 },
  { key: '3m', label: '3 Months', days: 90 },
  { key: '6m', label: '6 Months', days: 180 },
];

function getIntensityClass(count) {
  if (!count || count <= 0) return 'bg-[var(--bg-secondary)] border-[var(--line)]';
  if (count === 1) return 'bg-[var(--pri)]/30 border-[var(--pri)]/40';
  if (count <= 3) return 'bg-[var(--pri)]/55 border-[var(--pri)]/60';
  if (count <= 6) return 'bg-[var(--pri)]/80 border-[var(--pri)]';
  return 'bg-[var(--pri)] border-[var(--pri)]';
}

export default function ActivityHeatmap({ dailyActivities = [] }) {
  const [range, setRange] = useState('30d');
  const [hovered, setHovered] = useState(null);

  const activityMap = useMemo(() => {
    const map = new Map();
    for (const item of dailyActivities) {
      map.set(item.activityDate, item.solvedCount || 0);
    }
    return map;
  }, [dailyActivities]);

  const selectedDays = RANGES.find((r) => r.key === range)?.days || 30;

  const days = useMemo(() => {
    const list = [];
    const today = new Date();
    for (let i = selectedDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      list.push({
        date: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        count: activityMap.get(key) || 0,
      });
    }
    return list;
  }, [selectedDays, activityMap]);

  const totalSolvedInRange = useMemo(
    () => days.reduce((sum, d) => sum + d.count, 0),
    [days]
  );

  return (
    <Card className="p-5 flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--ink)]">Activity</h2>
          <p className="text-xs text-[var(--mute)] mt-0.5">
            {totalSolvedInRange} solved in the last {RANGES.find((r) => r.key === range)?.label.toLowerCase()}
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[var(--line)] bg-[var(--bg-secondary)] p-0.5 self-start sm:self-auto">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors ${
                range === r.key
                  ? 'bg-[var(--panel)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--mute)] hover:text-[var(--ink)]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex flex-wrap gap-1.5 min-w-[260px]">
          {days.map((day) => (
            <div
              key={day.date}
              onMouseEnter={() => setHovered(day)}
              onMouseLeave={() => setHovered(null)}
              className={`h-4 w-4 sm:h-4.5 sm:w-4.5 rounded-[4px] border transition-transform hover:scale-110 cursor-pointer ${getIntensityClass(
                day.count
              )}`}
              title={`${day.label}: ${day.count} solved`}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--mute)]">
        <div className="h-4">
          {hovered ? (
            <span>
              <strong className="text-[var(--ink)]">{hovered.label}</strong>: {hovered.count}{' '}
              {hovered.count === 1 ? 'question' : 'questions'} solved
            </span>
          ) : (
            <span>Hover over a day to inspect activity</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="h-3 w-3 rounded-[3px] border bg-[var(--bg-secondary)] border-[var(--line)]" />
          <span className="h-3 w-3 rounded-[3px] border bg-[var(--pri)]/30 border-[var(--pri)]/40" />
          <span className="h-3 w-3 rounded-[3px] border bg-[var(--pri)]/60 border-[var(--pri)]/60" />
          <span className="h-3 w-3 rounded-[3px] border bg-[var(--pri)] border-[var(--pri)]" />
          <span>More</span>
        </div>
      </div>
    </Card>
  );
}
