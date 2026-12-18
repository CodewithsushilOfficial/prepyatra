'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, GraduationCap } from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    college: '',
    branch: 'CSE',
    graduationYear: '2026',
    targetRole: 'SDE-1',
    bio: '',
  });
  const [saving, setSaving] = useState(false);

  async function handleFinish() {
    setSaving(true);
    try {
      await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          graduationYear: Number(form.graduationYear) || 2026,
        }),
      });
    } finally {
      setSaving(false);
      router.push('/dashboard');
    }
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#F5F5F5] flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-[15px] border border-[#26282E] bg-[#101010] p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-600/15 border border-orange-500/30 flex items-center justify-center text-orange-500">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Welcome to PrepYatra</h1>
              <p className="text-xs text-[#A1A1AA]">Step {step} of 2 · Personalize your workspace</p>
            </div>
          </div>
          <button onClick={() => router.push('/dashboard')} className="text-xs text-[#A1A1AA] hover:text-[#F5F5F5]">
            Skip
          </button>
        </div>

        {step === 1 ? (
          <div className="space-y-4">
            <div>
              <label className="text-xs text-[#A1A1AA]">College / University</label>
              <input value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" placeholder="e.g. IIT Delhi, NIT Trichy" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A1A1AA]">Branch</label>
                <input value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" placeholder="CSE" />
              </div>
              <div>
                <label className="text-xs text-[#A1A1AA]">Graduation Year</label>
                <input type="number" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" />
              </div>
            </div>
            <button onClick={() => setStep(2)} className="w-full py-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-xs text-[#A1A1AA]">Target Role</label>
              <select value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm">
                <option value="SDE-1">SDE-1 / Software Engineer</option>
                <option value="Frontend Engineer">Frontend Engineer</option>
                <option value="Backend Engineer">Backend Engineer</option>
                <option value="Full-Stack Engineer">Full-Stack Engineer</option>
                <option value="Data Engineer">Data / ML Engineer</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#A1A1AA]">Short Bio (Optional)</label>
              <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" placeholder="Preparing for 2026 placements..." />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setStep(1)} className="px-4 py-2.5 rounded-lg border border-[#26282E] text-sm">Back</button>
              <button onClick={handleFinish} disabled={saving} className="flex-1 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-sm font-medium disabled:opacity-50">
                {saving ? 'Saving...' : 'Complete Setup →'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
