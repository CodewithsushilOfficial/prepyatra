'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Trophy, Search, BookOpen, ArrowRight, Cpu, Database, Network, Layers } from 'lucide-react';

function TechLogo({ slug }) {
  switch (slug) {
    case 'react':
    case 'react-native':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#61DAFB]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="10" ry="4" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'javascript':
      return (
        <div className="w-6 h-6 rounded bg-[#F7DF1E] text-[#111] font-bold text-[11px] flex items-end justify-end pr-0.5 pb-0.5 leading-none">
          JS
        </div>
      );
    case 'typescript':
      return (
        <div className="w-6 h-6 rounded bg-[#3178C6] text-white font-bold text-[11px] flex items-end justify-end pr-0.5 pb-0.5 leading-none">
          TS
        </div>
      );
    case 'nextjs':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3.5 14.5L9.5 8.8V16H8V7h1.6l5.9 7.6V7H17v9.5h-1.5z" />
        </svg>
      );
    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#5FA04E]" fill="currentColor">
          <path d="M12 2L3 7v10l9 5 9-5V7l-9-5zm0 2.3L18.5 8v8L12 19.7 5.5 16V8L12 4.3z" />
        </svg>
      );
    case 'angular':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#DD0031]" fill="currentColor">
          <path d="M12 2L3 5.2l1.4 11.8L12 22l7.6-5L21 5.2 12 2zm0 2.2l5.2 11.5h-2l-1-2.6H9.8l-1 2.6h-2L12 4.2zm0 3.7l-1.5 3.6h3L12 7.9z" />
        </svg>
      );
    case 'flutter':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#54C5F8]" fill="currentColor">
          <path d="M14.3 2L4 12.3l3.1 3.1L20.5 2h-6.2zm0 9.4l-5.6 5.6 5.6 5.6h6.2l-5.6-5.6 5.6-5.6h-6.2z" />
        </svg>
      );
    case 'android':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#3DDC84]" fill="currentColor">
          <path d="M17.6 9.5l1.4-2.4c.1-.2 0-.5-.2-.6-.2-.1-.5 0-.6.2l-1.4 2.5C15.4 8.5 13.8 8 12 8s-3.4.5-4.8 1.2L5.8 6.7c-.1-.2-.4-.3-.6-.2-.2.1-.3.4-.2.6l1.4 2.4C4.2 10.7 2.8 12.9 2.5 15.5h19c-.3-2.6-1.7-4.8-3.9-6zM8.5 13c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm7 0c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1z" />
        </svg>
      );
    case 'swift':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#F05138]" fill="currentColor">
          <path d="M20.2 16.5c.8-2.3.3-5.2-1.7-7.8-2.7-3.4-6.9-5.3-11-5.1 2.7 1.7 5.2 4.1 6.7 6.8-2.9-1.8-6-3.7-8.7-5.9 1.6 2.9 4.3 5.5 7.4 7.4-2.3-.5-4.8-1.4-7-2.9 1.9 3.2 5.4 5.7 9.5 6.3-2.1 1-4.8 1.2-7.4.4 3.4 2.8 8.3 3.4 12.2 1.2.9.6 1.7 1.4 2.2 2.2.3-1-.1-2-.2-2.6z" />
        </svg>
      );
    case 'python':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#3776AB]" fill="currentColor">
          <path d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v1.9h3.9v.6H6.5S4 6 4 9.8s2.2 3.7 2.2 3.7h1.3v-1.8s-.1-2.2 2.1-2.2h3.8s2.1 0 2.1-2.1V4.1S15.9 2 11.9 2zm-2 1.2c.4 0 .7.3.7.7s-.3.7-.7.7-.7-.3-.7-.7.3-.7.7-.7z" />
          <path d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-1.9H12v-.6h5.5s2.5.3 2.5-3.5-2.2-3.7-2.2-3.7h-1.3v1.8s.1 2.2-2.1 2.2h-3.8s-2.1 0-2.1 2.1v3.3S8.1 22 12.1 22zm2-1.2c-.4 0-.7-.3-.7-.7s.3-.7.7-.7.7.3.7.7-.3.7-.7.7z" className="text-[#FFD43B]" fill="currentColor" />
        </svg>
      );
    case 'java':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#ED8B00]" fill="currentColor">
          <path d="M8.5 17.5s-.8.5.6.6c1.7.2 2.6.2 4.5-.2 0 0 .5.3 1.2.6-4.2 1.8-9.5-.1-6.3-1zm-.5-2.2s-.9.7.5.8c1.8.2 3.3.2 5.8-.3 0 0 .3.3.9.5-5.1 1.5-10.7.1-7.2-1zM13.5 11c1.1 1.3-.3 2.4-.3 2.4s2.8-1.4 1.5-3.2c-1.2-1.7-2.1-2.5 2.9-5.4 0 0-7.9 2-4.1 6.2z" />
        </svg>
      );
    case 'spring-boot':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#6DB33F]" fill="currentColor">
          <path d="M20.3 3.7C14.7 3.7 9.6 6.2 6.8 10.6c-2 3.1-2.1 6.9-.3 9.7l1.9-1.9c-1.1-2.1-.9-4.8.6-7.1 2.2-3.4 6.2-5.4 10.5-5.5-1.1 2.6-3.1 4.9-5.8 6.4-2.1 1.2-4.4 1.6-6.5 1.3l-1.4 1.4c2.4.5 5.1.1 7.6-1.3 3.6-2 6.1-5.6 6.9-9.9z" />
        </svg>
      );
    case 'cpp':
      return <span className="text-sm font-bold text-[#00599C]">C++</span>;
    case 'go':
      return <span className="text-sm font-bold text-[#00ADD8]">Go</span>;
    case 'rust':
      return <span className="text-sm font-bold text-[#DEA584]">Rs</span>;
    case 'docker':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#2496ED]" fill="currentColor">
          <path d="M13 7h2v2h-2V7zm-3 0h2v2h-2V7zm-3 0h2v2H7V7zm3 3h2v2h-2v-2zm3 0h2v2h-2v-2zm-6 0h2v2H7v-2zm13.5 1.5c-.5-.4-1.6-.5-2.4-.3-.1-.9-.7-1.7-1.5-2.2l-.3-.2-.2.3c-.4.7-.5 1.6-.2 2.4-.4.2-.9.3-1.4.3H3.2l-.1.5c-.2 1.8.4 3.6 1.5 4.9 1.2 1.4 3 2.1 5.2 2.1 4.6 0 8.1-2.1 9.8-6 .7 0 2 .1 2.7-1.2l.1-.2-.9-.4z" />
        </svg>
      );
    case 'kubernetes':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#326CE5]" fill="currentColor">
          <path d="M12 2l8.7 5v10L12 22l-8.7-5V7L12 2zm0 3.2L6.2 8.5v7L12 18.8l5.8-3.3v-7L12 5.2z" />
        </svg>
      );
    case 'aws':
      return <span className="text-xs font-bold text-[#FF9900]">AWS</span>;
    case 'terraform':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#7B42BC]" fill="currentColor">
          <path d="M9 3l5 2.9v5.8L9 8.8V3zm6 3.5l5 2.9v5.8l-5-2.9V6.5zM4 6.5l5 2.9v5.8l-5-2.9V6.5zm5 6.8l5 2.9V22l-5-2.9v-5.8z" />
        </svg>
      );
    case 'git-github':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#F05032]" fill="currentColor">
          <path d="M21.6 11.2l-8.8-8.8c-.5-.5-1.2-.5-1.7 0L9.2 4.3l2.3 2.3c.5-.2 1.2-.1 1.6.3.4.4.5 1.1.3 1.6l2.2 2.2c.5-.2 1.2-.1 1.6.3.6.6.6 1.6 0 2.2-.6.6-1.6.6-2.2 0-.5-.5-.6-1.2-.3-1.7l-2.1-2.1v5.5c.6.3.9 1 .7 1.7-.2.7-.9 1.2-1.6 1.2-.9 0-1.6-.7-1.6-1.6 0-.7.4-1.3 1-1.5V9.1c-.6-.2-1-.8-1-1.5 0-.2 0-.4.1-.6L7.9 4.7 2.4 10.2c-.5.5-.5 1.2 0 1.7l8.8 8.8c.5.5 1.2.5 1.7 0l8.7-8.7c.5-.5.5-1.3 0-1.8z" />
        </svg>
      );
    case 'postgres':
    case 'dbms':
    case 'redis':
      return <Database className="w-5 h-5 text-[#336791]" />;
    case 'computer-networks':
      return <Network className="w-5 h-5 text-emerald-400" />;
    case 'os':
      return <Cpu className="w-5 h-5 text-indigo-400" />;
    default:
      return <Layers className="w-5 h-5 text-orange-400" />;
  }
}

