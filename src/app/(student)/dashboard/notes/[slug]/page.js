'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, FileText } from 'lucide-react';
import { Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

function toDrivePreviewUrl(url) {
  if (!url) return null;
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://drive.google.com/file/d/${match[1]}/preview`;
  }
  return url;
}

export default function StudentNoteDetailPage({ params }) {
  const { slug } = use(params);
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/student/modules/notes')
      .then((res) => res.json())
      .then((json) => {
        const found = (json.items || []).find((n) => n.slug === slug);
        setNote(found || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  if (loading) return <CardGridSkeleton count={2} />;

  if (!note) {
    return (
      <EmptyState
        icon={FileText}
        title="Note not found"
        description="This study note may not be published."
        action={
          <Link
            href="/dashboard/notes"
            className="inline-flex items-center gap-1.5 rounded-lg bg-(--pri) px-4 py-2 text-xs font-semibold text-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Notes
          </Link>
        }
      />
    );
  }

  const previewUrl = toDrivePreviewUrl(note.attachmentUrl);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/notes"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-(--mute) hover:text-(--ink)"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Notes
        </Link>

        {note.attachmentUrl && (
          <a
            href={note.attachmentUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-(--pri) text-black hover:opacity-90"
          >
            Open in New Tab
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-extrabold text-(--ink)">{note.title}</h1>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-(--bg-secondary) border border-(--line) text-(--mute)">
          {note.category}
        </span>
      </div>

      {previewUrl ? (
        <Card className="overflow-hidden h-[78vh] w-full">
          <iframe
            src={previewUrl}
            title={note.title}
            className="w-full h-full border-0"
            allow="autoplay"
          />
        </Card>
      ) : (
        <EmptyState
          icon={FileText}
          title="PDF not attached"
          description="No PDF link has been attached to this note yet."
        />
      )}
    </div>
  );
}
