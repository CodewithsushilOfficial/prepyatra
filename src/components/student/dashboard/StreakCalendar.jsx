'use client';

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Flame, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/shared/ui';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function StreakCalendar({
  dailyActivities = [],
  currentStreak = 0,
  longestStreak = 0,
  todayKey,
}) {
  const now = new Date();
  const [viewDate, setViewDate] = useState(new Date(now.getFullYear(), now.getMonth(), 1));

  const activeDateSet = useMemo(() => {
    const set = new Set();
    for (const d of dailyActivities) {
      if (d.solvedCount > 0) set.add(d.activityDate);
    }
    return set;
  }, [dailyActivities]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = viewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const todayActive = todayKey ? activeDateSet.has(todayKey) : false;

  function prevMonth() {
    setViewDate(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setViewDate(new Date(year, month + 1, 1));
  }

  return (
    <Card className="p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-(--sun)">
            <Flame className="h-3.5 w-3.5" />
            <span>Streak</span>
          </div>
          <span className="text-[11px] text-(--mute)">Best: {longestStreak}d</span>
        </div>

        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="p-1.5 rounded-lg border border-(--line) text-(--mute) hover:text-(--ink) hover:bg-(--bg-secondary) transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="text-sm font-bold text-(--ink)">{monthLabel}</span>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="p-1.5 rounded-lg border border-(--line) text-(--mute) hover:text-(--ink) hover:bg-(--bg-secondary) transition-colors"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
          {WEEKDAYS.map((wd) => (
            <span key={wd} className="text-[10px] font-semibold text-(--mute)">
              {wd}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-8" />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
              2,
              '0'
            )}`;
            const isActive = activeDateSet.has(key);
            const isToday = key === todayKey;

            return (
              <div
                key={key}
                className={`h-8 rounded-lg flex items-center justify-center text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-(--pri) text-black font-bold'
                    : isToday
                    ? 'border border-(--sun) text-(--sun) font-bold'
                    : 'text-(--mute) hover:bg-(--bg-secondary)'
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-(--line) flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <Flame className="h-3.5 w-3.5 text-(--sun)" />
          <span className="font-semibold text-(--ink)">{currentStreak} day streak</span>
        </div>
        <div className="flex items-center gap-1 text-[11px]">
          <CheckCircle2
            className={`h-3.5 w-3.5 ${todayActive ? 'text-(--pri)' : 'text-(--mute)'}`}
          />
          <span className={todayActive ? 'text-(--pri-t) font-medium' : 'text-(--mute)'}>
            {todayActive ? 'Done today' : 'Pending today'}
          </span>
        </div>
      </div>
    </Card>
  );
}
