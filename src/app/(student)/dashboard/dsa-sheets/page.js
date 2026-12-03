'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileSpreadsheet } from 'lucide-react';

export default function StudentDsaSheetsPage() {
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/sheets')
      .then((res) => res.json())
      .then((json) => {
        setSheets(json.sheets || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-(--mute)">
        <Link href="/dashboard" className="hover:text-(--ink) transition-colors">
          Preparation
        </Link>
        <span>&gt;</span>
        <span className="text-(--ink) font-medium">DSA Sheets</span>
      </nav>
      <div>
        <h1 className="font-display text-2xl font-extrabold text-(--ink)">DSA Sheets</h1>
        <p className="text-sm text-(--mute) mt-1">
          Curated problem sheets from top educators to help you master DSA
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-56 rounded-xl border border-(--line) bg-(--panel)" />
          ))}
        </div>
      ) : sheets.length === 0 ? (
        <div className="rounded-xl border border-(--line) bg-(--panel) p-8 text-center">
          <p className="text-sm text-(--mute)">
            No published sheets found. Ask your Admin to publish a sheet or import a CSV.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {sheets.map((sheet) => (
            <Link
              key={sheet.id}
              href={`/dashboard/dsa-sheets/${sheet.slug}`}
              className="group rounded-xl border border-(--line) bg-(--panel) overflow-hidden hover:border-(--pri) transition-colors flex flex-col"
            >
              <div className="aspect-video w-full bg-(--bg-secondary) border-b border-(--line) overflow-hidden flex items-center justify-center">
                {sheet.thumbnailUrl ? (
                  <img
                    src={sheet.thumbnailUrl}
                    alt={sheet.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-(--mute)">
                    <FileSpreadsheet className="h-8 w-8 text-(--pri)" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider">
                      {sheet.educator || 'DSA Sheet'}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-(--ink) group-hover:text-(--pri) transition-colors line-clamp-1">
                    {sheet.title}
                  </h2>
                  {(sheet.shortDesc || sheet.description) && (
                    <p className="mt-1 text-xs text-(--mute) line-clamp-2">
                      {sheet.shortDesc || sheet.description}
                    </p>
                  )}
                </div>
                <p className="mt-3 text-xs text-(--mute) flex items-center gap-1.5">
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  {sheet._count?.questions ?? 0} Problems
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
