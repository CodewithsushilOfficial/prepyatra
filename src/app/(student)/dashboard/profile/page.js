'use client';

import { useEffect, useState } from 'react';
import { Save, User } from 'lucide-react';
import { PageHeader, Card, CardGridSkeleton } from '@/components/shared/ui';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function StudentProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    college: '',
    branch: '',
    graduationYear: '',
    targetRole: '',
    bio: '',
    githubUrl: '',
    linkedinUrl: '',
    leetcodeUrl: '',
  });

  useEffect(() => {
    fetch('/api/student/profile')
      .then((res) => res.json())
      .then((json) => {
        const u = json.user;
        if (u) {
          setForm({
            name: u.name || '',
            email: u.email || '',
            college: u.studentProfile?.college || '',
            branch: u.studentProfile?.branch || '',
            graduationYear: u.studentProfile?.graduationYear || '',
            targetRole: u.studentProfile?.targetRole || '',
            bio: u.studentProfile?.bio || '',
            githubUrl: u.studentProfile?.githubUrl || '',
            linkedinUrl: u.studentProfile?.linkedinUrl || '',
            leetcodeUrl: u.studentProfile?.leetcodeUrl || '',
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        college: form.college || null,
        branch: form.branch || null,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
        targetRole: form.targetRole || null,
        bio: form.bio || null,
        githubUrl: form.githubUrl || null,
        linkedinUrl: form.linkedinUrl || null,
        leetcodeUrl: form.leetcodeUrl || null,
      };
      const res = await fetch('/api/student/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to save profile');
      addToast('Profile updated successfully', 'success');
    } catch {
      addToast('Could not update profile', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl">
        <PageHeader title="My Profile" description="Manage your personal and academic details." />
        <CardGridSkeleton count={2} />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="My Profile"
        description="Keep your academic and coding profile up to date."
      />

      <Card className="p-6">
        <div className="flex items-center gap-3 pb-5 mb-5 border-b border-[var(--line)]">
          <div className="h-12 w-12 rounded-full bg-[var(--pri)]/15 border border-[var(--pri)]/30 flex items-center justify-center">
            <User className="h-6 w-6 text-[var(--pri)]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--ink)]">{form.name || 'Student'}</p>
            <p className="text-xs text-[var(--mute)]">{form.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="Full Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              required
            />
            <Field label="Email" value={form.email} disabled />
            <Field
              label="College / University"
              value={form.college}
              onChange={(v) => setForm({ ...form, college: v })}
              placeholder="e.g. IIT Delhi"
            />
            <Field
              label="Branch / Course"
              value={form.branch}
              onChange={(v) => setForm({ ...form, branch: v })}
              placeholder="e.g. Computer Science"
            />
            <Field
              label="Graduation Year"
              type="number"
              value={form.graduationYear}
              onChange={(v) => setForm({ ...form, graduationYear: v })}
              placeholder="e.g. 2027"
            />
            <Field
              label="Target Role"
              value={form.targetRole}
              onChange={(v) => setForm({ ...form, targetRole: v })}
              placeholder="e.g. Software Engineer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Short bio about your preparation goals..."
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] p-3 text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--pri)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field
              label="GitHub URL"
              value={form.githubUrl}
              onChange={(v) => setForm({ ...form, githubUrl: v })}
              placeholder="https://github.com/..."
            />
            <Field
              label="LinkedIn URL"
              value={form.linkedinUrl}
              onChange={(v) => setForm({ ...form, linkedinUrl: v })}
              placeholder="https://linkedin.com/in/..."
            />
            <Field
              label="LeetCode URL"
              value={form.leetcodeUrl}
              onChange={(v) => setForm({ ...form, leetcodeUrl: v })}
              placeholder="https://leetcode.com/..."
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--pri)] hover:bg-[var(--pri-hover)] text-black font-semibold text-xs px-5 py-2.5 transition-colors disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder, disabled = false, required = false }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange && onChange(e.target.value)}
        className="h-10 w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--pri)] disabled:opacity-60"
      />
    </div>
  );
}
