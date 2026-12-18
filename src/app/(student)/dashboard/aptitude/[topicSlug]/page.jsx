'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import TechLogo from '@/components/aptitude/TechLogo';

export default function AptitudeTopicPage() {
  const { topicSlug } = useParams();
  const router = useRouter();
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startingId, setStartingId] = useState(null);

  useEffect(() => {
    fetch(`/api/aptitude/topics/${topicSlug}`)
      .then((r) => r.json())
      .then((d) => setTopic(d.topic || null))
      .finally(() => setLoading(false));
  }, [topicSlug]);

  async function handleStart(test) {
    setStartingId(test.id);
    try {
      const res = await fetch(`/api/aptitude/tests/${test.id}/start`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.attemptId) {
        router.push(`/dashboard/aptitude/${topicSlug}/${test.slug}/attempt?attemptId=${data.attemptId}`);
      } else {
        alert(data.error || 'Could not start test');
      }
    } finally {
      setStartingId(null);
    }
  }

  if (loading) {
    return <div className="p-6 max-w-6xl mx-auto"><div className="h-48 rounded-2xl border bg-card animate-pulse" /></div>;
  }

  if (!topic) {
    return (
      <div className="p-6 max-w-6xl mx-auto text-center space-y-3">
        <p className="text-muted-foreground">Topic not found.</p>
        <Link href="/dashboard/aptitude" className="text-sm text-orange-500 hover:underline">Back to Aptitude Arena</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-7 space-y-6">
      <Link href="/dashboard/aptitude" className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#F5F5F5]">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Aptitude Arena
      </Link>

      <div>
        <h1 className="text-[32px] font-bold tracking-tight text-[#F5F5F5]">{topic.name} MCQ Mock Tests</h1>
        <p className="text-[15px] text-[#A1A1AA] mt-1.5">
          {topic.tests.length} timed tests · 30 questions each · 30 minutes · up to 60 marks · {topic.description || ''}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {topic.tests.map((test) => (
          <div key={test.id} className="rounded-[15px] bg-[#101010] hover:bg-[#151515] border border-[#26282E] hover:border-[#3A3D45] p-5 transition-all duration-150 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl border border-[#26282E] bg-[#16171B] flex items-center justify-center shrink-0">
                  <TechLogo slug={topic.slug} />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-[#F5F5F5]">{test.title}</h3>
                  <p className="text-xs text-[#A1A1AA] mt-0.5 flex items-center gap-2 flex-wrap">
                    <span>{test.totalQuestions} questions</span>
                    <span>·</span>
                    <span>{test.durationMinutes} mins</span>
                    <span>·</span>
                    <span>{test.totalMarks} marks</span>
                  </p>
                </div>
              </div>
              {test.bestScore !== null && (
                <span className="text-xs font-semibold text-emerald-500">{test.bestScore}/{test.totalMarks}</span>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#26282E] text-xs">
              <span className="text-[#71717A]">
                {test.attemptCount > 0
                  ? `${test.attemptCount} attempt${test.attemptCount > 1 ? 's' : ''} · Best ${test.bestScore}/${test.totalMarks}`
                  : 'Not attempted yet'}
              </span>
              <button
                onClick={() => handleStart(test)}
                disabled={startingId === test.id}
                className="font-medium text-[#A1A1AA] hover:text-[#F5F5F5] inline-flex items-center gap-1 disabled:opacity-50"
              >
                {startingId === test.id
                  ? 'Starting...'
                  : test.activeAttemptId
                  ? 'Resume →'
                  : test.attemptCount > 0
                  ? 'Retake →'
                  : 'Start Test →'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
