'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { History } from 'lucide-react';
import { PageHeader, Card, Badge, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

const FILTERS = ['ALL', 'SOLVED', 'ATTEMPTED', 'REVISION', 'BOOKMARKED'];

export default function ActivityHistoryPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetch('/api/analytics/student')
      .then((res) => res.json())
      .then((json) => {
        setActivities(json.recentActivity || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return activities;
    return activities.filter((a) => a.type === filter);
  }, [activities, filter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity History"
        description="Chronological log of your solved questions, attempts, and bookmarks."
        actions={
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  filter === f
                    ? 'bg-[var(--pri)] text-black border-[var(--pri)]'
                    : 'bg-[var(--panel)] text-[var(--mute)] border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        }
      />

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No activity found"
          description="Your recent learning activities will appear here once you start practicing."
          action={
            <Link
              href="/dashboard/dsa-sheets"
              className="inline-flex items-center rounded-lg bg-[var(--pri)] px-4 py-2 text-xs font-semibold text-black"
            >
              Browse DSA Sheets
            </Link>
          }
        />
      ) : (
        <Card className="divide-y divide-[var(--line)]">
          {filtered.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--ink)] truncate">{item.title}</p>
                <p className="text-xs text-[var(--mute)] mt-0.5">
                  {item.subtitle} • {new Date(item.timestamp).toLocaleString()}
                </p>
              </div>
              <Badge
                variant={
                  item.type === 'SOLVED'
                    ? 'primary'
                    : item.type === 'BOOKMARKED'
                    ? 'warning'
                    : 'default'
                }
              >
                {item.type}
              </Badge>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
