'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

export default function StudentModulePage({
  title,
  description,
  moduleName,
  apiUrl,
  renderItem,
  emptyMessage = 'No published content available yet.',
}) {
  const endpoint = apiUrl || `/api/student/modules/${moduleName}`;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const url = search ? `${endpoint}?search=${encodeURIComponent(search)}` : endpoint;
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setItems(data.items || data.sheets || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpoint, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-(--ink)">{title}</h1>
          {description && <p className="text-sm text-(--mute) mt-1">{description}</p>}
        </div>

        <div className="relative">
          <Search className="h-3.5 w-3.5 text-(--mute) absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="h-9 w-56 rounded-lg border border-(--line) bg-(--panel) pl-8 pr-3 text-xs text-(--ink) focus:outline-none focus:border-(--pri)"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 rounded-xl border border-(--line) bg-(--panel)" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-(--line) bg-(--panel) p-10 text-center">
          <p className="text-sm font-medium text-(--ink)">{emptyMessage}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => renderItem(item))}
        </div>
      )}
    </div>
  );
}
