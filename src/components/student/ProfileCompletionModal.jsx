'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { UserCheck, ArrowRight, X } from 'lucide-react';

export default function ProfileCompletionModal() {
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith('/dashboard/profile')) return;
    fetch('/api/student/profile/completion')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.showReminder) {
          setData(d);
          setOpen(true);
        }
      })
      .catch(() => {});
  }, []);

  if (!open || !data) return null;

  async function handleRemindLater() {
    setOpen(false);
    await fetch('/api/student/profile/reminder', { method: 'POST' }).catch(() => {});
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-[16px] border border-[#26282E] bg-[#101010] text-[#F5F5F5] p-6 space-y-5 relative">
        <button
          onClick={handleRemindLater}
          aria-label="Close"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F5F5F5]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#0D7F51]/20 border border-[#0D7F51]/40 flex items-center justify-center text-[#16A36A] shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Complete Your Profile!</h3>
            <p className="text-xs text-[#A1A1AA]">
              Profile Completion: <strong className="text-[#F5F5F5]">{data.completionPercentage}%</strong>
            </p>
          </div>
        </div>

        <p className="text-xs text-[#A1A1AA] leading-relaxed">
          Your PrepYatra profile is incomplete. Complete your profile to showcase your skills, academic background and career interests.
        </p>

        <div className="w-full h-2 rounded-full bg-[#26282E] overflow-hidden">
          <div
            className="h-full bg-[#16A36A] transition-all duration-300"
            style={{ width: `${data.completionPercentage}%` }}
          />
        </div>

        {data.missingFields?.length > 0 && (
          <div className="rounded-xl border border-[#26282E] bg-[#080808] p-3.5 space-y-1.5">
            <div className="text-[11px] font-semibold text-[#A1A1AA] uppercase">Missing</div>
            <ul className="text-xs text-[#F5F5F5] grid grid-cols-2 gap-1">
              {data.missingFields.slice(0, 6).map((f) => (
                <li key={f} className="truncate">• {f}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            onClick={() => {
              setOpen(false);
              router.push('/dashboard/profile');
            }}
            className="flex-1 py-2.5 px-4 rounded-lg bg-[#0D7F51] hover:bg-[#16A36A] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition"
          >
            Complete My Profile <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleRemindLater}
            className="py-2.5 px-4 rounded-lg border border-[#26282E] text-xs font-medium text-[#A1A1AA] hover:text-[#F5F5F5]"
          >
            Remind Me Later
          </button>
        </div>
      </div>
    </div>
  );
}
