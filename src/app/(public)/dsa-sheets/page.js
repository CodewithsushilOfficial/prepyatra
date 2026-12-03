'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';

export default function PublicDsaSheetsPage() {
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
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 mx-auto max-w-6xl px-6 py-16 w-full">
        <h1 className="font-display text-3xl font-extrabold">
          Curated <span className="text-[var(--pri)]">DSA Sheets</span>
        </h1>
        <p className="mt-2 text-sm text-[var(--mute)]">
          Explore structured sheets managed in PrepYatra-DB. Sign in to track your progress.
        </p>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-36 rounded-xl border border-[var(--line)] bg-[var(--panel)]" />
            ))}
          </div>
        ) : sheets.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-8 text-center">
            <p className="text-sm text-[var(--mute)]">
              No published sheets yet. Connect PostgreSQL and seed or publish sheets from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {sheets.map((sheet) => (
              <Link
                key={sheet.id}
                href={`/dashboard/dsa-sheets/${sheet.slug}`}
                className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 hover:border-[var(--pri)] transition-colors"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--pri-t)]">
                  {sheet.category?.name}
                </span>
                <h2 className="mt-2 font-display text-lg font-bold text-[var(--ink)]">
                  {sheet.title}
                </h2>
                <p className="mt-1.5 text-sm text-[var(--mute)] line-clamp-2">
                  {sheet.description || 'Structured placement preparation sheet.'}
                </p>
                <p className="mt-4 text-xs font-medium text-[var(--mute)]">
                  {sheet._count?.questions || 0} published questions
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
