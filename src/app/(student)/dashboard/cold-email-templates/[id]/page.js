'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Copy, Check } from 'lucide-react';
import { Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function StudentColdEmailDetailPage({ params }) {
  const { id } = use(params);
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    fetch('/api/student/modules/email-templates')
      .then((res) => res.json())
      .then((json) => {
        const found = (json.items || []).find((t) => t.id === id);
        setTemplate(found || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  async function copyText(text, type) {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'subject') {
        setCopiedSubject(true);
        setTimeout(() => setCopiedSubject(false), 2000);
      } else {
        setCopiedBody(true);
        setTimeout(() => setCopiedBody(false), 2000);
      }
      addToast(`Copied ${type} to clipboard`, 'success');
    } catch {
      addToast('Failed to copy', 'error');
    }
  }

  if (loading) return <CardGridSkeleton count={2} />;

  if (!template) {
    return (
      <EmptyState
        icon={Mail}
        title="Template not found"
        description="This cold email template may not be published."
        action={
          <Link
            href="/dashboard/cold-email-templates"
            className="inline-flex items-center gap-1.5 rounded-lg bg-(--pri) px-4 py-2 text-xs font-semibold text-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Templates
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        href="/dashboard/cold-email-templates"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-(--mute) hover:text-(--ink)"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Templates
      </Link>

      <Card className="p-6 space-y-3">
        <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/15 text-amber-400">
          {template.category}
        </span>
        <h1 className="font-display text-2xl font-extrabold text-(--ink)">
          {template.title}
        </h1>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-(--ink)">
            <Mail className="h-4 w-4 text-amber-400" />
            <span>Email Subject</span>
          </div>
          <button
            type="button"
            onClick={() => copyText(template.subject, 'subject')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-(--line) bg-(--bg-secondary) text-(--ink) hover:border-(--pri)"
          >
            {copiedSubject ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedSubject ? 'Copied' : 'Copy Subject'}
          </button>
        </div>

        <div className="rounded-lg border border-(--line) bg-(--bg-secondary)/60 px-4 py-3 text-sm text-(--ink)">
          {template.subject}
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-(--ink)">Email Body</h2>
          <button
            type="button"
            onClick={() => copyText(template.body, 'email')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 transition-colors"
          >
            {copiedBody ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedBody ? 'Copied Email' : 'Copy Email'}
          </button>
        </div>

        <div className="rounded-lg border border-(--line) bg-(--bg-secondary)/60 p-5 text-sm text-(--ink) whitespace-pre-wrap leading-relaxed">
          {template.body}
        </div>
      </Card>
    </div>
  );
}