export default function AptitudeArenaPage() {
  const [data, setData] = useState({ categories: [], topics: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/aptitude/topics')
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data.topics || []).filter((t) => {
      const catOk = activeCat === 'all' || t.category?.slug === activeCat;
      const searchOk = !q || t.name.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [data.topics, activeCat, search]);

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-7 space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold tracking-tight text-[#F5F5F5] leading-tight">
            Aptitude Arena
          </h1>
          <p className="text-[15px] text-[#A1A1AA] mt-2 max-w-2xl">
            Timed 30-minute mock tests across {data.summary?.totalTopics || 27} engineering topics ({data.summary?.totalTests || 81} tests · {(data.summary?.totalQuestions || 2430).toLocaleString()}+ curated MCQs). Test your understanding, review explanations, and track your progress.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#101010] border border-[#26282E] text-xs font-medium text-[#F5F5F5] w-fit shrink-0">
          <Trophy className="w-4 h-4 text-[#16A36A]" />
          <span>{data.summary?.completedTests || 0} / {data.summary?.totalTests || 81} Tests</span>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#101010] border border-[#26282E] w-fit">
          <button
            onClick={() => setActiveCat('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
              activeCat === 'all' ? 'bg-[#22242A] text-[#F5F5F5]' : 'text-[#A1A1AA] hover:text-[#F5F5F5]'
            }`}
          >
            All
          </button>
          {(data.categories || []).map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCat(c.slug)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
                activeCat === c.slug ? 'bg-[#22242A] text-[#F5F5F5]' : 'text-[#A1A1AA] hover:text-[#F5F5F5]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topics..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#101010] border border-[#26282E] text-[#F5F5F5] placeholder:text-[#71717A] focus:outline-none focus:border-[#3A3D45]"
          />
        </div>
      </div>

      {/* Topic Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="h-[140px] rounded-[15px] bg-[#101010] border border-[#26282E] animate-pulse" />
          ))}
        </div>
      ) : filteredTopics.length === 0 ? (
        <div className="rounded-[15px] bg-[#101010] border border-[#26282E] p-12 text-center text-sm text-[#A1A1AA]">
          No aptitude topics found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTopics.map((topic) => (
            <Link
              key={topic.id}
              href={`/dashboard/aptitude/${topic.slug}`}
              className="group rounded-[15px] bg-[#101010] hover:bg-[#151515] border border-[#26282E] hover:border-[#3A3D45] p-5 transition-all duration-150 flex flex-col justify-between min-h-[140px]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#16171B] border border-[#26282E] flex items-center justify-center shrink-0">
                    <TechLogo slug={topic.slug} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-[17px] text-[#F5F5F5] truncate leading-snug">
                      {topic.name}
                    </h3>
                    <p className="text-[13px] text-[#A1A1AA] truncate mt-0.5">
                      {topic.description || 'Timed MCQ mock tests & explanations'}
                    </p>
                  </div>
                </div>

                <div className="relative w-[42px] h-[42px] shrink-0 flex items-center justify-center">
                  <svg className="w-[42px] h-[42px] -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="#26282E" strokeWidth="2.5" />
                    {topic.completionPct > 0 && (
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="#16A36A"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={`${(topic.completionPct / 100) * 94.2} 94.2`}
                      />
                    )}
                  </svg>
                  <span className="absolute text-[11px] font-semibold text-[#F5F5F5]">
                    {topic.completedTests}/{topic.testCount}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 mt-4 border-t border-[#26282E] text-[13px] text-[#71717A]">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  {topic.testCount} tests · {topic.totalQuestions} questions
                </span>
                <span className="font-medium text-[#A1A1AA] group-hover:text-[#F5F5F5] flex items-center gap-1 transition-colors">
                  Practice <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
