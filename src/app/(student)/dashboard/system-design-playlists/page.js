'use client';

import StudentModulePage from '@/components/student/StudentModulePage';
import { ExternalLink } from 'lucide-react';

export default function StudentSystemDesignPlaylistsPage() {
  return (
    <StudentModulePage
      title="System Design Playlists"
      description="Learn HLD and LLD through curated video series."
      moduleName="playlists"
      renderItem={(pl) => (
        <div key={pl.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-base text-[var(--ink)]">{pl.title}</h2>
            {pl.instructor && <p className="text-xs text-[var(--pri-t)] mt-1">By {pl.instructor}</p>}
          </div>
          {pl.youtubeUrl && (
            <a href={pl.youtubeUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pri-t)]">
              Watch Playlist <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}
    />
  );
}
