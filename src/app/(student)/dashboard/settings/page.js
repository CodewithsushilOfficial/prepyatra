'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, LogOut, Palette, ShieldCheck } from 'lucide-react';
import { PageHeader, Card } from '@/components/shared/ui';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useToast } from '@/components/shared/feedback/ToastProvider';

const TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Singapore',
];

export default function StudentSettingsPage() {
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    fetch('/api/student/profile')
      .then((res) => res.json())
      .then((json) => {
        if (json.user?.timezone) setTimezone(json.user.timezone);
      })
      .catch(() => {});
  }, []);

  async function handleSaveTimezone(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timezone }),
      });
      if (!res.ok) throw new Error('Failed to save');
      addToast('Timezone preference saved', 'success');
    } catch {
      addToast('Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Settings"
        description="Manage your appearance, timezone for streak tracking, and session."
      />

      <Card className="p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center">
            <Palette className="h-4 w-4 text-[var(--pri)]" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--ink)]">Appearance</h2>
            <p className="text-xs text-[var(--mute)]">Switch between light and dark theme.</p>
          </div>
        </div>
        <ThemeToggle />
      </Card>

      <Card className="p-5">
        <form onSubmit={handleSaveTimezone} className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center">
              <Globe className="h-4 w-4 text-[var(--sun)]" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">Local Timezone</h2>
              <p className="text-xs text-[var(--mute)]">
                Used to calculate your daily streak and activity calendar accurately.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="h-10 flex-1 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--pri)]"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-5 rounded-lg bg-[var(--pri)] hover:bg-[var(--pri-hover)] text-black font-semibold text-xs transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Timezone'}
            </button>
          </div>
        </form>
      </Card>

      <Card className="p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center">
            <ShieldCheck className="h-4 w-4 text-[var(--danger)]" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--ink)]">Session</h2>
            <p className="text-xs text-[var(--mute)]">Sign out of your current PrepYatra session.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </Card>
    </div>
  );
}
